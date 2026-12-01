import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axiosClient from '../utils/axiosClient';
import { useNavigate } from 'react-router';
import { useDispatch } from 'react-redux';
import { invalidateProblemCache } from '../problemSlice';
import { 
  ArrowLeft, 
  Wand2, 
  CheckCircle2, 
  AlertCircle, 
  Plus, 
  Trash2, 
  Code2, 
  Layers, 
  FileCode2, 
  Cpu, 
  Check, 
  Eye, 
  EyeOff,
  Flame
} from 'lucide-react';

const problemSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  tags: z.enum(['array', 'linkedList', 'graph', 'dp']),
  visibleTestCases: z.array(
    z.object({
      input: z.string().min(1, 'Input is required'),
      output: z.string().min(1, 'Output is required'),
      explanation: z.string().min(1, 'Explanation is required')
    })
  ).min(1, 'At least one visible test case required'),
  hiddenTestCases: z.array(
    z.object({
      input: z.string().min(1, 'Input is required'),
      output: z.string().min(1, 'Output is required')
    })
  ).min(1, 'At least one hidden test case required'),
  startCode: z.array(
    z.object({
      language: z.enum(['C++', 'Java', 'JavaScript']),
      initialCode: z.string().min(1, 'Initial code is required')
    })
  ).length(3, 'All three languages required'),
  referenceSolution: z.array(
    z.object({
      language: z.enum(['C++', 'Java', 'JavaScript']),
      completeCode: z.string().min(1, 'Complete code is required')
    })
  ).length(3, 'All three languages required')
});

function AdminPanel() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiSuccess, setAiSuccess] = useState('');
  const [activeLangTab, setActiveLangTab] = useState(0); // 0: C++, 1: Java, 2: JavaScript
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(problemSchema),
    defaultValues: {
      difficulty: 'medium',
      tags: 'array',
      visibleTestCases: [
        { input: '', output: '', explanation: '' }
      ],
      hiddenTestCases: [
        { input: '', output: '' }
      ],
      startCode: [
        { language: 'C++', initialCode: '' },
        { language: 'Java', initialCode: '' },
        { language: 'JavaScript', initialCode: '' }
      ],
      referenceSolution: [
        { language: 'C++', completeCode: '' },
        { language: 'Java', completeCode: '' },
        { language: 'JavaScript', completeCode: '' }
      ]
    }
  });

  const {
    fields: visibleFields,
    append: appendVisible,
    remove: removeVisible
  } = useFieldArray({
    control,
    name: 'visibleTestCases'
  });

  const {
    fields: hiddenFields,
    append: appendHidden,
    remove: removeHidden
  } = useFieldArray({
    control,
    name: 'hiddenTestCases'
  });

  const handleGenerateWithAi = async () => {
    if (!aiPrompt.trim()) {
      setAiError('Please enter a problem description or topic prompt first.');
      return;
    }
    setAiError('');
    setAiSuccess('');
    setIsGenerating(true);

    try {
      const res = await axiosClient.post('/problem/generate-ai', {
        description: aiPrompt.trim()
      });

      const generated = res.data;
      if (generated) {
        reset({
          title: generated.title || '',
          description: generated.description || '',
          difficulty: generated.difficulty || 'medium',
          tags: generated.tags || 'array',
          visibleTestCases: generated.visibleTestCases || [],
          hiddenTestCases: generated.hiddenTestCases || [],
          startCode: generated.startCode || [
            { language: 'C++', initialCode: '' },
            { language: 'Java', initialCode: '' },
            { language: 'JavaScript', initialCode: '' }
          ],
          referenceSolution: generated.referenceSolution || [
            { language: 'C++', completeCode: '' },
            { language: 'Java', completeCode: '' },
            { language: 'JavaScript', completeCode: '' }
          ]
        });
        setAiSuccess('Problem generated successfully! All fields below have been populated. Review and edit as needed before creating.');
      }
    } catch (err) {
      console.error(err);
      setAiError(err.response?.data?.message || err.message || 'Failed to generate problem with AI.');
    } finally {
      setIsGenerating(false);
    }
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      await axiosClient.post('/problem/create', data);
      dispatch(invalidateProblemCache());
      alert('Problem created successfully!');
      navigate('/adminpanel');
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data || error.message;
      alert(`Error creating problem:\n${msg}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const languages = ['C++', 'Java', 'JavaScript'];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 relative overflow-x-hidden selection:bg-amber-500/20 selection:text-amber-900 font-sans">
      {/* Subtle Ambient Radial Glows */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-gradient-to-b from-amber-500/5 via-orange-500/5 to-transparent blur-[140px] pointer-events-none -z-10" />

      {/* Top Breadcrumb Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/85 border-b border-slate-200 shadow-xs">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => navigate('/adminpanel')}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 hover:text-slate-900 transition-colors bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg border border-slate-200 cursor-pointer shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Admin</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-500 font-medium">Problem Studio</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10 relative z-10">
        {/* Page Title & Intro */}
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 mb-2">
            Create New Coding Problem
          </h1>
          <p className="text-slate-600 text-sm sm:text-base">
            Draft a problem manually, or use the automated generator to build the full problem schema automatically.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Automated Generator Card */}
          <section className="relative rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 font-bold shadow-xs">
                  <Wand2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    Automated Problem Generator
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Type a brief prompt or rough question. System generates title, constraints, visible & hidden test cases, starter code, and verified solutions.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <textarea
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="e.g. Write a problem to find the longest palindromic substring in a string. Include edge cases with single characters, repeating letters, and performance constraints."
                  rows={3}
                  disabled={isGenerating}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-amber-600 focus:ring-2 focus:ring-amber-500/15 transition-all resize-y"
                />
              </div>

              {aiError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{aiError}</span>
                </div>
              )}

              {aiSuccess && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{aiSuccess}</span>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleGenerateWithAi}
                  disabled={isGenerating}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isGenerating ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Generating Problem Schema...</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-3.5 h-3.5 text-amber-400" />
                      <span>Auto-Generate Complete Problem</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>

          {/* Basic Information Section */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-2.5 mb-6">
              <Layers className="w-5 h-5 text-amber-600" />
              <h2 className="text-lg font-bold text-slate-900">Basic Information</h2>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                  Problem Title
                </label>
                <input
                  {...register('title')}
                  placeholder="e.g. Longest Palindromic Substring"
                  className={`w-full bg-slate-50 border ${errors.title ? 'border-rose-400' : 'border-slate-300'} rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-amber-600 focus:ring-2 focus:ring-amber-500/15 transition-all`}
                />
                {errors.title && (
                  <p className="text-rose-600 text-xs mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>{errors.title.message}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                  Description & Constraints (Markdown Supported)
                </label>
                <textarea
                  {...register('description')}
                  placeholder="Provide detailed problem description, input format, output format, and constraints..."
                  rows={6}
                  className={`w-full bg-slate-50 border ${errors.description ? 'border-rose-400' : 'border-slate-300'} rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-amber-600 focus:ring-2 focus:ring-amber-500/15 transition-all font-mono text-xs`}
                />
                {errors.description && (
                  <p className="text-rose-600 text-xs mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>{errors.description.message}</span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                    Difficulty Level
                  </label>
                  <select
                    {...register('difficulty')}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-amber-600 transition-all cursor-pointer"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                    Primary DSA Category Tag
                  </label>
                  <select
                    {...register('tags')}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-amber-600 transition-all cursor-pointer"
                  >
                    <option value="array">Array</option>
                    <option value="linkedList">Linked List</option>
                    <option value="graph">Graph</option>
                    <option value="dp">Dynamic Programming</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

          {/* Test Cases Section */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-2.5 mb-6">
              <Code2 className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-bold text-slate-900">Test Suite Calibration</h2>
            </div>

            {/* Visible Test Cases */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-900">Visible Test Cases</h3>
                  <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded font-medium">
                    Shown to Candidate
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => appendVisible({ input: '', output: '', explanation: '' })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold transition-all cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Visible Case</span>
                </button>
              </div>

              <div className="space-y-4">
                {visibleFields.map((field, index) => (
                  <div key={field.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 relative">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-mono font-semibold text-emerald-700">
                        # Case {index + 1}
                      </span>
                      {visibleFields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVisible(index)}
                          className="text-xs text-rose-600 hover:text-rose-700 flex items-center gap-1 p-1 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                      <div>
                        <label className="text-[11px] font-mono text-slate-500 mb-1 block font-semibold">Standard Input (stdin)</label>
                        <input
                          {...register(`visibleTestCases.${index}.input`)}
                          placeholder="Raw stdin input string"
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-mono text-slate-500 mb-1 block font-semibold">Expected Output (stdout)</label>
                        <input
                          {...register(`visibleTestCases.${index}.output`)}
                          placeholder="Raw stdout expected string"
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-mono text-slate-500 mb-1 block font-semibold">Explanation</label>
                      <input
                        {...register(`visibleTestCases.${index}.explanation`)}
                        placeholder="Explain how this input leads to the expected output"
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hidden Test Cases */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <EyeOff className="w-4 h-4 text-amber-600" />
                  <h3 className="text-sm font-bold text-slate-900">Hidden Test Cases</h3>
                  <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded font-medium">
                    Judge Evaluation Only
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => appendHidden({ input: '', output: '' })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold transition-all cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Hidden Case</span>
                </button>
              </div>

              <div className="space-y-4">
                {hiddenFields.map((field, index) => (
                  <div key={field.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 relative">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-mono font-semibold text-amber-700">
                        # Hidden Case {index + 1}
                      </span>
                      {hiddenFields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeHidden(index)}
                          className="text-xs text-rose-600 hover:text-rose-700 flex items-center gap-1 p-1 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-mono text-slate-500 mb-1 block font-semibold">Standard Input (stdin)</label>
                        <input
                          {...register(`hiddenTestCases.${index}.input`)}
                          placeholder="Raw stdin input string"
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-amber-600"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-mono text-slate-500 mb-1 block font-semibold">Expected Output (stdout)</label>
                        <input
                          {...register(`hiddenTestCases.${index}.output`)}
                          placeholder="Raw stdout expected string"
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-amber-600"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Code Templates & Reference Solutions */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2.5">
                <FileCode2 className="w-5 h-5 text-indigo-600" />
                <h2 className="text-lg font-bold text-slate-900">Starter Code & Reference Solutions</h2>
              </div>

              {/* Language Selector Tabs */}
              <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
                {languages.map((lang, idx) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setActiveLangTab(idx)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
                      activeLangTab === idx
                        ? 'bg-white text-slate-900 font-bold shadow-xs'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Language Editor Panel */}
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Starter Template ({languages[activeLangTab]})
                  </label>
                  <span className="text-[11px] font-mono text-slate-500">Boilerplate code provided in the Monaco editor</span>
                </div>
                <div className="rounded-xl bg-slate-900 border border-slate-800 p-3 font-mono">
                  <textarea
                    {...register(`startCode.${activeLangTab}.initialCode`)}
                    placeholder={`Enter initial boilerplate template for ${languages[activeLangTab]}...`}
                    rows={6}
                    className="w-full bg-transparent text-slate-100 font-mono text-xs focus:outline-none resize-y leading-relaxed"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <span>Complete Reference Solution ({languages[activeLangTab]})</span>
                    <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-semibold">
                      Validated by Judge0
                    </span>
                  </label>
                  <span className="text-[11px] font-mono text-slate-500">Must read from stdin & write to stdout</span>
                </div>
                <div className="rounded-xl bg-slate-900 border border-slate-800 p-3 font-mono">
                  <textarea
                    {...register(`referenceSolution.${activeLangTab}.completeCode`)}
                    placeholder={`Enter working runnable solution for ${languages[activeLangTab]} that reads stdin and writes stdout...`}
                    rows={8}
                    className="w-full bg-transparent text-emerald-400 font-mono text-xs focus:outline-none resize-y leading-relaxed"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Action Bar */}
          <div className="flex items-center justify-end gap-3 pt-4 pb-12 border-t border-slate-200">
            <button
              type="button"
              onClick={() => navigate('/adminpanel')}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-medium text-slate-700 hover:text-slate-900 transition-all cursor-pointer shadow-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Validating & Creating...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Publish Problem to Platform</span>
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default AdminPanel;
