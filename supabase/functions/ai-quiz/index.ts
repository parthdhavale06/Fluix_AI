import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface QuizRequest {
  action: "generate_quiz" | "suggest_study_plan";
  topic?: string;
  difficulty?: string;
  questionCount?: number;
  weakTopics?: string[];
  existingSubjects?: string[];
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
    const body: QuizRequest = await req.json();
    const { action } = body;

    if (action === "generate_quiz") {
      const { topic, difficulty = "medium", questionCount = 10 } = body;

      // If no valid API key, return mock data for testing
      if (!openaiApiKey || openaiApiKey.length < 20) {
        const mockQuestions = generateMockQuestions(topic, difficulty, questionCount);
        return new Response(
          JSON.stringify({ questions: mockQuestions }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const prompt = `Generate ${questionCount} quiz questions about "${topic}" at ${difficulty} difficulty level.

Return a JSON array with this exact structure:
[
  {
    "question_text": "...",
    "question_type": "mcq" or "true_false",
    "options": ["A) ...", "B) ...", "C) ...", "D) ..."] (for mcq) or ["True", "False"] (for true_false),
    "correct_answer": "A) ..." or "True" or "False",
    "explanation": "Brief explanation of why the answer is correct"
  }
]

Mix question types: about 70% MCQ and 30% True/False. Make questions educational and accurate. Vary the difficulty appropriately for ${difficulty} level. Return ONLY valid JSON, no extra text.`;

      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${openaiApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: "You are an educational quiz generator. Always return valid JSON arrays only." },
            { role: "user", content: prompt }
          ],
          temperature: 0.7,
          max_tokens: 3000,
        }),
      });

      if (!response.ok) {
        const err = await response.text();
        console.error("OpenAI API error:", err);
        // Fallback to mock data on error
        const mockQuestions = generateMockQuestions(topic, difficulty, questionCount);
        return new Response(
          JSON.stringify({ questions: mockQuestions }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const data = await response.json();
      const content = data.choices[0].message.content.trim();

      let questions;
      try {
        const jsonMatch = content.match(/\[[\s\S]*\]/);
        questions = JSON.parse(jsonMatch ? jsonMatch[0] : content);
      } catch {
        // Fallback to mock data if parsing fails
        questions = generateMockQuestions(topic, difficulty, questionCount);
      }

      return new Response(
        JSON.stringify({ questions }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "suggest_study_plan") {
      const { weakTopics = [], existingSubjects = [] } = body;

      // If no valid API key, return mock suggestions
      if (!openaiApiKey || openaiApiKey.length < 20) {
        const mockSuggestions = generateMockSuggestions(weakTopics, existingSubjects);
        return new Response(
          JSON.stringify({ suggestions: mockSuggestions }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const prompt = `As an AI study coach, analyze these weak topics: ${weakTopics.join(", ")}
Existing subjects: ${existingSubjects.join(", ")}

Provide 3-5 study suggestions. Return a JSON array:
[
  {
    "subject": "Subject name",
    "topic": "Specific topic to study",
    "reason": "Why this is recommended",
    "priority": "high" | "medium" | "low",
    "estimated_hours": 2
  }
]
Return ONLY valid JSON.`;

      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${openaiApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: "You are an expert study planner. Return valid JSON only." },
            { role: "user", content: prompt }
          ],
          temperature: 0.7,
          max_tokens: 1500,
        }),
      });

      if (!response.ok) {
        const err = await response.text();
        console.error("OpenAI API error:", err);
        // Fallback to mock data on error
        const mockSuggestions = generateMockSuggestions(weakTopics, existingSubjects);
        return new Response(
          JSON.stringify({ suggestions: mockSuggestions }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const data = await response.json();
      const content = data.choices[0].message.content.trim();

      let suggestions;
      try {
        const jsonMatch = content.match(/\[[\s\S]*\]/);
        suggestions = JSON.parse(jsonMatch ? jsonMatch[0] : content);
      } catch {
        // Fallback to mock data if parsing fails
        suggestions = generateMockSuggestions(weakTopics, existingSubjects);
      }

      return new Response(
        JSON.stringify({ suggestions }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Unknown action" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function generateMockQuestions(topic: string, difficulty: string, count: number) {
  const mcqTopics = {
    "operating systems": [
      { q: "What is the main purpose of a kernel?", opts: ["Manage hardware resources", "Display graphics", "Store files", "Run applications"], ans: "Manage hardware resources" },
      { q: "Which scheduling algorithm provides the shortest average waiting time?", opts: ["FCFS", "SJF", "Round Robin", "Priority"], ans: "SJF" },
      { q: "What is a deadlock?", opts: ["System crash", "Circular wait for resources", "Memory leak", "CPU overload"], ans: "Circular wait for resources" },
    ],
    "biology": [
      { q: "Which organelle is responsible for energy production?", opts: ["Nucleus", "Mitochondria", "Ribosome", "Golgi"], ans: "Mitochondria" },
      { q: "What is photosynthesis?", opts: ["Breaking down glucose", "Converting light to chemical energy", "Protein synthesis", "Cell division"], ans: "Converting light to chemical energy" },
      { q: "How many chromosomes do humans have?", opts: ["23", "46", "48", "44"], ans: "46" },
    ],
    "javascript": [
      { q: "What is a closure in JavaScript?", opts: ["A bug fix", "A function with access to outer scope", "A type of loop", "A syntax error"], ans: "A function with access to outer scope" },
      { q: "Which keyword is used to declare a constant?", opts: ["var", "let", "const", "static"], ans: "const" },
      { q: "What does JSON stand for?", opts: ["Java Script Object Notation", "JavaScript Object Notation", "JSON Object Notation", "Java Standard Object Notation"], ans: "JavaScript Object Notation" },
    ],
  };

  const topicKey = topic.toLowerCase();
  const questions = mcqTopics[topicKey as keyof typeof mcqTopics] || mcqTopics["operating systems"];

  const result = [];
  for (let i = 0; i < count; i++) {
    const q = questions[i % questions.length];
    const isMcq = Math.random() > 0.3;

    if (isMcq) {
      result.push({
        question_text: q.q,
        question_type: "mcq",
        options: q.opts,
        correct_answer: q.ans,
        explanation: `The correct answer is "${q.ans}" because it is the most accurate definition or concept.`,
      });
    } else {
      result.push({
        question_text: `Is it true that ${q.q.toLowerCase().replace("?", "")}?`,
        question_type: "true_false",
        options: ["True", "False"],
        correct_answer: "True",
        explanation: `This statement is true. ${q.q}`,
      });
    }
  }

  return result;
}

function generateMockSuggestions(weakTopics: string[], existingSubjects: string[]) {
  return [
    {
      subject: "Fundamentals",
      topic: "Core Concepts Review",
      reason: "Strengthen your foundation in basic concepts",
      priority: "high",
      estimated_hours: 3,
    },
    {
      subject: "Practice",
      topic: "Problem Solving",
      reason: "Apply your knowledge to real-world problems",
      priority: "medium",
      estimated_hours: 2,
    },
    {
      subject: "Advanced Topics",
      topic: "Deep Dive",
      reason: "Explore advanced concepts in your subject area",
      priority: "medium",
      estimated_hours: 4,
    },
  ];
}
