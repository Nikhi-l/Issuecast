import { useState } from 'react';
import { Github, Sparkles, Download, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { EstimateResults } from '@/components/EstimateResults';

interface EstimatedIssue {
  issue_number: number;
  title: string;
  complexity: string;
  estimated_cost: number;
  labels: string;
  url: string;
}

const Index = () => {
  const [repoUrl, setRepoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [estimates, setEstimates] = useState<EstimatedIssue[]>([]);
  const { toast } = useToast();

  const handleEstimate = async () => {
    if (!repoUrl) {
      toast({
        title: "Missing URL",
        description: "Please enter a GitHub repository URL",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setEstimates([]);

    try {
      const { data, error } = await supabase.functions.invoke('estimate-issues', {
        body: { repoUrl }
      });

      if (error) throw error;

      setEstimates(data.estimates);
      toast({
        title: "Analysis Complete!",
        description: `Successfully estimated ${data.estimates.length} issues`,
      });
    } catch (error: any) {
      console.error('Error:', error);
      toast({
        title: "Estimation Failed",
        description: error.message || "Failed to analyze repository",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCSV = () => {
    if (estimates.length === 0) return;

    const headers = ['issue_number', 'title', 'complexity', 'estimated_cost', 'labels', 'url'];
    const csvContent = [
      headers.join(','),
      ...estimates.map(e => 
        [
          e.issue_number,
          `"${e.title.replace(/"/g, '""')}"`,
          e.complexity,
          e.estimated_cost,
          `"${e.labels.replace(/"/g, '""')}"`,
          e.url
        ].join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'github-issue-estimates.csv';
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "CSV Downloaded",
      description: "Your estimates have been exported successfully",
    });
  };

  const totalCost = estimates.reduce((sum, e) => sum + e.estimated_cost, 0);

  return (
    <div className="min-h-screen bg-[#0b0f1a] text-foreground font-inter">
      {/* Header */}
      <header className="fixed top-0 inset-x-0 z-50 backdrop-blur-xl border-b border-white/10 bg-background/80 opacity-0 animate-fade-in">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <a href="#" className="inline-flex items-center gap-2 hover:scale-105 transition-transform duration-200">
            <CheckCircle2 className="h-8 w-8 text-sky-400" />
            <span className="text-xl font-semibold text-white tracking-tight">Issue Estimator</span>
          </a>

          <nav className="hidden md:flex items-center gap-8">
            <a className="text-white/60 hover:text-white transition-colors duration-200 relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-0.5 after:bg-sky-400 after:transition-all after:duration-200 hover:after:w-full" href="#features">Features</a>
            <a className="text-white/60 hover:text-white transition-colors duration-200 relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-0.5 after:bg-sky-400 after:transition-all after:duration-200 hover:after:w-full" href="#how">How it works</a>
          </nav>

          <Button className="bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white shadow-lg shadow-sky-500/25 hover:scale-105 transition-all">
            Try it free
          </Button>
        </div>
      </header>

      <div className="h-16"></div>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-500/20 via-background to-background pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-28 pb-20">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl leading-[1.1] text-white opacity-0 animate-blur-in tracking-tighter font-medium">
              From GitHub Issues to <span className="bg-clip-text text-transparent bg-gradient-to-r from-sky-400 to-indigo-400">Cost Estimates</span>
            </h1>
            
            <p className="text-lg sm:text-xl text-white/70 max-w-2xl mx-auto opacity-0 animate-slide-up animate-delay-300">
              AI-powered analysis of your GitHub repository. Get instant task cost estimates and budget allocation recommendations in one CSV.
            </p>

            {/* Input Section */}
            <div className="opacity-0 animate-scale-in animate-delay-500 relative z-10 max-w-2xl mx-auto">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-sky-500/30 to-indigo-500/30 rounded-2xl blur-lg opacity-25 group-hover:opacity-40 transition" />
                
                <div className="relative bg-gradient-to-b from-slate-900/40 to-slate-800/30 backdrop-blur-xl border border-white/20 rounded-2xl p-6">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Input
                      type="url"
                      value={repoUrl}
                      onChange={(e) => setRepoUrl(e.target.value)}
                      placeholder="https://github.com/owner/repository"
                      className="flex-1 bg-slate-900/60 border-white/10 text-white placeholder:text-slate-400 h-12"
                      disabled={loading}
                      onKeyDown={(e) => e.key === 'Enter' && handleEstimate()}
                    />
                    
                    <Button
                      onClick={handleEstimate}
                      disabled={loading}
                      className="bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white shadow-lg shadow-sky-500/25 h-12 px-6 hover:scale-105 transition-all"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 mr-2" />
                          Estimate
                        </>
                      )}
                    </Button>
                  </div>

                  {loading && (
                    <p className="mt-3 text-sm text-slate-400 animate-pulse">
                      Fetching issues and running AI analysis...
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Preview Mockup - Show when no results yet */}
            {estimates.length === 0 && !loading && (
              <div className="opacity-0 animate-blur-in animate-delay-700 mt-16 max-w-4xl mx-auto">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-sky-500/20 to-indigo-500/20 blur-3xl" />
                  <div className="relative rounded-2xl bg-gradient-to-b from-slate-900/40 to-slate-800/30 border border-white/10 overflow-hidden backdrop-blur-xl">
                    <div className="flex items-center justify-between bg-slate-950/50 border-b border-white/5 px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-red-500/60" />
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-500/60" />
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/60" />
                      </div>
                      <div className="hidden sm:flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/60 px-4 py-2 text-sm text-slate-300">
                        <Github className="h-4 w-4 text-slate-400" />
                        <span className="text-slate-400/80">github.com/org/project</span>
                      </div>
                      <Button size="sm" className="bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white shadow-lg shadow-sky-500/25">
                        <Download className="w-4 h-4 mr-2" />
                        Download CSV
                      </Button>
                    </div>
                    <div className="p-6">
                      <div className="rounded-lg bg-slate-900/40 border border-white/5 overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-slate-900/80 border-b border-white/5">
                            <tr>
                              <th className="text-left px-4 py-3 text-slate-300 font-medium">#</th>
                              <th className="text-left px-4 py-3 text-slate-300 font-medium">Title</th>
                              <th className="text-left px-4 py-3 text-slate-300 font-medium">Complexity</th>
                              <th className="text-left px-4 py-3 text-slate-300 font-medium">Cost</th>
                              <th className="text-left px-4 py-3 text-slate-300 font-medium">Labels</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            <tr className="hover:bg-slate-900/60 transition-colors">
                              <td className="px-4 py-3 text-slate-400">#142</td>
                              <td className="px-4 py-3 text-slate-200 font-medium">Implement OAuth flow</td>
                              <td className="px-4 py-3">
                                <span className="px-2 py-0.5 text-xs rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/20">Medium</span>
                              </td>
                              <td className="px-4 py-3 text-emerald-400 font-semibold">$650</td>
                              <td className="px-4 py-3">
                                <span className="px-2 py-0.5 text-xs rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/20">feature</span>
                              </td>
                            </tr>
                            <tr className="hover:bg-slate-900/60 transition-colors">
                              <td className="px-4 py-3 text-slate-400">#141</td>
                              <td className="px-4 py-3 text-slate-200 font-medium">Fix API rate limiting</td>
                              <td className="px-4 py-3">
                                <span className="px-2 py-0.5 text-xs rounded-full bg-orange-500/15 text-orange-300 border border-orange-500/20">High</span>
                              </td>
                              <td className="px-4 py-3 text-emerald-400 font-semibold">$850</td>
                              <td className="px-4 py-3">
                                <span className="px-2 py-0.5 text-xs rounded-full bg-red-500/15 text-red-300 border border-red-500/20">bug</span>
                              </td>
                            </tr>
                            <tr className="hover:bg-slate-900/60 transition-colors">
                              <td className="px-4 py-3 text-slate-400">#140</td>
                              <td className="px-4 py-3 text-slate-200 font-medium">Add dark mode toggle</td>
                              <td className="px-4 py-3">
                                <span className="px-2 py-0.5 text-xs rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">Low</span>
                              </td>
                              <td className="px-4 py-3 text-emerald-400 font-semibold">$250</td>
                              <td className="px-4 py-3">
                                <span className="px-2 py-0.5 text-xs rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/20">enhancement</span>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Stats Preview - Only show when we have results */}
            {estimates.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto mt-12">
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all duration-300 hover:scale-105">
                  <div className="text-2xl font-bold text-emerald-400">${totalCost.toLocaleString()}</div>
                  <div className="text-xs text-white/60 mt-1">Total Cost</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all duration-300 hover:scale-105">
                  <div className="text-2xl font-bold text-sky-400">{estimates.length}</div>
                  <div className="text-xs text-white/60 mt-1">Issues Analyzed</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all duration-300 hover:scale-105">
                  <div className="text-2xl font-bold text-indigo-400">${Math.round(totalCost / estimates.length)}</div>
                  <div className="text-xs text-white/60 mt-1">Avg Cost</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Results Section */}
      {estimates.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
            <div>
              <h2 className="text-3xl font-bold text-white tracking-tight">Estimation Results</h2>
              <p className="text-slate-400 mt-1">
                {estimates.length} issues analyzed • Total: ${totalCost.toLocaleString()}
              </p>
            </div>
            
            <Button
              onClick={handleDownloadCSV}
              className="bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white shadow-lg shadow-sky-500/25 hover:scale-105 transition-all"
            >
              <Download className="w-4 h-4 mr-2" />
              Download CSV
            </Button>
          </div>

          <EstimateResults estimates={estimates} />
        </section>
      )}

      {/* How it Works Section */}
      <section id="how" className="relative py-20 sm:py-28 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="opacity-0 animate-slide-in-left animate-delay-300">
              <h2 className="text-3xl sm:text-4xl text-white mb-6 tracking-tight font-medium">
                Three steps to <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-indigo-400">budget clarity</span>
              </h2>
              <p className="text-lg text-white/70 mb-8 leading-relaxed">
                Stop guessing task costs. Get data-driven estimates that help you prioritize issues and allocate budget with confidence.
              </p>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-4 group hover:bg-white/5 rounded-lg p-3 transition-all duration-200">
                  <div className="h-8 w-8 rounded-full bg-sky-500/20 flex items-center justify-center mt-0.5 group-hover:bg-sky-500/30 group-hover:scale-110 transition-all duration-200 flex-shrink-0">
                    <span className="text-sm font-semibold text-sky-400">1</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-white mb-1 group-hover:text-sky-300 transition-colors duration-200">Enter repository URL</h4>
                    <p className="text-white/70 text-sm group-hover:text-white/90 transition-colors duration-200">Paste any GitHub repo link—public or private (with token).</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 group hover:bg-white/5 rounded-lg p-3 transition-all duration-200">
                  <div className="h-8 w-8 rounded-full bg-sky-500/20 flex items-center justify-center mt-0.5 group-hover:bg-sky-500/30 group-hover:scale-110 transition-all duration-200 flex-shrink-0">
                    <span className="text-sm font-semibold text-sky-400">2</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-white mb-1 group-hover:text-sky-300 transition-colors duration-200">AI analyzes all open issues</h4>
                    <p className="text-white/70 text-sm group-hover:text-white/90 transition-colors duration-200">Our AI reads descriptions, labels, and comments to gauge complexity.</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 group hover:bg-white/5 rounded-lg p-3 transition-all duration-200">
                  <div className="h-8 w-8 rounded-full bg-sky-500/20 flex items-center justify-center mt-0.5 group-hover:bg-sky-500/30 group-hover:scale-110 transition-all duration-200 flex-shrink-0">
                    <span className="text-sm font-semibold text-sky-400">3</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-white mb-1 group-hover:text-sky-300 transition-colors duration-200">Download your CSV</h4>
                    <p className="text-white/70 text-sm group-hover:text-white/90 transition-colors duration-200">Get a spreadsheet with issue details, complexity ratings, and cost estimates.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="opacity-0 animate-slide-in-right animate-delay-400">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-sky-500/20 to-indigo-500/20 blur-3xl" />
                <div className="relative bg-gradient-to-b from-white/5 to-white/[0.02] backdrop-blur-xl rounded-2xl p-8 border border-white/10 hover:border-white/15 hover:shadow-2xl transition-all duration-500">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-white">Sample Output</h3>
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                        <span className="text-xs text-white/60">127 issues analyzed</span>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/15 transition-all duration-300 group">
                        <div className="flex items-center gap-3">
                          <Download className="h-5 w-5 text-white/60 group-hover:text-white/80 transition-colors duration-200" />
                          <div>
                            <p className="text-sm font-medium text-white group-hover:text-sky-300 transition-colors duration-200">Total estimated cost</p>
                            <p className="text-xs text-white/60 group-hover:text-white/80 transition-colors duration-200">Across all open issues</p>
                          </div>
                        </div>
                        <span className="text-lg font-mono text-emerald-400 group-hover:scale-110 transition-transform duration-200">$14,250</span>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/15 transition-all duration-300 group">
                        <div className="flex items-center gap-3">
                          <Sparkles className="h-5 w-5 text-white/60 group-hover:text-white/80 transition-colors duration-200" />
                          <div>
                            <p className="text-sm font-medium text-white group-hover:text-sky-300 transition-colors duration-200">High priority issues</p>
                            <p className="text-xs text-white/60 group-hover:text-white/80 transition-colors duration-200">Critical & urgent</p>
                          </div>
                        </div>
                        <span className="text-lg font-mono text-orange-400 group-hover:scale-110 transition-transform duration-200">23</span>
                      </div>
                      
                      <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/15 transition-all duration-300 group">
                        <div className="flex items-center gap-3">
                          <Github className="h-5 w-5 text-white/60 group-hover:text-white/80 transition-colors duration-200" />
                          <div>
                            <p className="text-sm font-medium text-white group-hover:text-sky-300 transition-colors duration-200">Average cost per issue</p>
                            <p className="text-xs text-white/60 group-hover:text-white/80 transition-colors duration-200">Median estimate</p>
                          </div>
                        </div>
                        <span className="text-lg font-mono text-sky-400 group-hover:scale-110 transition-transform duration-200">$450</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative py-20 sm:py-28 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-3xl sm:text-4xl text-white tracking-tight font-medium opacity-0 animate-blur-in">
              Smart estimation for every issue
            </h2>
            <p className="mt-4 text-lg text-white/70 opacity-0 animate-slide-up animate-delay-200">
              AI analyzes descriptions, labels, and comments to deliver accurate task costs.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Sparkles,
                title: 'AI-powered analysis',
                description: 'Uses context from issue descriptions, labels, and comments to estimate complexity and cost.',
                gradient: 'from-sky-500/20 to-sky-600/20',
                iconColor: 'text-sky-400',
                delay: 'animate-delay-300'
              },
              {
                icon: Download,
                title: 'CSV export',
                description: 'Download a clean CSV with issue number, title, complexity, estimated cost, labels, and direct GitHub links.',
                gradient: 'from-indigo-500/20 to-indigo-600/20',
                iconColor: 'text-indigo-400',
                delay: 'animate-delay-400'
              },
              {
                icon: Github,
                title: 'Instant results',
                description: 'No setup required. Paste a repo URL, and get budget estimates for all open issues in seconds.',
                gradient: 'from-amber-500/20 to-amber-600/20',
                iconColor: 'text-amber-400',
                delay: 'animate-delay-500'
              }
            ].map((feature, idx) => (
              <div 
                key={idx}
                className={`group bg-white/5 border border-white/10 rounded-2xl p-8 hover:bg-white/8 hover:border-white/20 transition-all duration-500 hover:scale-105 hover:-translate-y-2 hover:shadow-2xl opacity-0 animate-blur-in ${feature.delay}`}
              >
                <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-all duration-300`}>
                  <feature.icon className={`h-6 w-6 ${feature.iconColor}`} />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3 group-hover:text-sky-300 transition-colors">{feature.title}</h3>
                <p className="text-white/70 leading-relaxed group-hover:text-white/90 transition-colors">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-32 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-4 group cursor-pointer hover:scale-105 transition-transform">
                <CheckCircle2 className="h-8 w-8 text-sky-400" />
                <span className="text-xl font-semibold text-white tracking-tight">Issue Estimator</span>
              </div>
              <p className="text-white/60 text-sm max-w-md mb-6">
                AI-powered cost analysis for GitHub issues. Turn any repository into a budget-ready CSV in seconds.
              </p>
              <div className="flex items-center gap-4">
                <a href="#" className="text-white/60 hover:text-white transition-all duration-200 hover:scale-110">
                  <Github className="h-5 w-5" />
                </a>
                <a href="#" className="text-white/60 hover:text-white transition-all duration-200 hover:scale-110">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                  </svg>
                </a>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold text-white mb-4">Product</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="#features" className="text-white/60 hover:text-white hover:translate-x-1 transition-all duration-200 inline-block">Features</a></li>
                <li><a href="#how" className="text-white/60 hover:text-white hover:translate-x-1 transition-all duration-200 inline-block">How it works</a></li>
                <li><a href="#" className="text-white/60 hover:text-white hover:translate-x-1 transition-all duration-200 inline-block">API</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-white mb-4">Support</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="#" className="text-white/60 hover:text-white hover:translate-x-1 transition-all duration-200 inline-block">Documentation</a></li>
                <li><a href="#" className="text-white/60 hover:text-white hover:translate-x-1 transition-all duration-200 inline-block">GitHub Repo</a></li>
                <li><a href="#" className="text-white/60 hover:text-white hover:translate-x-1 transition-all duration-200 inline-block">Contact</a></li>
              </ul>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-white/10 pt-8">
            <p className="text-white/50 text-sm">© 2024 Issue Estimator. All rights reserved.</p>
            <div className="flex items-center gap-6 text-sm mt-4 sm:mt-0">
              <a href="#" className="text-white/50 hover:text-white/70 hover:scale-105 transition-all duration-200">Privacy</a>
              <a href="#" className="text-white/50 hover:text-white/70 hover:scale-105 transition-all duration-200">Terms</a>
              <a href="#" className="text-white/50 hover:text-white/70 hover:scale-105 transition-all duration-200">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
