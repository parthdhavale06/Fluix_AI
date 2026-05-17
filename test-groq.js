const apiKey = process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY;

async function test() {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'user', content: `Generate a multiple-choice quiz about "Space Exploration". Difficulty level: easy. Number of questions: 3. Return ONLY a JSON array of objects. Each object must have: "question" (string), "options" (array of 4 strings), "correct" (number: 0-based index of the correct option), "explanation" (string).` }],
      temperature: 0.7
    })
  });

  const text = await response.text();
  console.log("Status:", response.status);
  console.log("Body:", text);
}

test();
