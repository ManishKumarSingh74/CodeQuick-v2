import React from "react";

/**
 * Renders inline markdown tokens (`code`, **bold**, *italic*) as safe React nodes.
 */
const renderInline = (text) => {
  const tokens = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith("`") && token.endsWith("`")) {
      tokens.push(
        <code
          key={key++}
          className="font-mono text-[0.86em] px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[#0C1322] font-medium"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      tokens.push(
        <strong key={key++} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      tokens.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
};

/**
 * Formats problem descriptions (headings, bullet/numbered lists, fenced code, inline code)
 * without displaying raw Markdown symbols like `###` or backticks.
 */
const MarkdownDescription = ({ content }) => {
  if (!content) return null;

  const lines = content.split(/\r?\n/);
  const elements = [];
  let listItems = [];
  let listType = null; // "ul" | "ol"
  let isConstraintsSection = false;
  let codeBlockLines = null;
  let blockKey = 0;

  const flushList = () => {
    if (listItems.length === 0) return;
    if (listType === "ol") {
      elements.push(
        <ol key={`ol-${blockKey++}`} className="space-y-1.5 list-decimal pl-5 text-slate-800">
          {listItems.map((item, idx) => (
            <li key={idx} className="text-sm leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ol>
      );
    } else if (isConstraintsSection) {
      elements.push(
        <ul key={`ul-${blockKey++}`} className="space-y-1.5 pl-1">
          {listItems.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-2 shrink-0" />
              <span className="leading-relaxed">{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
    } else {
      elements.push(
        <ul key={`ul-${blockKey++}`} className="space-y-1.5 list-disc pl-5 text-slate-800">
          {listItems.map((item, idx) => (
            <li key={idx} className="text-sm leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
    }
    listItems = [];
    listType = null;
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (line.startsWith("```")) {
      flushList();
      if (codeBlockLines === null) {
        codeBlockLines = [];
      } else {
        elements.push(
          <pre
            key={`pre-${blockKey++}`}
            className="rounded-lg bg-white border border-slate-200 p-3 font-mono text-xs text-slate-800 overflow-x-auto leading-relaxed"
          >
            {codeBlockLines.join("\n")}
          </pre>
        );
        codeBlockLines = null;
      }
      continue;
    }

    if (codeBlockLines !== null) {
      codeBlockLines.push(rawLine);
      continue;
    }

    if (!line) {
      flushList();
      continue;
    }

    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      flushList();
      const title = headingMatch[2];
      isConstraintsSection = title.toLowerCase().includes("constraint");
      elements.push(
        <div key={`h-${blockKey++}`} className="pt-2">
          <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-[#0C1322] pb-1.5 border-b border-slate-200">
            {title}
          </h3>
        </div>
      );
      continue;
    }

    const ulMatch = line.match(/^[-*]\s+(.*)$/);
    if (ulMatch) {
      if (listType && listType !== "ul") flushList();
      listType = "ul";
      listItems.push(ulMatch[1]);
      continue;
    }

    const olMatch = line.match(/^\d+\.\s+(.*)$/);
    if (olMatch) {
      if (listType && listType !== "ol") flushList();
      listType = "ol";
      listItems.push(olMatch[1]);
      continue;
    }

    flushList();
    elements.push(
      <p key={`p-${blockKey++}`} className="text-sm leading-relaxed text-slate-800">
        {renderInline(line)}
      </p>
    );
  }

  flushList();

  if (codeBlockLines !== null && codeBlockLines.length > 0) {
    elements.push(
      <pre
        key={`pre-${blockKey++}`}
        className="rounded-lg bg-white border border-slate-200 p-3 font-mono text-xs text-slate-800 overflow-x-auto leading-relaxed"
      >
        {codeBlockLines.join("\n")}
      </pre>
    );
  }

  return <div className="space-y-3.5 font-sans">{elements}</div>;
};

export default MarkdownDescription;
