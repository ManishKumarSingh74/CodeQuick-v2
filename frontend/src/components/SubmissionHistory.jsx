import { useState, useEffect } from 'react';
import axiosClient from '../utils/axiosClient';
import { CheckCircle2, XCircle, AlertTriangle, Clock, Terminal, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';

const SubmissionHistory = ({ problemId }) => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        setLoading(true);
        const response = await axiosClient.get(`/problem/submittedProblem/${problemId}`);
        setSubmissions(response.data);
        setError(null);
      } catch (err) {
        setError('Failed to fetch submission history');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, [problemId]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'accepted':
        return {
          icon: CheckCircle2,
          text: 'Accepted',
          classes: 'bg-emerald-50 text-emerald-700 border-emerald-200'
        };
      case 'wrong':
        return {
          icon: XCircle,
          text: 'Wrong Answer',
          classes: 'bg-rose-50 text-rose-700 border-rose-200'
        };
      case 'error':
        return {
          icon: AlertTriangle,
          text: 'Runtime / Compile Error',
          classes: 'bg-amber-50 text-amber-800 border-amber-200'
        };
      default:
        return {
          icon: Clock,
          text: status || 'Pending',
          classes: 'bg-slate-100 text-slate-600 border-slate-200'
        };
    }
  };

  const copyCode = (id, code) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-48">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-emerald-600 border-t-transparent mb-2"></div>
          <p className="text-slate-500 text-xs font-mono">Loading history...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-mono">
        {error}
      </div>
    );
  }

  if (!submissions || submissions.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-10 text-center">
        <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 inline-flex items-center justify-center text-slate-400 mb-3 shadow-xs">
          <Terminal className="w-6 h-6" />
        </div>
        <h4 className="text-slate-900 font-bold text-sm mb-1">No Past Submissions</h4>
        <p className="text-slate-500 text-xs max-w-xs mx-auto">
          Write a solution in the editor and click "Submit" to evaluate your code against hidden test cases.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 font-mono text-xs">
      {submissions.map((sub, index) => {
        const badge = getStatusBadge(sub.status);
        const Icon = badge.icon;
        const isExpanded = expandedId === sub._id;

        return (
          <div
            key={sub._id || index}
            className="rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all overflow-hidden shadow-xs"
          >
            <div 
              onClick={() => setExpandedId(isExpanded ? null : sub._id)}
              className="p-3.5 flex items-center justify-between cursor-pointer select-none"
            >
              <div className="flex items-center gap-3">
                <span className="text-slate-400 font-bold">#{submissions.length - index}</span>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${badge.classes}`}>
                  <Icon className="w-3.5 h-3.5" />
                  <span>{badge.text}</span>
                </span>
                <span className="text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200 text-[11px] font-medium">
                  {sub.language}
                </span>
              </div>

              <div className="flex items-center gap-4 text-slate-500">
                <span className="hidden sm:inline text-slate-400 text-[11px]">
                  {new Date(sub.createdAt).toLocaleDateString()} {new Date(sub.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </div>
            </div>

            {/* Expanded Code & Diagnostics */}
            {isExpanded && (
              <div className="border-t border-slate-200 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <div className="flex items-center gap-4">
                    <span>Runtime: <strong className="text-slate-800 font-semibold">{sub.runtime || 0}s</strong></span>
                    <span>Memory: <strong className="text-slate-800 font-semibold">{sub.memory || 0} KB</strong></span>
                    <span>Passed: <strong className="text-emerald-700 font-semibold">{sub.testCasesPassed ?? 0}/{sub.testCasesTotal ?? 0}</strong></span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyCode(sub._id, sub.code)}
                    className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer"
                  >
                    {copiedId === sub._id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === sub._id ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="rounded-lg bg-slate-900 border border-slate-800 p-3 overflow-x-auto">
                  <pre className="text-slate-100 text-xs font-mono leading-relaxed">
                    <code>{sub.code}</code>
                  </pre>
                </div>

                {sub.errorMessage && (
                  <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                    <span className="font-bold text-rose-700 block mb-0.5">Execution Error Message:</span>
                    <pre className="whitespace-pre-wrap">{sub.errorMessage}</pre>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default SubmissionHistory;
