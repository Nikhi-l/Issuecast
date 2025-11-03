import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface GitHubIssue {
  number: number;
  title: string;
  html_url: string;
  labels: Array<{ name: string }>;
  body: string | null;
}

interface EstimatedIssue {
  issue_number: number;
  title: string;
  complexity: string;
  estimated_cost: number;
  labels: string;
  url: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { repoUrl } = await req.json();
    console.log('Fetching issues for repo:', repoUrl);

    // Parse GitHub URL to extract owner and repo
    const urlPattern = /github\.com\/([^\/]+)\/([^\/]+)/;
    const match = repoUrl.match(urlPattern);
    
    if (!match) {
      throw new Error('Invalid GitHub repository URL');
    }

    const [, owner, repo] = match;
    console.log(`Parsed: owner=${owner}, repo=${repo}`);

    // Fetch issues from GitHub API
    const githubResponse = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/issues?state=open&per_page=100`,
      {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'Issue-Estimator',
        },
      }
    );

    if (!githubResponse.ok) {
      const errorText = await githubResponse.text();
      console.error('GitHub API error:', errorText);
      throw new Error(`GitHub API error: ${githubResponse.status}`);
    }

    const issues: GitHubIssue[] = await githubResponse.json();
    console.log(`Found ${issues.length} open issues`);

    // Filter out pull requests (they appear in the issues API)
    const actualIssues = issues.filter(issue => !issue.html_url.includes('/pull/'));
    console.log(`Filtered to ${actualIssues.length} actual issues`);

    // Estimate each issue using AI
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const estimates: EstimatedIssue[] = [];

    for (const issue of actualIssues) {
      console.log(`Analyzing issue #${issue.number}: ${issue.title}`);
      
      const labels = issue.labels.map(l => l.name).join(', ');
      const prompt = `Analyze this GitHub issue and estimate its complexity and cost.

Issue Title: ${issue.title}
Labels: ${labels}
Description: ${issue.body || 'No description provided'}

Provide a JSON response with:
- complexity: "Low", "Medium", "High", or "Very High"
- cost: A number between 100 and 1000 representing the estimated cost in dollars

Consider:
- Low complexity (100-250): Simple bug fixes, typos, documentation updates
- Medium complexity (250-500): Feature additions, moderate refactoring, API integrations
- High complexity (500-750): Complex features, architectural changes, multi-component work
- Very High complexity (750-1000): Major system redesigns, security overhauls, large-scale refactors

Respond with ONLY a JSON object, no other text.`;

      try {
        const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${LOVABLE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'google/gemini-2.5-flash',
            messages: [
              { role: 'system', content: 'You are a software development cost estimator. Respond only with valid JSON.' },
              { role: 'user', content: prompt }
            ],
          }),
        });

        if (!aiResponse.ok) {
          console.error(`AI API error for issue #${issue.number}:`, aiResponse.status);
          // Use default values if AI fails
          estimates.push({
            issue_number: issue.number,
            title: issue.title,
            complexity: 'Medium',
            estimated_cost: 400,
            labels,
            url: issue.html_url,
          });
          continue;
        }

        const aiData = await aiResponse.json();
        const content = aiData.choices[0].message.content;
        
        // Parse AI response
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        const estimate = jsonMatch ? JSON.parse(jsonMatch[0]) : { complexity: 'Medium', cost: 400 };

        estimates.push({
          issue_number: issue.number,
          title: issue.title,
          complexity: estimate.complexity || 'Medium',
          estimated_cost: estimate.cost || 400,
          labels,
          url: issue.html_url,
        });

        console.log(`Estimated issue #${issue.number}: ${estimate.complexity} - $${estimate.cost}`);
      } catch (error) {
        console.error(`Error estimating issue #${issue.number}:`, error);
        // Use default values on error
        estimates.push({
          issue_number: issue.number,
          title: issue.title,
          complexity: 'Medium',
          estimated_cost: 400,
          labels,
          url: issue.html_url,
        });
      }
    }

    console.log(`Completed estimation for ${estimates.length} issues`);

    return new Response(
      JSON.stringify({ estimates }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error in estimate-issues function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error occurred' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
