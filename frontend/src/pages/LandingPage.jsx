import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Code2, Terminal, Zap, ChevronRight, 
  CheckCircle2, Circle, ListChecks, MessageCircle, Send,
  Cpu, ArrowRight, ShieldCheck, HelpCircle, Bot, Play, Award
} from 'lucide-react';
import CodeQuickLogo from '../components/CodeQuickLogo';

const LandingPage = () => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const languages = [
    { name: 'C++', tag: 'GCC 13', desc: 'Ultra-fast execution' },
    { name: 'Java', tag: 'OpenJDK 21', desc: 'Enterprise standard' },
    { name: 'JavaScript', tag: 'Node 22', desc: 'High-speed V8 engine' },
  ];

  const steps = [
    { 
      num: '01', 
      title: 'Select a Targeted Challenge', 
      desc: 'Browse through curated problems tagged by dynamic programming, graphs, arrays, and linked lists with clear difficulty tiers.' 
    },
    { 
      num: '02', 
      title: 'Code in High-Speed Monaco IDE', 
      desc: 'Write in C++, Java, or JavaScript with instant syntax highlights, smart completion, and zero local compiler setup.' 
    },
    { 
      num: '03', 
      title: 'Real-Time Judge0 & Execution Diagnostics', 
      desc: 'Run against edge-case test suites in under 500ms, inspect memory & execution benchmarks, and verify solution correctness.' 
    }
  ];

  const recentProblems = [
    { name: 'Two Sum', diff: 'Easy', tag: 'Array', solved: true },
    { name: 'Valid Parentheses', diff: 'Easy', tag: 'Stack', solved: true },
    { name: 'Longest Palindromic Substring', diff: 'Medium', tag: 'DP', solved: true },
    { name: 'Merge K Sorted Lists', diff: 'Hard', tag: 'Linked List', solved: false },
    { name: 'Course Schedule (Graph Cycles)', diff: 'Medium', tag: 'Graph', solved: false },
  ];

  const solvedCount = recentProblems.filter(p => p.solved).length;

  return (
    <div className="bg-slate-50 text-slate-900 min-h-screen overflow-x-hidden font-sans selection:bg-orange-500/20 selection:text-orange-950">
      {/* Subtle Ambient Radial Lights in Warm Amber/Orange */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[450px] bg-gradient-to-b from-orange-500/8 via-amber-500/5 to-transparent blur-[140px] pointer-events-none z-0" />
      <div className="fixed top-1/3 right-0 w-[500px] h-[500px] bg-orange-500/5 blur-[140px] pointer-events-none z-0" />

      {/* Global Navigation */}
      <nav className={`fixed w-full top-0 z-50 transition-all duration-300 ${
        scrollY > 20 
          ? 'bg-white/90 backdrop-blur-md border-b border-slate-200/80 py-3.5 shadow-xs' 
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

            <div className="flex items-center gap-3 sm:gap-4">
              <NavLink 
                to="/login" 
                className="text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-950 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
              >
                Sign In
              </NavLink>
              <NavLink to="/signup">
                <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-semibold text-xs sm:text-sm transition-all shadow-sm shadow-orange-600/25 cursor-pointer">
                  <span>Start Coding</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </NavLink>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 pt-32 pb-20 lg:pt-44 lg:pb-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center mb-16 lg:mb-20">
            {/* Left: Headline & Actions */}
            <div className="lg:col-span-7">
              {/* Signature Two-Tone Headline (Mirroring User Reference) */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#0c1322] mb-6 leading-[1.08]">
                Problem Management <br />
                <span className="text-[#ea580c]">
                  & Developer Controls
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 mb-8 leading-relaxed max-w-2xl font-normal">
                A distraction-free, zero-setup engineering platform for C++, Java, and JavaScript. Test algorithms against real input constraints, inspect instant diagnostics, and accelerate problem-solving skills with structured feedback.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <NavLink to="/signup">
                  <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 hover:bg-orange-500 px-6 py-3.5 text-sm font-bold text-white transition-all shadow-md shadow-orange-600/20 hover:shadow-lg cursor-pointer">
                    <Terminal className="w-4 h-4 text-white" />
                    <span>Solve First Challenge</span>
                  </button>
                </NavLink>
                <NavLink to="/login">
                  <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-orange-50/50 border border-slate-300 hover:border-orange-300 px-6 py-3.5 text-sm font-semibold text-slate-800 hover:text-orange-950 transition-all shadow-xs cursor-pointer">
                    <span>Explore Problems</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-orange-600" />
                  </button>
                </NavLink>
              </div>
            </div>

            {/* Right: Developer Coding Focus Visual */}
            <div className="lg:col-span-5 relative flex items-center justify-center lg:justify-end">
              {/* Decorative Warm Ambient Glow */}
              <div className="absolute w-[360px] h-[360px] bg-gradient-to-tr from-orange-500/15 via-amber-500/10 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

              <div className="relative group max-w-[440px] w-full">
                {/* Main Hero Developer Graphic */}
                <div className="relative overflow-hidden rounded-3xl transition-transform duration-500 group-hover:scale-[1.01] drop-shadow-[0_20px_35px_rgba(234,88,12,0.12)]">
                  <img 
                    src="/developer-workspace.jpg" 
                    alt="Developer working on dual-monitor setup in deep focus with orange contour" 
                    className="w-full h-auto object-cover object-center"
                  />
                </div>

                {/* Floating Metric Card: Execution Benchmark */}
                <div className="absolute -bottom-4 -left-4 bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg rounded-2xl p-3.5 flex items-center gap-3 transition-transform duration-300 group-hover:-translate-y-1">
                  <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-200/80 flex items-center justify-center text-orange-600">
                    <Terminal className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-mono text-slate-500 font-medium">Sub-second Execution</div>
                    <div className="text-xs font-bold text-slate-900 font-mono">0.02s Judge0 Benchmarks</div>
                  </div>
                </div>

                {/* Floating Language Card */}
                <div className="absolute -top-3 -right-3 bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg rounded-xl px-3.5 py-2 flex items-center gap-2 transition-transform duration-300 group-hover:translate-y-1">
                  <Code2 className="w-3.5 h-3.5 text-orange-600" />
                  <span className="text-xs font-mono font-bold text-slate-800">C++ • Java • Node.js</span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Live Workspace Showcase */}
          <div className="relative rounded-2xl bg-white border border-slate-200/90 shadow-2xl overflow-hidden group">
            {/* Editor Window Header */}
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100/90 px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-rose-400" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                </div>
                <span className="h-4 w-px bg-slate-200" />
                <div className="flex items-center gap-2 text-xs font-mono text-slate-700 font-semibold">
                  <Code2 className="w-3.5 h-3.5 text-orange-600" />
                  <span>CodeQuick IDE • Live Benchmarking</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-slate-600 bg-white px-2.5 py-0.5 rounded border border-slate-200 font-medium">
                  Judge0 Isolated Environment
                </span>
                <div className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-mono font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Verified 0.02s</span>
                </div>
              </div>
            </div>

            {/* Split Showcase: Hero Visual Image + Solved Progress */}
            <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
              {/* Product Visual Showcase Image */}
              <div className="lg:col-span-2 relative bg-slate-950 overflow-hidden flex items-center justify-center min-h-[340px] sm:min-h-[420px]">
                <img 
                  src="/hero-preview.jpg" 
                  alt="CodeQuick Platform Interface Preview" 
                  className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent pointer-events-none" />
              </div>

              {/* Progress & Solved List Preview */}
              <div className="p-6 bg-slate-50/70 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono uppercase tracking-wider text-slate-700 font-bold flex items-center gap-2">
                      <ListChecks className="w-4 h-4 text-orange-600" />
                      Candidate Session
                    </span>
                    <span className="text-xs font-mono font-bold text-orange-700 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                      {solvedCount} / {recentProblems.length} Solved
                    </span>
                  </div>

                  <ul className="space-y-2">
                    {recentProblems.map((p, idx) => (
                      <li 
                        key={idx}
                        className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200 text-xs shadow-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          {p.solved ? (
                            <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                          )}
                          <span className={p.solved ? 'text-slate-900 font-semibold' : 'text-slate-500'}>
                            {p.name}
                          </span>
                        </div>
                        <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                          p.diff === 'Easy' ? 'text-emerald-700 bg-emerald-50 border border-emerald-200' :
                          p.diff === 'Medium' ? 'text-orange-700 bg-orange-50 border border-orange-200' :
                          'text-rose-700 bg-rose-50 border border-rose-200'
                        }`}>
                          {p.diff}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200 text-center">
                  <NavLink to="/signup" className="text-xs font-semibold text-orange-700 hover:text-orange-600 flex items-center justify-center gap-1 group">
                    <span>Unlock Full Library (100+ Problems)</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </NavLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Runtimes Bar */}
      <section className="py-12 border-y border-slate-200 bg-white relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-xs font-mono uppercase tracking-widest text-slate-500 mb-6 font-semibold">
            Supported Execution Runtimes
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {languages.map((l, idx) => (
              <div 
                key={idx}
                className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between shadow-xs hover:border-orange-300 transition-colors"
              >
                <div>
                  <h4 className="text-base font-bold text-slate-900">{l.name}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{l.desc}</p>
                </div>
                <span className="text-xs font-mono font-semibold text-orange-700 bg-orange-50 border border-orange-200 px-2.5 py-1 rounded shadow-xs">
                  {l.tag}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section className="py-24 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0c1322] mb-3">
              Built for Clarity, <span className="text-orange-600">Not Bloat.</span>
            </h2>
            <p className="text-slate-600 text-base">
              Everything you need to sharpen algorithmic thinking without distracting gimmicks.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 3 Pillars */}
            <div className="flex flex-col gap-4 lg:col-span-1">
              <div className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-orange-200 transition-colors shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200/80 flex items-center justify-center text-orange-600 mb-3">
                  <Terminal className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-1">Instant Browser IDE</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Monaco editor with customized clean themes, auto-closing brackets, and line diagnostics.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-orange-200 transition-colors shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200/80 flex items-center justify-center text-orange-600 mb-3">
                  <Cpu className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-1">Interactive Doubt Assistance</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Never get blocked on syntax or complexity. Get Socratic hints that guide you without spoiling solutions.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-orange-200 transition-colors shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-800 mb-3">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-1">Judge0 Sandboxed Testing</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Isolated, secure execution against hidden edge cases, boundary values, and resource limits.
                </p>
              </div>
            </div>

            {/* Interactive Chat Simulation */}
            <div className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50">
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-orange-600" />
                  <span className="text-xs font-mono font-semibold text-slate-700">
                    Interactive Code Assistant • Socratic Guidance
                  </span>
                </div>
                <span className="text-xs font-mono text-slate-500 font-medium">
                  Active Session
                </span>
              </div>

              <div className="p-6 space-y-4">
                <div className="flex justify-end">
                  <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-slate-900 text-white font-medium text-xs sm:text-sm px-4 py-3">
                    Why is my Two Sum solution failing on large test inputs?
                  </div>
                </div>

                <div className="flex justify-start">
                  <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm px-4 py-3 font-mono space-y-2">
                    <p>
                      Your nested loop has a time complexity of <span className="text-rose-600 font-bold">O(N²)</span>. On an array with 100,000 elements, it takes ~10¹⁰ operations and exceeds the 1.0s limit.
                    </p>
                    <p className="text-orange-800 font-medium">
                      💡 Hint: As you iterate once, what if you check if <code className="bg-white border border-orange-200 px-1 py-0.5 rounded text-orange-700 font-bold">target - current</code> was already saved in a hash table?
                    </p>
                  </div>
                </div>

                <div className="flex justify-end">
                  <div className="max-w-[80%] rounded-2xl rounded-tr-sm bg-slate-900 text-white font-medium text-xs sm:text-sm px-4 py-3">
                    Ah, that makes the lookup O(1) so the whole loop runs in O(N)!
                  </div>
                </div>
              </div>

              <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center gap-3">
                <div className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-400 font-mono">
                  Ask for a hint, edge-case check, or complexity analysis...
                </div>
                <button className="w-9 h-9 rounded-xl bg-orange-600 hover:bg-orange-500 text-white flex items-center justify-center transition-colors shadow-xs cursor-pointer">
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Steps Section */}
      <section className="py-24 border-y border-slate-200 bg-white relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-orange-300 transition-all shadow-xs">
                <span className="text-2xl font-black font-mono text-orange-600 block mb-3">
                  {s.num}
                </span>
                <h3 className="text-lg font-bold text-[#0c1322] mb-2">{s.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-28 relative z-10 text-center">
        <div className="max-w-3xl mx-auto px-6">
          <div className="p-10 sm:p-14 rounded-3xl bg-[#0c1322] text-white border border-slate-800 shadow-2xl relative overflow-hidden">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 tracking-tight">
              Ready to Accelerate Your Problem Solving?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto mb-8 leading-relaxed">
              Join CodeQuick now. Completely free, no card required. Practice C++, Java, and JavaScript challenges in seconds.
            </p>
            <NavLink to="/signup">
              <button className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm shadow-xl shadow-orange-600/30 transition-all cursor-pointer">
                <span>Create Free Account</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </NavLink>
          </div>
        </div>
      </section>

      {/* Global Footer */}
      <footer className="border-t border-slate-200 bg-white py-12 relative z-10 text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CodeQuickLogo className="w-6 h-6 drop-shadow-[0_0_8px_rgba(234,88,12,0.4)]" />
            <span className="font-bold text-slate-900">CODEQUICK PLATFORM</span>
            <span>• © {new Date().getFullYear()}</span>
          </div>
          <div className="flex items-center gap-6">
            <NavLink to="/login" className="hover:text-orange-600 transition-colors">Sign In</NavLink>
            <NavLink to="/signup" className="hover:text-orange-600 transition-colors">Register</NavLink>
            <span className="text-slate-600 font-medium">
              All Systems Operational
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};



export default LandingPage;
