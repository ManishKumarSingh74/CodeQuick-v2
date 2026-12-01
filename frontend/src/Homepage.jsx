import { useEffect, useState, useRef } from 'react';
import { NavLink } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser, clearAuth } from './authSlice';
import { fetchProblems, fetchSolvedProblems, clearProblemState } from './problemSlice';
import CodeQuickLogo from './components/CodeQuickLogo';
import { 
  CheckCircle2, Circle, Search, X, 
  Terminal, LogOut, ShieldAlert,
  ArrowUpRight, Layers, Flame, Trophy, Filter, ChevronDown
} from 'lucide-react';

function Homepage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { problems, solvedProblems, isProblemsFetched, isSolvedFetched } = useSelector((state) => state.problems);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    difficulty: 'all',
    tag: 'all',
    status: 'all'
  });
  const [scrollY, setScrollY] = useState(0);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // In-Memory Caching: Only fetch if not already in Redux store
  useEffect(() => {
    if (!isProblemsFetched) {
      dispatch(fetchProblems());
    }
    if (user && !isSolvedFetched) {
      dispatch(fetchSolvedProblems());
    }
  }, [dispatch, user, isProblemsFetched, isSolvedFetched]);

  const handleLogout = () => {
    dispatch(logoutUser());
    dispatch(clearAuth());
    dispatch(clearProblemState());
  };

  const isProblemSolved = (id) => {
    return solvedProblems.some(sp => (typeof sp === 'object' ? sp._id === id : sp === id));
  };

  const filteredProblems = problems.filter(problem => {
    const matchesSearch = searchTerm === '' || 
      problem.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      problem.tags?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const difficultyMatch = filters.difficulty === 'all' || problem.difficulty?.toLowerCase() === filters.difficulty;
    const tagMatch = filters.tag === 'all' || problem.tags?.toLowerCase() === filters.tag.toLowerCase();
    
    const solved = isProblemSolved(problem._id);
    const statusMatch = filters.status === 'all' ||
      (filters.status === 'solved' && solved) ||
      (filters.status === 'unsolved' && !solved);

    return matchesSearch && difficultyMatch && tagMatch && statusMatch;
  });

  const hasActiveFilters = filters.difficulty !== 'all' || filters.tag !== 'all' || filters.status !== 'all' || searchTerm !== '';
  const clearFilters = () => {
    setFilters({ difficulty: 'all', tag: 'all', status: 'all' });
    setSearchTerm('');
  };

  const stats = {
    total: problems.length,
    solved: solvedProblems.length,
    easy: problems.filter(p => p.difficulty?.toLowerCase() === 'easy').length,
    medium: problems.filter(p => p.difficulty?.toLowerCase() === 'medium').length,
    hard: problems.filter(p => p.difficulty?.toLowerCase() === 'hard').length,
  };

  const solvedPct = stats.total > 0 ? Math.round((stats.solved / stats.total) * 100) : 0;
  const ringCircumference = 2 * Math.PI * 32;
  const ringOffset = ringCircumference - (solvedPct / 100) * ringCircumference;

  const difficultyOptions = [
    { value: 'all', label: 'All Difficulties' },
    { value: 'easy', label: 'Easy' },
    { value: 'medium', label: 'Medium' },
    { value: 'hard', label: 'Hard' },
  ];

  const statusOptions = [
    { value: 'all', label: 'All' },
    { value: 'solved', label: 'Solved' },
    { value: 'unsolved', label: 'Todo' },
  ];

  const tagOptions = [
    { value: 'all', label: 'All Categories' },
    { value: 'array', label: 'Array' },
    { value: 'linkedList', label: 'Linked List' },
    { value: 'graph', label: 'Graph' },
    { value: 'dp', label: 'Dynamic Prog' },
  ];

  return (
    <div className="bg-slate-50 text-slate-900 min-h-screen overflow-x-hidden font-sans selection:bg-orange-500/20 selection:text-orange-950">
      {/* Subtle Ambient Radial Lights */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[320px] bg-gradient-to-b from-orange-500/8 via-amber-500/5 to-transparent blur-[140px] pointer-events-none z-0" />

      {/* Top Navbar */}
      <nav className={`fixed w-full top-0 z-50 transition-all duration-300 ${
        scrollY > 20 
          ? 'bg-white/90 backdrop-blur-md border-b border-slate-200 py-3.5 shadow-xs' 
          : 'bg-transparent py-5'
      }`}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between">
            <NavLink to="/" className="flex items-center gap-3 group">
              <CodeQuickLogo className="w-8 h-8 group-hover:scale-105 transition-transform drop-shadow-[0_0_12px_rgba(234,88,12,0.3)]" />
              <span className="text-xl font-black font-mono tracking-tight text-slate-950">
                CODE<span className="text-orange-600">QUICK</span>
              </span>
            </NavLink>

            <div className="flex items-center gap-4">
              {user?.role === 'admin' && (
                <NavLink 
                  to="/adminpanel"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-50 border border-orange-200 text-orange-800 hover:bg-orange-100 text-xs font-semibold font-mono transition-all shadow-xs"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-orange-600" />
                  <span>Admin Panel</span>
                </NavLink>
              )}

              {/* User Dropdown (Click to Toggle) */}
              <div className="relative" ref={profileMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                  aria-expanded={isProfileMenuOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 transition-all cursor-pointer shadow-xs"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#0C1322] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    {user?.firstName?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span className="text-slate-800 text-xs font-semibold hidden sm:inline">
                    {user?.firstName || 'Developer'}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {isProfileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 z-50">
                    <div className="bg-white border border-slate-200 rounded-xl shadow-xl p-1.5 text-xs">
                      <div className="px-3 py-2 border-b border-slate-100 mb-1">
                        <p className="font-semibold text-slate-900 truncate">{user?.firstName} {user?.lastName}</p>
                        <p className="text-slate-500 font-mono text-[11px] truncate">{user?.emailId}</p>
                      </div>

                      {user?.role === 'admin' && (
                        <NavLink
                          to="/adminpanel"
                          onClick={() => setIsProfileMenuOpen(false)}
                          className="w-full px-3 py-2 text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-lg flex items-center gap-2 transition-colors font-medium"
                        >
                          <ShieldAlert className="w-4 h-4 text-orange-600" />
                          <span>Admin Console</span>
                        </NavLink>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          handleLogout();
                        }}
                        className="w-full px-3 py-2 text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg flex items-center gap-2 transition-colors font-medium text-left cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Dashboard */}
      <main className="max-w-7xl mx-auto px-6 pt-28 pb-20 relative z-10 space-y-7">
        {/* Welcome & Progress Overview Banner */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 shadow-xs">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            {/* User Intro & Progress Circle */}
            <div className="flex items-center gap-5">
              <div className="relative w-20 h-20 shrink-0">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="32" fill="none" stroke="#F1F5F9" strokeWidth="6" />
                  <circle
                    cx="40" cy="40" r="32" fill="none"
                    stroke="#EA580C" strokeWidth="6" strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-700 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-base font-black font-mono text-[#0C1322] leading-none">{solvedPct}%</span>
                  <span className="text-[9px] font-mono text-slate-500 uppercase mt-0.5 font-semibold">Cleared</span>
                </div>
              </div>

              <div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#0C1322]">
                  Welcome back, {user?.firstName || 'Developer'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  You have solved <span className="text-orange-600 font-bold font-mono">{stats.solved}</span> of <span className="text-slate-900 font-bold font-mono">{stats.total}</span> challenges.
                </p>
              </div>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-3 gap-3 w-full lg:w-auto shrink-0">
              <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200/80 text-center min-w-[95px]">
                <span className="text-[10px] font-mono font-bold text-emerald-800 uppercase block mb-0.5">Easy</span>
                <span className="text-lg font-black font-mono text-emerald-900">{stats.easy}</span>
              </div>
              <div className="px-4 py-3 rounded-xl bg-orange-50 border border-orange-200/80 text-center min-w-[95px]">
                <span className="text-[10px] font-mono font-bold text-orange-800 uppercase block mb-0.5">Medium</span>
                <span className="text-lg font-black font-mono text-orange-900">{stats.medium}</span>
              </div>
              <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200/80 text-center min-w-[95px]">
                <span className="text-[10px] font-mono font-bold text-rose-800 uppercase block mb-0.5">Hard</span>
                <span className="text-lg font-black font-mono text-rose-900">{stats.hard}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by title, tag, or topic..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-8 py-2 text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-orange-600 focus:ring-2 focus:ring-orange-500/10 transition-all"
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

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center justify-center gap-1.5 text-xs font-mono text-slate-600 hover:text-slate-900 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5 text-rose-500" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          {/* Filter Buttons Row */}
          <div className="flex flex-wrap items-center gap-y-3 gap-x-6 pt-3 border-t border-slate-100">
            {/* Status */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-mono uppercase text-slate-500 mr-1 font-semibold">Status:</span>
              {statusOptions.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setFilters({ ...filters, status: opt.value })}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                    filters.status === opt.value
                      ? 'bg-orange-600 text-white font-bold shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 border border-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Difficulty */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-mono uppercase text-slate-500 mr-1 font-semibold">Difficulty:</span>
              {difficultyOptions.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setFilters({ ...filters, difficulty: opt.value })}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                    filters.difficulty === opt.value
                      ? 'bg-[#0C1322] text-white font-bold shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 border border-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Topic */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-mono uppercase text-slate-500 mr-1 font-semibold">Topic:</span>
              {tagOptions.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setFilters({ ...filters, tag: opt.value })}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                    filters.tag === opt.value
                      ? 'bg-[#0C1322] text-white font-bold shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 border border-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Problems List Section */}
        <div className="space-y-2.5">
          {filteredProblems.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center shadow-xs">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 inline-flex items-center justify-center text-slate-400 mb-4">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">No Matching Challenges Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6">
                Try adjusting your search terms or relaxing category and difficulty filters.
              </p>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-all shadow-xs cursor-pointer"
                >
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            filteredProblems.map((problem) => {
              const isSolved = isProblemSolved(problem._id);
              const diff = problem.difficulty?.toLowerCase();

              return (
                <NavLink
                  key={problem._id}
                  to={`/problem/${problem._id}`}
                  className="group flex items-center justify-between p-4 sm:p-5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-orange-300 shadow-xs hover:shadow-sm transition-all duration-200"
                >
                  {/* Left: Status Icon + Title + Category Tag */}
                  <div className="flex items-center gap-4 min-w-0 flex-1 pr-4">
                    <div className="shrink-0">
                      {isSolved ? (
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-xs">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-300 group-hover:text-slate-400 group-hover:border-slate-300 transition-colors">
                          <Circle className="w-4 h-4" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-orange-600 transition-colors truncate">
                          {problem.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[11px] font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 font-medium">
                          {problem.tags}
                        </span>
                        {isSolved && (
                          <span className="text-[10px] font-mono font-semibold text-emerald-700 flex items-center gap-1">
                            • Solved
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Difficulty Tag & Solve Action */}
                  <div className="flex items-center gap-4 shrink-0">
                    <span className={`text-[11px] font-mono font-semibold px-2.5 py-1 rounded-md border ${
                      diff === 'easy' ? 'text-emerald-800 bg-emerald-50 border-emerald-200' :
                      diff === 'medium' ? 'text-orange-800 bg-orange-50 border-orange-200' :
                      'text-rose-800 bg-rose-50 border-rose-200'
                    }`}>
                      {diff ? diff.charAt(0).toUpperCase() + diff.slice(1) : 'Medium'}
                    </span>

                    <div className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-slate-500 group-hover:text-orange-600 transition-colors">
                      <span>{isSolved ? 'Review' : 'Solve'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </div>
                  </div>
                </NavLink>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}

export default Homepage;
