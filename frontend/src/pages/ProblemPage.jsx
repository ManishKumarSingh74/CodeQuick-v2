import { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useParams, useNavigate } from 'react-router';
import { NavLink } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addSolvedProblem } from '../problemSlice';
import axiosClient from "../utils/axiosClient";
import SubmissionHistory from '../components/SubmissionHistory';
import ChatAi from '../components/ChatAi';
import CodeQuickLogo from '../components/CodeQuickLogo';
import ErrorExplainerBox from '../components/ErrorExplainerBox';
import MarkdownDescription from '../components/MarkdownDescription';
import { 
  Play, Send, ArrowLeft, CheckCircle2, XCircle, 
  Terminal, History, FileText, Code2, 
  HelpCircle, ChevronDown, ChevronUp, Copy, Check,
  AlertTriangle, RefreshCw, Cpu
} from 'lucide-react';

const TestCaseRow = ({ tc, index, passed, code, language, problemTitle, onHighlightLine }) => {
  const [expanded, setExpanded] = useState(!passed);

  const statusDesc = tc.status?.description || (passed ? 'Passed' : 'Failed');
  const errorText = tc.compile_output || tc.stderr || (tc.status_id && tc.status_id !== 3 && tc.status_id !== 4 ? tc.status?.description : null);
  const explainerError = errorText || `Expected output:\n${tc.expected_output ?? '(empty)'}\n\nActual output:\n${tc.stdout ?? '(no output)'}`;

  return (
    <div className={`rounded-xl border overflow-hidden font-mono text-xs transition-colors ${
      passed ? 'border-slate-200 bg-slate-50' : 'border-rose-200 bg-rose-50/50'
    }`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-100/60 transition-colors text-left"
      >
        <div className="flex items-center gap-2.5">
          {passed ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span className="font-semibold text-slate-800">Case {index + 1}</span>
          <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
            passed 
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
              : 'bg-rose-50 text-rose-700 border border-rose-200'
          }`}>
            {statusDesc}
          </span>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-2.5 border-t border-slate-200 pt-3 bg-white">
          <div className="flex flex-col sm:flex-row gap-1 sm:gap-2">
            <span className="text-slate-500 min-w-[75px] font-semibold">stdin:</span>
            <span className="text-slate-800 bg-slate-50 px-2 py-1 rounded border border-slate-200 whitespace-pre-wrap flex-1">
              {tc.stdin !== undefined && tc.stdin !== null && tc.stdin !== '' ? tc.stdin : '(empty)'}
            </span>
          </div>
          <div className="flex flex-col sm:flex-row gap-1 sm:gap-2">
            <span className="text-slate-500 min-w-[75px] font-semibold">expected:</span>
            <span className="text-slate-800 bg-slate-50 px-2 py-1 rounded border border-slate-200 whitespace-pre-wrap flex-1">
              {tc.expected_output !== undefined && tc.expected_output !== null && tc.expected_output !== '' ? tc.expected_output : '(empty)'}
            </span>
          </div>
          <div className="flex flex-col sm:flex-row gap-1 sm:gap-2">
            <span className="text-slate-500 min-w-[75px] font-semibold">stdout:</span>
            <span className={`px-2 py-1 rounded border whitespace-pre-wrap flex-1 ${
              passed 
                ? 'bg-slate-50 text-slate-800 border-slate-200' 
                : 'bg-rose-50 text-rose-800 border-rose-200 font-bold'
            }`}>
              {tc.stdout !== null && tc.stdout !== undefined && tc.stdout !== '' ? tc.stdout : '(no output)'}
            </span>
          </div>

          {errorText && (
            <div className="mt-2 bg-rose-50 text-rose-800 p-3 rounded-lg overflow-x-auto whitespace-pre-wrap text-xs border border-rose-200">
              <div className="font-bold text-rose-700 mb-1 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Compiler / Runtime Error Details:</span>
              </div>
              <pre>{errorText}</pre>
            </div>
          )}

          {!passed && (
            <ErrorExplainerBox
              code={code}
              language={language}
              errorText={explainerError}
              statusDescription={statusDesc}
              problemTitle={problemTitle}
              onHighlightLine={onHighlightLine}
              compact
            />
          )}
        </div>
      )}
    </div>
  );
};

const ProblemPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [problem, setProblem] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [activeLeftTab, setActiveLeftTab] = useState('description');
  const [activeRightTab, setActiveRightTab] = useState('code');
  const [copiedInputIndex, setCopiedInputIndex] = useState(null);
  const [highlightedLine, setHighlightedLine] = useState(null);
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const decorationsRef = useRef([]);
  const { problemId } = useParams();

  useEffect(() => {
    const fetchProblem = async () => {
      setLoading(true);
      try {
        const response = await axiosClient.get(`/problem/problemById/${problemId}`);
        setProblem(response.data);
      } catch (error) {
        console.error('Error fetching problem:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProblem();
  }, [problemId]);

  useEffect(() => {
    const langMap = {
      cpp: "C++",
      java: "Java",
      javascript: "JavaScript"
    };
    if (problem) {
      const expectedLang = langMap[selectedLanguage];
      const initialCode = problem.startCode?.find(sc => sc?.language === expectedLang)?.initialCode || '';
      setCode(initialCode);
    }
  }, [selectedLanguage, problem]);

  const handleEditorChange = (value) => {
    setCode(value || '');
    if (highlightedLine !== null) {
      setHighlightedLine(null);
    }
  };

  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;

    if (highlightedLine && Number.isInteger(highlightedLine) && highlightedLine > 0) {
      decorationsRef.current = editor.deltaDecorations(decorationsRef.current, [
        {
          range: new monaco.Range(highlightedLine, 1, highlightedLine, 1),
          options: {
            isWholeLine: true,
            className: 'cq-error-line-highlight',
            linesDecorationsClassName: 'cq-error-line-gutter'
          }
        }
      ]);
      editor.revealLineInCenter(highlightedLine);
    } else {
      decorationsRef.current = editor.deltaDecorations(decorationsRef.current, []);
    }
  }, [highlightedLine]);

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // Define Clean Modern Light Theme for Monaco
    monaco.editor.defineTheme("codequick-light", {
      base: "vs",
      inherit: true,
      rules: [
        { token: "comment", foreground: "94A3B8", fontStyle: "italic" },
        { token: "keyword", foreground: "7C3AED", fontStyle: "bold" },
        { token: "number", foreground: "D97706" },
        { token: "string", foreground: "059669" },
        { token: "function", foreground: "2563EB" },
        { token: "type", foreground: "0891B2" }
      ],
      colors: {
        "editor.background": "#FFFFFF",
        "editor.foreground": "#0F172A",
        "editorCursor.foreground": "#EA580C",
        "editorLineNumber.foreground": "#94A3B8",
        "editorLineNumber.activeForeground": "#0C1322",
        "editor.selectionBackground": "#E2E8F0",
        "editor.lineHighlightBackground": "#F8FAFC",
        "editorIndentGuide.background": "#E2E8F0",
        "editorIndentGuide.activeBackground": "#CBD5E1"
      }
    });

    monaco.editor.setTheme("codequick-light");
  };

  const handleRun = async () => {
    setLoading(true);
    setRunResult(null);
    setHighlightedLine(null);

    try {
      const response = await axiosClient.post(`/submission/run/${problemId}`, {
        code,
        language: selectedLanguage
      });

      setRunResult(response.data);
      setActiveRightTab('testcase');
    } catch (error) {
      console.error('Error running code:', error);
      const errMsg = error.response?.data?.errorMessage || error.response?.data?.message || error.response?.data || error.message || 'Internal server error';
      setRunResult({
        success: false,
        errorMessage: typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg),
        testCases: []
      });
      setActiveRightTab('testcase');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitCode = async () => {
    setLoading(true);
    setSubmitResult(null);
    setHighlightedLine(null);

    try {
      const response = await axiosClient.post(`/submission/submit/${problemId}`, {
        code: code,
        language: selectedLanguage
      });
      setSubmitResult(response.data);
      if (response.data.status === 'Accepted' || response.data.status === 'success') {
        dispatch(addSolvedProblem(problemId));
      }
      setActiveRightTab('result');
    } catch (error) {
      console.error('Error submitting code:', error);
      const errMsg = error.response?.data?.errorMessage || error.response?.data?.message || error.response?.data || error.message || 'Submission failed';
      setSubmitResult({
        status: 'error',
        errorMessage: typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg),
        testCasesPassed: 0,
        testCasesTotal: 0
      });
      setActiveRightTab('result');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedInputIndex(index);
    setTimeout(() => setCopiedInputIndex(null), 2000);
  };

  const getLanguageForMonaco = (lang) => {
    switch (lang) {
      case 'javascript': return 'javascript';
      case 'java': return 'java';
      case 'cpp': return 'cpp';
      default: return 'javascript';
    }
  };

  const getDifficultyBadge = (difficulty) => {
    const diff = difficulty?.toLowerCase();
    switch (diff) {
      case 'easy':
        return 'text-emerald-800 bg-emerald-50 border-emerald-200';
      case 'medium':
        return 'text-amber-800 bg-amber-50 border-amber-200';
      case 'hard':
        return 'text-rose-800 bg-rose-50 border-rose-200';
      default:
        return 'text-slate-600 bg-slate-100 border-slate-200';
    }
  };

  if (loading && !problem) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-slate-50 text-slate-900">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-2 border-emerald-600 border-t-transparent mb-3"></div>
          <p className="text-slate-500 font-mono text-xs">Loading problem workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-slate-100 text-slate-900 overflow-hidden font-sans select-none">
      {/* Top Workspace Header */}
      <header className="h-14 border-b border-slate-200 bg-white px-4 flex items-center justify-between shrink-0 z-20">
        {/* Left: Back & Problem Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => navigate('/homepage')}
            className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer shadow-xs"
            title="Back to Catalog"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <span className="h-4 w-px bg-slate-200 hidden sm:block" />

          <div className="flex items-center gap-2.5 truncate">
            <h1 className="text-sm sm:text-base font-bold text-[#0C1322] truncate">
              {problem?.title || 'Loading Challenge...'}
            </h1>
            {problem && (
              <>
                <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border uppercase shrink-0 ${getDifficultyBadge(problem.difficulty)}`}>
                  {problem.difficulty}
                </span>
                {problem.tags && (
                  <span className="hidden sm:inline-block text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 shrink-0">
                    {problem.tags}
                  </span>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right: Run & Submit Controls */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={handleRun}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-xs font-mono font-semibold text-[#0C1322] transition-all disabled:opacity-50 cursor-pointer shadow-xs"
          >
            <Play className="w-3.5 h-3.5 text-[#0C1322] fill-[#0C1322]" />
            <span>Run</span>
          </button>

          <button
            onClick={handleSubmitCode}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#EA580C] hover:bg-orange-500 text-white text-xs font-mono font-bold transition-all disabled:opacity-50 cursor-pointer shadow-xs"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit</span>
          </button>
        </div>
      </header>

      {/* Main Dual-Pane Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Pane (Description, Tutor, Submissions, Editorial) */}
        <div className="w-full lg:w-[46%] flex flex-col border-r border-slate-200 bg-white">
          {/* Left Tabs Bar (Segmented Pill Track) */}
          <div className="px-3 py-2 bg-slate-50/70 border-b border-slate-200 shrink-0 overflow-x-auto">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/60 border border-slate-200/80 text-xs font-medium">
              <button
                onClick={() => setActiveLeftTab('description')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  activeLeftTab === 'description'
                    ? 'bg-white text-[#0C1322] font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-[#0C1322]'
                }`}
              >
                <FileText className={`w-3.5 h-3.5 ${activeLeftTab === 'description' ? 'text-[#EA580C]' : 'text-slate-400'}`} />
                <span>Description</span>
              </button>

              <button
                onClick={() => setActiveLeftTab('chats')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  activeLeftTab === 'chats'
                    ? 'bg-white text-[#0C1322] font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-[#0C1322]'
                }`}
              >
                <HelpCircle className={`w-3.5 h-3.5 ${activeLeftTab === 'chats' ? 'text-[#EA580C]' : 'text-slate-400'}`} />
                <span>Doubt Tutor</span>
              </button>

              <button
                onClick={() => setActiveLeftTab('submissions')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  activeLeftTab === 'submissions'
                    ? 'bg-white text-[#0C1322] font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-[#0C1322]'
                }`}
              >
                <History className={`w-3.5 h-3.5 ${activeLeftTab === 'submissions' ? 'text-[#EA580C]' : 'text-slate-400'}`} />
                <span>Submissions</span>
              </button>

              <button
                onClick={() => setActiveLeftTab('solutions')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  activeLeftTab === 'solutions'
                    ? 'bg-white text-[#0C1322] font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-[#0C1322]'
                }`}
              >
                <Code2 className={`w-3.5 h-3.5 ${activeLeftTab === 'solutions' ? 'text-[#EA580C]' : 'text-slate-400'}`} />
                <span>Solutions</span>
              </button>
            </div>
          </div>

          {/* Left Content Area */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 text-slate-800 bg-white">
            {problem && (
              <>
                {/* Description View */}
                {activeLeftTab === 'description' && (
                  <div className="space-y-6">
                    {/* Problem Description Text (Clean single-layer reading surface) */}
                    <div>
                      <MarkdownDescription content={problem.description} />
                    </div>

                    {/* Sample Test Cases (Examples) */}
                    <div className="space-y-4">
                      <h3 className="text-xs font-mono uppercase tracking-wider text-slate-500 font-bold flex items-center gap-2">
                        <span>Standard Examples</span>
                        <span className="text-slate-300">•</span>
                        <span className="text-emerald-700 font-semibold">{problem.visibleTestCases?.length || 0} Cases</span>
                      </h3>

                      {problem.visibleTestCases?.map((ex, i) => (
                        <div key={i} className="rounded-xl bg-slate-50 border border-slate-200 p-4 font-mono text-xs space-y-2">
                          <div className="flex items-center justify-between text-slate-600 text-[11px] mb-1">
                            <span className="font-bold text-slate-900">Example {i + 1}</span>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(ex.input, i)}
                              className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                            >
                              {copiedInputIndex === i ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              <span>{copiedInputIndex === i ? 'Copied' : 'Copy In'}</span>
                            </button>
                          </div>

                          <div className="space-y-1.5">
                            <div>
                              <span className="text-slate-500 text-[10px] block uppercase font-semibold">Input:</span>
                              <div className="bg-white px-3 py-1.5 rounded border border-slate-200 text-slate-900 whitespace-pre-wrap">
                                {ex.input}
                              </div>
                            </div>
                            <div>
                              <span className="text-slate-500 text-[10px] block uppercase font-semibold">Output:</span>
                              <div className="bg-white px-3 py-1.5 rounded border border-slate-200 text-emerald-700 font-semibold whitespace-pre-wrap">
                                {ex.output}
                              </div>
                            </div>
                          </div>

                          {ex.explanation && (
                            <p className="pt-1.5 text-slate-600 text-xs font-sans leading-relaxed border-t border-slate-200">
                              <strong className="text-slate-800 font-mono">Explanation:</strong> {ex.explanation}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* AI Tutor Chat View */}
                {activeLeftTab === 'chats' && (
                  <div>
                    <ChatAi problem={problem} />
                  </div>
                )}

                {/* Submissions History View */}
                {activeLeftTab === 'submissions' && (
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                      <History className="w-4 h-4 text-emerald-600" />
                      <span>Past Submissions</span>
                    </h3>
                    <SubmissionHistory problemId={problemId} />
                  </div>
                )}

                {/* Solutions View */}
                {activeLeftTab === 'solutions' && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                      <Code2 className="w-4 h-4 text-indigo-600" />
                      <span>Official Reference Solutions</span>
                    </h3>

                    {problem.referenceSolution?.map((sol, index) => (
                      <div key={index} className="rounded-xl bg-slate-900 border border-slate-800 overflow-hidden font-mono text-xs">
                        <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-slate-200">
                          <span className="font-bold text-white">{sol.language} Solution</span>
                          <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-semibold">
                            Optimal
                          </span>
                        </div>
                        <div className="p-4 overflow-x-auto">
                          <pre className="text-slate-200 leading-relaxed">
                            <code>{sol.completeCode}</code>
                          </pre>
                        </div>
                      </div>
                    )) || (
                      <p className="text-slate-500 text-xs font-mono">Solutions will unlock upon problem completion.</p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right Pane (Monaco Editor & Bottom Drawer) */}
        <div className="w-full lg:w-[54%] flex flex-col bg-white">
          {/* Editor Language & Action Bar */}
          <div className="flex items-center justify-between px-4 py-2 bg-slate-50 border-b border-slate-200 shrink-0">
            {/* Language Tabs */}
            <div className="inline-flex p-1 rounded-xl bg-slate-200/60 border border-slate-200/80 text-xs font-mono">
              {[
                { id: 'javascript', label: 'JavaScript' },
                { id: 'java', label: 'Java' },
                { id: 'cpp', label: 'C++' }
              ].map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => setSelectedLanguage(lang.id)}
                  className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    selectedLanguage === lang.id
                      ? 'bg-white text-[#0C1322] font-bold shadow-xs'
                      : 'text-slate-600 hover:text-[#0C1322]'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
                Theme: Clean Light
              </span>
            </div>
          </div>

          {/* Monaco Editor Canvas */}
          <div className="flex-1 min-h-[350px] relative bg-white">
            <Editor
              height="100%"
              language={getLanguageForMonaco(selectedLanguage)}
              value={code}
              theme="codequick-light"
              onChange={handleEditorChange}
              onMount={handleEditorDidMount}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                fontFamily: "JetBrains Mono, Fira Code, Menlo, Monaco, monospace",
                lineNumbers: "on",
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 12, bottom: 12 },
                tabSize: 4
              }}
            />
          </div>

          {/* Bottom Execution & Diagnostics Drawer */}
          <div className="h-[280px] border-t border-slate-200 bg-white flex flex-col shrink-0">
            {/* Drawer Tabs (Segmented Pill Track) */}
            <div className="px-3 py-2 border-b border-slate-200 bg-slate-50/70 shrink-0">
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/60 border border-slate-200/80">
                <button
                  onClick={() => setActiveRightTab('testcase')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
                    activeRightTab === 'testcase'
                      ? 'bg-white text-[#0C1322] font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-[#0C1322]'
                  }`}
                >
                  <Terminal className={`w-3.5 h-3.5 ${activeRightTab === 'testcase' ? 'text-[#EA580C]' : 'text-slate-400'}`} />
                  <span>Test Results</span>
                  {runResult && (
                    runResult.success 
                      ? <Check className="w-3 h-3 text-emerald-600" /> 
                      : <AlertTriangle className="w-3 h-3 text-rose-600" />
                  )}
                </button>

                <button
                  onClick={() => setActiveRightTab('result')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono font-medium transition-all cursor-pointer ${
                    activeRightTab === 'result'
                      ? 'bg-white text-[#0C1322] font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-[#0C1322]'
                  }`}
                >
                  <Send className={`w-3.5 h-3.5 ${activeRightTab === 'result' ? 'text-[#EA580C]' : 'text-slate-400'}`} />
                  <span>Submission Evaluation</span>
                  {submitResult && (
                    submitResult.status === 'accepted'
                      ? <Check className="w-3 h-3 text-emerald-600" />
                      : <AlertTriangle className="w-3 h-3 text-rose-600" />
                  )}
                </button>
              </div>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-4 font-mono text-xs bg-white text-slate-800">
              {/* Test Results View */}
              {activeRightTab === 'testcase' && (
                <div>
                  {runResult ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {runResult.success ? (
                            <span className="text-emerald-700 font-bold text-sm flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              All Sample Cases Passed
                            </span>
                          ) : (
                            <span className="text-rose-700 font-bold text-sm flex items-center gap-1.5">
                              <XCircle className="w-4 h-4 text-rose-600" />
                              Test Execution Failed
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 text-slate-500 text-[11px]">
                          <span>Runtime: <strong className="text-slate-900">{runResult.runtime || 0}s</strong></span>
                          <span>Memory: <strong className="text-slate-900">{runResult.memory || 0} KB</strong></span>
                        </div>
                      </div>

                      {/* Error Diagnostics Box */}
                      {runResult.errorMessage && (
                        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 space-y-1">
                          <span className="text-rose-700 font-bold flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                            Compiler / Stderr Diagnostics:
                          </span>
                          <pre className="whitespace-pre-wrap text-[11px] overflow-x-auto leading-relaxed">
                            {runResult.errorMessage}
                          </pre>
                          <ErrorExplainerBox
                            code={code}
                            language={selectedLanguage}
                            errorText={runResult.errorMessage}
                            statusDescription="Compilation / Runtime Error"
                            problemTitle={problem?.title}
                            onHighlightLine={setHighlightedLine}
                          />
                        </div>
                      )}

                      {/* Test Case Accordions */}
                      <div className="space-y-2 pt-1">
                        {runResult.testCases?.map((tc, idx) => (
                          <TestCaseRow
                            key={idx}
                            tc={tc}
                            index={idx}
                            passed={tc.status_id === 3}
                            code={code}
                            language={selectedLanguage}
                            problemTitle={problem?.title}
                            onHighlightLine={setHighlightedLine}
                          />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center py-6 text-slate-400">
                      <Terminal className="w-6 h-6 mb-2 text-slate-300" />
                      <p>Click <strong className="text-slate-700">"Run"</strong> to test your solution against visible test cases.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Submission Evaluation View */}
              {activeRightTab === 'result' && (
                <div>
                  {submitResult ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {submitResult.status === 'accepted' ? (
                            <span className="text-emerald-700 font-bold text-base flex items-center gap-2">
                              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                              Accepted
                            </span>
                          ) : (
                            <span className="text-rose-700 font-bold text-base flex items-center gap-2">
                              <XCircle className="w-5 h-5 text-rose-600" />
                              {submitResult.status === 'wrong' ? 'Wrong Answer' : (submitResult.status || 'Failed')}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 text-xs text-slate-500">
                          <span>Passed: <strong className="text-emerald-700 font-bold">{submitResult.testCasesPassed ?? 0}/{submitResult.testCasesTotal ?? 0}</strong></span>
                          <span>Runtime: <strong className="text-slate-900">{submitResult.runtime || 0}s</strong></span>
                        </div>
                      </div>

                      {/* Error Diagnostics Box */}
                      {(submitResult.errorMessage || submitResult.error) && (
                        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 space-y-1">
                          <span className="text-rose-700 font-bold flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                            Diagnostics:
                          </span>
                          <pre className="whitespace-pre-wrap text-[11px] overflow-x-auto leading-relaxed">
                            {submitResult.errorMessage || submitResult.error}
                          </pre>
                        </div>
                      )}

                      {submitResult.status !== 'accepted' && submitResult.status !== 'Accepted' && submitResult.status !== 'success' && (
                        <ErrorExplainerBox
                          code={code}
                          language={selectedLanguage}
                          errorText={
                            submitResult.errorMessage ||
                            submitResult.error ||
                            `Submission status: ${submitResult.status || 'Failed'} (${submitResult.testCasesPassed ?? 0}/${submitResult.testCasesTotal ?? 0} test cases passed)`
                          }
                          statusDescription={submitResult.status === 'wrong' ? 'Wrong Answer' : (submitResult.status || 'Submission Failed')}
                          problemTitle={problem?.title}
                          onHighlightLine={setHighlightedLine}
                        />
                      )}
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center py-6 text-slate-400">
                      <Send className="w-6 h-6 mb-2 text-slate-300" />
                      <p>Click <strong className="text-slate-700">"Submit"</strong> to run your solution against hidden test cases.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemPage;
