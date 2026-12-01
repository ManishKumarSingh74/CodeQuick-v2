import { useState, useEffect } from "react";
import axiosClient from "../utils/axiosClient";
import { Sparkles, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

/**
 * On-demand AI error explainer rendered alongside Judge0 compiler/runtime/test failures.
 * Calls /ai/explain-error only when the user clicks "Explain Error" to conserve API calls.
 */
const ErrorExplainerBox = ({
  code,
  language,
  errorText,
  statusDescription,
  problemTitle,
  onHighlightLine,
  compact = false
}) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [apiError, setApiError] = useState(null);

  useEffect(() => {
    setResult(null);
    setApiError(null);
  }, [errorText, statusDescription, code]);

  const handleExplain = async (e) => {
    e?.stopPropagation?.();
    if (loading || !code) return;

    setLoading(true);
    setApiError(null);

    try {
      const response = await axiosClient.post("/ai/explain-error", {
        code,
        language,
        error: errorText,
        statusDescription,
        problemTitle
      });

      setResult(response.data);
      if (response.data?.lineNumber && typeof onHighlightLine === "function") {
        onHighlightLine(response.data.lineNumber);
      }
    } catch (err) {
      console.error("Explain Error request failed:", err);
      setApiError(
        err.response?.data?.message || "Could not analyze this error right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={compact ? "mt-2" : "mt-2.5"}>
      {!result && (
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleExplain}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 disabled:opacity-60 text-white text-[11px] font-sans font-semibold transition-colors cursor-pointer shadow-xs"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Analyzing Error...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Explain Error</span>
              </>
            )}
          </button>

          {apiError && (
            <span className="text-[11px] font-sans text-rose-700 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{apiError}</span>
            </span>
          )}
        </div>
      )}

      {result && (
        <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-3.5 text-slate-800 font-sans space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-bold text-orange-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-orange-600" />
              <span>AI Error Explanation</span>
            </span>
            <div className="flex items-center gap-2">
              {result.lineLabel && (
                <button
                  type="button"
                  onClick={() => result.lineNumber && onHighlightLine?.(result.lineNumber)}
                  className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-200 hover:bg-rose-200/70 transition-colors cursor-pointer"
                  title={result.lineNumber ? `Highlight line ${result.lineNumber} in editor` : undefined}
                >
                  {result.lineLabel}
                </button>
              )}
              <span className="text-[11px] font-mono text-emerald-700 flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-3 h-3" />
                Analyzed
              </span>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-800">
            {result.explanation}
          </p>

          {result.hint && (
            <div className="pt-2 border-t border-orange-200/80 text-xs text-slate-700 leading-relaxed">
              <strong className="text-slate-900">Hint:</strong> {result.hint}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ErrorExplainerBox;
