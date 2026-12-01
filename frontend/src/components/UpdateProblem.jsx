import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useParams } from 'react-router';
import { useDispatch } from 'react-redux';
import { invalidateProblemCache } from '../problemSlice';
import axiosClient from '../utils/axiosClient';
import { 
  ArrowLeft, 
  Layers, 
  Code2, 
  FileCode2, 
  Plus, 
  Trash2, 
  Check, 
  AlertCircle,
  Eye, 
  EyeOff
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

function UpdateProblem() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { problemId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeLangTab, setActiveLangTab] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(problemSchema),
    defaultValues: {
      title: '',
      description: '',
      difficulty: 'easy',
      tags: 'array',
      visibleTestCases: [{ input: '', output: '', explanation: '' }],
      hiddenTestCases: [{ input: '', output: '' }],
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

  const normalizeLang = (lang) => {
    switch (lang?.toLowerCase()) {
      case 'cpp':
        return 'C++';
      case 'java':
        return 'Java';
      case 'javascript':
        return 'JavaScript';
      default:
        return lang;
    }
  };

  useEffect(() => {
    const fetchProblem = async () => {
      try {
        setLoading(true);
        const { data } = await axiosClient.get(`/problem/problemById/${problemId}`);

        reset({
          title: data.title || '',
          description: data.description || '',
          difficulty: data.difficulty || 'easy',
          tags: data.tags || 'array',

          visibleTestCases: data.visibleTestCases?.map(tc => ({
            input: tc.input || '',
            output: tc.output || '',
            explanation: tc.explanation || '',
          })) || [{ input: '', output: '', explanation: '' }],

          hiddenTestCases: data.hiddenTestCases?.map(tc => ({
            input: tc.input || '',
            output: tc.output || '',
          })) || [{ input: '', output: '' }],

          startCode: data.startCode?.map(sc => ({
            language: normalizeLang(sc.language),
            initialCode: sc.initialCode || '',
          })) || [
            { language: 'C++', initialCode: '' },
            { language: 'Java', initialCode: '' },
            { language: 'JavaScript', initialCode: '' }
          ],

          referenceSolution: data.referenceSolution?.map(rs => ({
            language: normalizeLang(rs.language),
            completeCode: rs.completeCode || '',
          })) || [
            { language: 'C++', completeCode: '' },
            { language: 'Java', completeCode: '' },
            { language: 'JavaScript', completeCode: '' }
          ],
        });
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to fetch problem data');
      } finally {
        setLoading(false);
      }
    };

    if (problemId) {
      fetchProblem();
    }
  }, [problemId, reset]);

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      await axiosClient.put(`/problem/update/${problemId}`, data);
      dispatch(invalidateProblemCache());
      alert('Problem updated successfully!');
      navigate('/adminpanel');
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || err.message;
      alert(`Error updating problem:\n${msg}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const languages = ['C++', 'Java', 'JavaScript'];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center font-sans">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-amber-600 border-t-transparent mb-3"></div>
          <p className="text-slate-500 font-mono text-xs">Loading problem details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 relative overflow-x-hidden selection:bg-amber-500/20 selection:text-amber-900 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/85 border-b border-slate-200 shadow-xs">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => navigate('/admin/update')}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 hover:text-slate-900 transition-colors bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg border border-slate-200 cursor-pointer shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Problem List</span>
          </button>

          <span className="text-xs font-mono text-slate-500 font-medium">Editing Problem #{problemId?.slice(-6)}</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10 relative z-10">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Modify Challenge Details
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-mono">
            Update statement, constraints, visible/hidden test cases, and starter templates.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-mono mb-6 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Info */}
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
                  placeholder="Problem title..."
                  className={`w-full bg-slate-50 border ${errors.title ? 'border-rose-400' : 'border-slate-300'} rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-amber-600 focus:ring-2 focus:ring-amber-500/15 transition-all`}
                />
                {errors.title && (
                  <p className="text-rose-400 text-xs mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    <span>{errors.title.message}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                  Description & Constraints
                </label>
                <textarea
                  {...register('description')}
                  rows={6}
                  className={`w-full bg-slate-50 border ${errors.description ? 'border-rose-400' : 'border-slate-300'} rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-amber-600 focus:ring-2 focus:ring-amber-500/15 transition-all font-mono text-xs`}
                />
                {errors.description && (
                  <p className="text-rose-500 text-xs mt-1.5 flex items-center gap-1">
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
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-amber-600 focus:ring-2 focus:ring-amber-500/15 transition-all"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                    Category Tag
                  </label>
                  <select
                    {...register('tags')}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-amber-600 focus:ring-2 focus:ring-amber-500/15 transition-all"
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

          {/* Test Cases */}
          <section className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-8">
            <div className="flex items-center gap-2.5 mb-6">
              <Code2 className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-bold text-slate-900">Test Cases</h2>
            </div>

            {/* Visible Test Cases */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-900">Visible Test Cases</h3>
                </div>
                <button
                  type="button"
                  onClick={() => appendVisible({ input: '', output: '', explanation: '' })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Case</span>
                </button>
              </div>

              <div className="space-y-4">
                {visibleFields.map((field, index) => (
                  <div key={field.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-mono font-bold text-emerald-700"># Case {index + 1}</span>
                      {visibleFields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVisible(index)}
                          className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                      <div>
                        <label className="text-[11px] font-mono text-slate-500 mb-1 block">Input</label>
                        <input
                          {...register(`visibleTestCases.${index}.input`)}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-mono text-slate-500 mb-1 block">Output</label>
                        <input
                          {...register(`visibleTestCases.${index}.output`)}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-mono text-slate-500 mb-1 block">Explanation</label>
                      <input
                        {...register(`visibleTestCases.${index}.explanation`)}
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-600"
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
                </div>
                <button
                  type="button"
                  onClick={() => appendHidden({ input: '', output: '' })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 text-xs font-semibold transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Case</span>
                </button>
              </div>

              <div className="space-y-4">
                {hiddenFields.map((field, index) => (
                  <div key={field.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-mono font-bold text-amber-700"># Hidden Case {index + 1}</span>
                      {hiddenFields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeHidden(index)}
                          className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-mono text-slate-500 mb-1 block">Input</label>
                        <input
                          {...register(`hiddenTestCases.${index}.input`)}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-amber-600"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-mono text-slate-500 mb-1 block">Output</label>
                        <input
                          {...register(`hiddenTestCases.${index}.output`)}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-amber-600"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Code Templates */}
          <section className="rounded-2xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2.5">
                <FileCode2 className="w-5 h-5 text-indigo-600" />
                <h2 className="text-lg font-bold text-slate-900">Starter Code & Solutions</h2>
              </div>

              {/* Language Selector Tabs */}
              <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
                {languages.map((lang, idx) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setActiveLangTab(idx)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                      activeLangTab === idx
                        ? 'bg-white text-slate-900 font-bold shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                  Initial Code Template ({languages[activeLangTab]})
                </label>
                <div className="rounded-xl bg-slate-900 border border-slate-800 p-3 font-mono shadow-inner">
                  <textarea
                    {...register(`startCode.${activeLangTab}.initialCode`)}
                    rows={6}
                    className="w-full bg-transparent text-slate-200 font-mono text-xs focus:outline-none resize-y"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                  Complete Reference Solution ({languages[activeLangTab]})
                </label>
                <div className="rounded-xl bg-slate-900 border border-slate-800 p-3 font-mono shadow-inner">
                  <textarea
                    {...register(`referenceSolution.${activeLangTab}.completeCode`)}
                    rows={8}
                    className="w-full bg-transparent text-emerald-300 font-mono text-xs focus:outline-none resize-y"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Action Bar */}
          <div className="flex items-center justify-end gap-3 pt-4 pb-12 border-t border-slate-200">
            <button
              type="button"
              onClick={() => navigate('/admin/update')}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-semibold text-slate-700 transition-all cursor-pointer shadow-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md shadow-amber-600/20 transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving Updates...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Apply Problem Updates</span>
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default UpdateProblem;
