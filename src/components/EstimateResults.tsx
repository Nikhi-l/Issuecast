import { ExternalLink, Tag } from 'lucide-react';

interface EstimatedIssue {
  issue_number: number;
  title: string;
  complexity: string;
  estimated_cost: number;
  labels: string;
  url: string;
}

interface EstimateResultsProps {
  estimates: EstimatedIssue[];
}

const complexityColors = {
  'Low': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/20',
  'Medium': 'bg-amber-500/15 text-amber-300 border-amber-500/20',
  'High': 'bg-orange-500/15 text-orange-300 border-orange-500/20',
  'Very High': 'bg-red-500/15 text-red-300 border-red-500/20',
};

export const EstimateResults = ({ estimates }: EstimateResultsProps) => {
  return (
    <div className="rounded-2xl bg-gradient-to-b from-slate-900/40 to-slate-800/30 border border-white/10 overflow-hidden backdrop-blur-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-900/80 border-b border-white/5">
            <tr>
              <th className="text-left px-4 py-3 text-slate-300 font-medium">#</th>
              <th className="text-left px-4 py-3 text-slate-300 font-medium">Title</th>
              <th className="text-left px-4 py-3 text-slate-300 font-medium">Complexity</th>
              <th className="text-left px-4 py-3 text-slate-300 font-medium">Cost</th>
              <th className="text-left px-4 py-3 text-slate-300 font-medium">Labels</th>
              <th className="text-left px-4 py-3 text-slate-300 font-medium">Link</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {estimates.map((estimate) => (
              <tr 
                key={estimate.issue_number} 
                className="hover:bg-slate-900/60 transition-colors duration-200 group"
              >
                <td className="px-4 py-3 text-slate-400 group-hover:text-slate-300 font-mono">
                  #{estimate.issue_number}
                </td>
                <td className="px-4 py-3 text-slate-200 font-medium group-hover:text-white max-w-md truncate">
                  {estimate.title}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 text-xs rounded-full border ${
                    complexityColors[estimate.complexity as keyof typeof complexityColors] ||
                    complexityColors.Medium
                  }`}>
                    {estimate.complexity}
                  </span>
                </td>
                <td className="px-4 py-3 text-emerald-400 font-semibold group-hover:text-emerald-300">
                  ${estimate.estimated_cost.toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {estimate.labels && estimate.labels.split(', ').slice(0, 2).map((label, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 text-xs rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/20"
                      >
                        {label}
                      </span>
                    ))}
                    {estimate.labels && estimate.labels.split(', ').length > 2 && (
                      <span className="px-2 py-0.5 text-xs rounded-full bg-slate-700/50 text-slate-400">
                        +{estimate.labels.split(', ').length - 2}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <a
                    href={estimate.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
