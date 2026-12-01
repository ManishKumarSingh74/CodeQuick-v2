import { useEffect, useState } from 'react';
import axiosClient from '../utils/axiosClient';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { invalidateProblemCache } from '../problemSlice';
import { ArrowLeft, Search, Trash2, X, AlertCircle } from 'lucide-react';

const AdminDelete = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchProblems();
  }, []);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const { data } = await axiosClient.get('/problem/getAllProblem');
      setProblems(data);
    } catch (err) {
      setError('Failed to fetch problems from database');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this problem? All associated user submission records will be affected.')) return;
    
    setDeletingId(id);
    try {
      await axiosClient.delete(`/problem/delete/${id}`);
      dispatch(invalidateProblemCache());
      setProblems(problems.filter(problem => problem._id !== id));
    } catch (err) {
      setError('Failed to delete problem: ' + (err.response?.data?.message || err.message));
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  const getDifficultyColor = (difficulty) => {
    const diff = difficulty?.toLowerCase();
    switch (diff) {
      case 'easy': return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'medium': return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'hard': return 'bg-rose-50 text-rose-800 border-rose-200';
      default: return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const filteredProblems = problems.filter(problem =>
    problem.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    problem.tags?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex justify-center items-center font-sans">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-rose-600 border-t-transparent mb-3"></div>
          <p className="text-slate-500 font-mono text-xs">Loading problem catalog...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 relative overflow-x-hidden selection:bg-rose-500/20 selection:text-rose-900 font-sans">
      <div className="max-w-6xl mx-auto px-6 py-10 relative z-10">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/adminpanel')}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-mono text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg bg-white border border-slate-200 transition-colors cursor-pointer shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Admin</span>
          </button>

          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <span>Problem Deprecation & Archive</span>
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                  Danger Zone
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 font-mono">
                Remove unwanted or duplicate challenges from the live platform library
              </p>
            </div>

            <div className="text-xs font-mono text-slate-600 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs">
              Total: <strong className="text-slate-900">{filteredProblems.length}</strong> problems
            </div>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-mono mb-6 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Search Input Bar */}
        <div className="relative mb-6">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search problems by title, tag, or topic..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-9 py-2.5 text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-500/10 transition-all shadow-xs"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Problems List */}
        {filteredProblems.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
            <p className="text-slate-500 text-sm font-mono">No matching problems found.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredProblems.map((problem, index) => (
              <div
                key={problem._id}
                className="p-4 rounded-xl bg-white hover:bg-slate-50/80 border border-slate-200 hover:border-slate-300 transition-all flex items-center justify-between gap-4 shadow-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-slate-400 font-mono text-xs font-bold w-6">#{index + 1}</span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 truncate">{problem.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border uppercase ${getDifficultyColor(problem.difficulty)}`}>
                        {problem.difficulty}
                      </span>
                      <span className="text-[10px] font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 font-medium">
                        {problem.tags}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={deletingId === problem._id}
                  onClick={() => handleDelete(problem._id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-mono font-semibold transition-all cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {deletingId === problem._id ? (
                    <span className="w-3.5 h-3.5 border-2 border-rose-700 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  <span>{deletingId === problem._id ? 'Deleting...' : 'Delete'}</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDelete;
