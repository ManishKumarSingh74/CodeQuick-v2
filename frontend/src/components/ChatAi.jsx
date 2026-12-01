import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import axiosClient from "../utils/axiosClient";
import { Send, Bot, User, AlertCircle } from "lucide-react";

function ChatAi({ problem }) {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = async (userPrompt) => {
    if (!userPrompt || !userPrompt.trim()) return;

    const userMessage = {
      role: "user",
      content: userPrompt.trim()
    };

    setMessages(prev => [...prev, userMessage]);
    reset();
    setIsTyping(true);

    try {
      const response = await axiosClient.post("/ai/chat", {
        messages: [...messages, userMessage],
        title: problem?.title || "",
        description: problem?.description || "",
        testCases: problem?.visibleTestCases || [],
        startCode: problem?.startCode || []
      });

      const aiMessage = {
        role: "assistant",
        content: response.data.message || "Here is some guidance on this challenge."
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("AI Assistant Error:", error);
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "Sorry, I encountered an issue contacting the AI tutor. Please check your network or try again in a moment."
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const onSubmit = (data) => {
    sendMessage(data.message);
  };

  const quickPrompts = [
    "Give me a step-by-step hint",
    "What is the optimal time complexity?",
    "Explain edge cases to consider"
  ];

  return (
    <div className="flex flex-col h-[75vh] max-h-[800px] min-h-[500px] bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
      {/* Assistant Header */}
      <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              Socratic DSA Tutor
              <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded font-semibold">
                Active
              </span>
            </h3>
            <p className="text-slate-500 text-xs font-mono">Conceptual hints without spoiling complete code</p>
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50/40 font-mono text-xs">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8">
            <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-emerald-600 mb-4 shadow-xs">
              <Bot className="w-6 h-6" />
            </div>
            <h4 className="text-slate-900 font-bold text-sm mb-1">How can I help you tackle this problem?</h4>
            <p className="text-slate-500 text-xs max-w-sm mb-6 leading-relaxed">
              Ask about brute force vs optimal approaches, boundary conditions, or why your code might be timing out.
            </p>

            {/* Quick Prompts */}
            <div className="flex flex-wrap justify-center gap-2 max-w-md">
              {quickPrompts.map((prompt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] transition-colors cursor-pointer shadow-xs"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div className={`flex gap-2.5 max-w-[88%] ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              {/* Avatar */}
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 shadow-xs ${
                msg.role === "user"
                  ? "bg-slate-900 text-white font-bold"
                  : "bg-white border border-slate-200 text-emerald-600"
              }`}>
                {msg.role === "user" ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>

              {/* Message Bubble */}
              <div className={`rounded-2xl p-3.5 ${
                msg.role === "user"
                  ? "bg-emerald-600 text-white font-sans font-medium text-xs leading-relaxed shadow-xs"
                  : "bg-white border border-slate-200 text-slate-800 leading-relaxed overflow-x-auto whitespace-pre-wrap shadow-xs"
              }`}>
                <p className="break-words">{msg.content}</p>
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-slate-500 text-xs pt-1">
            <Bot className="w-4 h-4 text-emerald-600 animate-pulse" />
            <span className="animate-pulse">Tutor is analyzing your problem context...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="p-3.5 bg-slate-50 border-t border-slate-200">
        <form onSubmit={handleSubmit(onSubmit)} className="flex items-center gap-2">
          <div className="flex-1 relative">
            <input
              placeholder="Ask for a hint, complexity check, or debug help..."
              className={`w-full px-4 py-2.5 bg-white border rounded-xl text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none ${
                errors.message
                  ? "border-rose-400 focus:ring-1 focus:ring-rose-200"
                  : "border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/15"
              }`}
              {...register("message", { required: true, minLength: 2 })}
            />
          </div>

          <button
            type="submit"
            disabled={isTyping}
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold transition-all disabled:opacity-50 cursor-pointer shrink-0 shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChatAi;
