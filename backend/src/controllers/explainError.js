const Groq = require("groq-sdk");

/**
 * Explains a Judge0 compile, runtime, or wrong-answer error in plain natural language
 * and identifies the specific line number without spoiling the full solution.
 */
const explainError = async (req, res) => {
  try {
    const { code, language, error, problemTitle, statusDescription } = req.body;

    if (!code || (!error && !statusDescription)) {
      return res.status(400).json({
        message: "Both code and error details are required to explain an error."
      });
    }

    const numberedCode = code
      .split("\n")
      .map((line, index) => `${index + 1}: ${line}`)
      .join("\n");

    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY
    });

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        {
          role: "system",
          content: `You are a concise, helpful coding mentor inside a DSA practice IDE.
A student ran their code and hit an error or failed a test case.
Your job is to explain in simple, natural language WHY the error is happening and WHICH line number caused it.

STRICT RULES:
1. Do NOT provide the complete corrected code or rewrite the full function.
2. Point to the exact 1-based line number from the numbered code whenever possible. If it is a logic/Wrong Answer issue spanning multiple lines or missing an edge case, set lineNumber to the most relevant line or null.
3. Keep "explanation" to 2-3 clear sentences. Keep "hint" to 1-2 actionable sentences.
4. Return ONLY valid JSON with this exact shape:
{
  "lineNumber": <number or null>,
  "lineLabel": "<e.g. 'Line 6' or 'Logic / Edge Case'>",
  "explanation": "<plain language explanation of why this happened>",
  "hint": "<short actionable hint to fix it without giving the full solution>"
}`
        },
        {
          role: "user",
          content: `Problem: ${problemTitle || "Coding Challenge"}
Language: ${language || "unknown"}
Status: ${statusDescription || "Error"}

Error / Output Details:
${error || statusDescription}

Numbered Code:
${numberedCode}`
        }
      ],
      temperature: 0.2,
      response_format: { type: "json_object" }
    });

    const rawText = completion.choices[0]?.message?.content;
    if (!rawText) {
      return res.status(500).json({
        message: "AI failed to generate an error explanation."
      });
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        parsed = {
          lineNumber: null,
          lineLabel: "Diagnostics",
          explanation: rawText.trim(),
          hint: "Review the highlighted error details and check your variable types and bounds."
        };
      }
    }

    const lineNumber =
      typeof parsed.lineNumber === "number" && Number.isInteger(parsed.lineNumber) && parsed.lineNumber > 0
        ? parsed.lineNumber
        : null;

    return res.status(200).json({
      lineNumber,
      lineLabel: parsed.lineLabel || (lineNumber ? `Line ${lineNumber}` : "Diagnostics"),
      explanation: parsed.explanation || "Unable to determine the exact cause.",
      hint: parsed.hint || "Check the syntax and edge cases around the failing statement."
    });
  } catch (err) {
    console.error("Explain Error AI failed:", err);
    return res.status(500).json({
      message: "Failed to analyze error with AI."
    });
  }
};

module.exports = explainError;
