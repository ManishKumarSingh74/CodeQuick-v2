import React from 'react';
import { Plus, Edit, Trash2, Home, Zap, Video, Wand2, ArrowUpRight, Terminal, ShieldCheck, Layers, Cpu } from 'lucide-react';
import { NavLink } from 'react-router';
import CodeQuickLogo from '../components/CodeQuickLogo';

function Admin() {
  const adminOptions = [
    {
      id: 'create',
      title: 'Create Problem',
      tag: 'Generator',
      tagColor: 'text-amber-800 bg-amber-50 border-amber-200',
      description: 'Design challenges manually or generate full problem statements, test cases, and solutions using the automated generator in seconds.',
      icon: Plus,
      badgeIcon: Wand2,
      borderHover: 'hover:border-amber-300 hover:shadow-md',
      buttonBg: 'bg-amber-600 hover:bg-amber-500 text-white font-bold',
      route: '/admin/create',
      stats: 'Quick-Gen'
    },
    {
      id: 'update',
      title: 'Update Problem',
      tag: 'Editor',
      tagColor: 'text-emerald-800 bg-emerald-50 border-emerald-200',
      description: 'Modify existing challenges, adjust time/memory limits, tweak descriptions, and calibrate hidden test cases.',
      icon: Edit,
      badgeIcon: Layers,
      borderHover: 'hover:border-emerald-300 hover:shadow-md',
      buttonBg: 'bg-slate-900 hover:bg-slate-800 text-white font-medium',
      route: '/admin/update',
      stats: 'Batch Edit'
    },
    {
      id: 'delete',
      title: 'Delete Problem',
      tag: 'Danger Zone',
      tagColor: 'text-rose-800 bg-rose-50 border-rose-200',
      description: 'Safely remove outdated, duplicate, or deprecated problems with cascade integrity checks on submissions.',
      icon: Trash2,
      badgeIcon: ShieldCheck,
      borderHover: 'hover:border-rose-300 hover:shadow-md',
      buttonBg: 'bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 text-slate-700 font-medium border border-slate-200',
      route: '/admin/delete',
      stats: 'Archive'
    },
    {
      id: 'video',
      title: 'Video Editorial',
      tag: 'Media Studio',
      tagColor: 'text-purple-800 bg-purple-50 border-purple-200',
      description: 'Upload, manage, and link video solution walkthroughs and hint tutorials to respective problem pages.',
      icon: Video,
      badgeIcon: Terminal,
      borderHover: 'hover:border-purple-300 hover:shadow-md',
      buttonBg: 'bg-white hover:bg-slate-50 text-slate-700 font-medium border border-slate-200',
      route: '/admin/video',
      stats: 'HD Stream'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 relative overflow-x-hidden selection:bg-amber-500/20 selection:text-amber-900 font-sans">
      {/* Subtle Ambient Radial Glows */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-amber-500/5 via-emerald-500/5 to-transparent blur-[140px] pointer-events-none -z-10" />

      {/* Navigation Bar */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/85 border-b border-slate-200 transition-all shadow-xs">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-4">
            <NavLink to="/" className="flex items-center gap-2.5 group">
              <CodeQuickLogo className="w-8 h-8 group-hover:scale-105 transition-transform drop-shadow-[0_0_12px_rgba(245,158,11,0.4)]" />
              <span className="text-xl font-black font-mono tracking-tight text-slate-900">
                CODE<span className="text-amber-600">QUICK</span>
              </span>
            </NavLink>
          </div>

          {/* Nav Actions */}
          <div className="flex items-center gap-3">
            <NavLink
              to="/homepage"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-medium text-slate-700 hover:text-slate-900 transition-all shadow-xs cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-slate-500" />
              <span>Exit to App</span>
            </NavLink>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        {/* Hero Section */}
        <div className="max-w-3xl mb-12">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-4 leading-tight">
            Problem Management <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 bg-clip-text text-transparent">
              & Developer Controls
            </span>
          </h1>

          <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
            Manage your challenge catalog, generate automated test suites, and monitor judge execution parameters from a single command center.
          </p>
        </div>

        {/* Quick Metrics Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 font-mono block mb-1">AUTOMATION</span>
            <span className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
              <Wand2 className="w-4 h-4 text-amber-600" /> 1-Click Gen
            </span>
          </div>
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 font-mono block mb-1">SUPPORTED RUNTIMES</span>
            <span className="text-lg font-bold text-slate-900">C++, Java, JS</span>
          </div>
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 font-mono block mb-1">EVALUATION</span>
            <span className="text-lg font-bold text-emerald-700">
              Judge0 Cloud
            </span>
          </div>
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
            <span className="text-xs text-slate-500 font-mono block mb-1">SECURITY</span>
            <span className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600" /> Admin Guard
            </span>
          </div>
        </div>

        {/* Bento Grid Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {adminOptions.map((option) => {
            const Icon = option.icon;
            return (
              <div
                key={option.id}
                className={`group relative rounded-2xl bg-white border border-slate-200 ${option.borderHover} transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-md`}
              >
                <div className="p-6 relative z-10 flex flex-col h-full">
                  {/* Card Top: Icon & Tag */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-800 group-hover:scale-105 transition-all shadow-xs">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${option.tagColor}`}>
                      {option.tag}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-amber-700 transition-colors">
                    {option.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-6 flex-grow">
                    {option.description}
                  </p>

                  {/* Card Action Link */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-400">
                      {option.stats}
                    </span>
                    <NavLink
                      to={option.route}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs transition-all shadow-xs ${option.buttonBg}`}
                    >
                      <span>Launch</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </NavLink>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Info Banner */}
        <div className="rounded-2xl bg-white border border-slate-200 p-8 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0 shadow-xs">
              <Wand2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-900 mb-1">
                Need to create a problem right now?
              </h4>
              <p className="text-sm text-slate-600">
                You can draft a problem description in plain English and automatically generate all test cases, signatures, and verified solutions.
              </p>
            </div>
          </div>
          <NavLink
            to="/admin/create"
            className="shrink-0 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2"
          >
            <span>Launch Problem Studio</span>
            <ArrowUpRight className="w-4 h-4" />
          </NavLink>
        </div>
      </main>
    </div>
  );
}

export default Admin;
