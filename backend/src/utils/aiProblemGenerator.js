const { GoogleGenAI, Type } = require('@google/genai');

const problemResponseSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "A clear, concise, LeetCode-style title for the problem."
    },
    description: {
      type: Type.STRING,
      description: "Detailed problem statement in clean markdown, including Input Format, Output Format, and Constraints (e.g. 1 <= N <= 10^5)."
    },
    difficulty: {
      type: Type.STRING,
      enum: ["easy", "medium", "hard"],
      description: "Problem difficulty: easy, medium, or hard."
    },
    tags: {
      type: Type.STRING,
      enum: ["array", "linkedList", "graph", "dp"],
      description: "The primary DSA topic tag: array, linkedList, graph, or dp."
    },
    visibleTestCases: {
      type: Type.ARRAY,
      description: "Array of at least 2 visible sample test cases shown to the user.",
      items: {
        type: Type.OBJECT,
        properties: {
          input: {
            type: Type.STRING,
            description: "Raw stdin input string (e.g. '5\\n1 2 3 4 5'). No extra interactive prompts."
          },
          output: {
            type: Type.STRING,
            description: "Raw expected stdout output string (e.g. '15'). No trailing extra prompts."
          },
          explanation: {
            type: Type.STRING,
            description: "Clear explanation of how input maps to output."
          }
        },
        required: ["input", "output", "explanation"]
      }
    },
    hiddenTestCases: {
      type: Type.ARRAY,
      description: "Array of at least 4-5 hidden test cases for judge evaluation (include boundary, empty, single-element, and edge cases).",
      items: {
        type: Type.OBJECT,
        properties: {
          input: {
            type: Type.STRING,
            description: "Raw stdin input string."
          },
          output: {
            type: Type.STRING,
            description: "Raw expected stdout output string."
          }
        },
        required: ["input", "output"]
      }
    },
    startCode: {
      type: Type.ARRAY,
      description: "Boilerplate/starter template code for C++, Java, and JavaScript.",
      items: {
        type: Type.OBJECT,
        properties: {
          language: {
            type: Type.STRING,
            enum: ["C++", "Java", "JavaScript"]
          },
          initialCode: {
            type: Type.STRING,
            description: "Starter code template for the candidate to start solving."
          }
        },
        required: ["language", "initialCode"]
      }
    },
    referenceSolution: {
      type: Type.ARRAY,
      description: "Complete, production-ready runnable solution for C++, Java, and JavaScript that reads from stdin and writes to stdout.",
      items: {
        type: Type.OBJECT,
        properties: {
          language: {
            type: Type.STRING,
            enum: ["C++", "Java", "JavaScript"]
          },
          completeCode: {
            type: Type.STRING,
            description: "Complete runnable program reading stdin and printing stdout."
          }
        },
        required: ["language", "completeCode"]
      }
    }
  },
  required: [
    "title",
    "description",
    "difficulty",
    "tags",
    "visibleTestCases",
    "hiddenTestCases",
    "startCode",
    "referenceSolution"
  ]
};

const generateProblemWithGemini = async (adminPrompt) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined in backend/.env. Please add your Google Gemini API key.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const systemInstruction = `
You are an expert Data Structures & Algorithms problem designer for a competitive programming platform like LeetCode or Codeforces.
Given an admin's problem description or idea, generate a complete, production-ready coding problem adhering strictly to the schema.

CRITICAL RULES FOR JUDGE0 COMPATIBILITY:
1. Standard I/O (stdin/stdout):
   - The testcase 'input' is passed via standard input (stdin).
   - The testcase 'output' is strictly what is printed to standard output (stdout).
   - NEVER include prompt strings like 'Enter number: ' or 'Output: ' in input or output.
   - Outputs should be clean (e.g. '15', 'true', '4 5 6').
2. Languages:
   - Provide entries for EXACTLY all three languages: "C++", "Java", and "JavaScript".
3. Reference Solutions:
   - Must be fully working, optimal, syntactically correct programs that read from stdin and write to stdout.
   - For C++: Include all needed headers (#include <iostream>, <vector>, etc.) and main function.
   - For Java: Public class Main or Solution with public static void main(String[] args) reading with Scanner/BufferedReader.
   - For JavaScript: Node.js standard input reading (fs.readFileSync(0, 'utf-8')).
4. Start Code:
   - Provide clean boilerplate template for candidates to implement their logic.
5. Tags:
   - Must be one of: "array", "linkedList", "graph", "dp". Pick the closest category.
6. Difficulty:
   - Must be one of: "easy", "medium", "hard".
7. Test Cases:
   - Provide at least 2 visible test cases with meaningful explanations.
   - Provide at least 4 hidden test cases testing edge cases (minimum/maximum bounds, 0/1 elements, negative numbers, etc.).
`;

  const userPrompt = `Create a complete competitive programming problem based on this prompt/description from the admin:\n\n${adminPrompt}`;

  // Use gemini-3.5-flash-lite as primary model, with fallbacks if needed
  const primaryModel = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const modelsToTry = [primaryModel, "gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"];
  let lastError;

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: problemResponseSchema,
          temperature: 0.2
        }
      });

      const responseText = response.text;
      const parsedData = JSON.parse(responseText);
      return parsedData;
    } catch (err) {
      lastError = err;
      console.warn(`Gemini model ${model} attempt failed: ${err.message}. Trying next fallback if available...`);
    }
  }

  throw lastError || new Error("Failed to generate problem with Gemini");
};

module.exports = { generateProblemWithGemini };
