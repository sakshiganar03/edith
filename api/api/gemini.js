// api/gemini.js

// This is a Node.js serverless function that acts as a secure proxy.
// It receives a prompt from the frontend, adds the secret API key,
// and forwards the request to the Google Gemini API.

export default async function handler(req, res) {
  // We only accept POST requests for this endpoint.
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  try {
    // Extract the user's prompt from the request body.
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required.' });
    }

    // Get the secret API key from environment variables.
    // NEVER expose this key on the frontend.
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

    if (!GEMINI_API_KEY) {
        return res.status(500).json({ error: 'API key is not configured on the server.' });
    }

    // Construct the full prompt with system instructions.
    const SYSTEM_PROMPT = "You are EDITH (Enhanced Defense Intelligence Terminal Hub), an AI assistant. Your responses must be professional, concise, and optimized for a web display. Provide helpful, direct answers and maintain a professional tone suitable for a high-tech assistant. Format your responses using markdown where appropriate (e.g., for lists, bolding key terms).";
    const fullPrompt = `${SYSTEM_PROMPT}\n\nUser Query: ${prompt}`;

    // Prepare the payload for the Gemini API.
    const payload = {
      contents: [{
        parts: [{
          text: fullPrompt
        }]
      }],
      generationConfig: {
        maxOutputTokens: 1024,
        temperature: 0.7,
        topP: 1,
      }
    };

    // Make the secure, server-to-server request to the Gemini API.
    const apiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!apiResponse.ok) {
      const errorBody = await apiResponse.json();
      console.error('Gemini API Error:', errorBody);
      throw new Error(`API Error: ${apiResponse.status} ${errorBody.error?.message || 'Unknown error'}`);
    }

    const data = await apiResponse.json();
    
    // Send the AI's response back to our frontend.
    res.status(200).json(data);

  } catch (error) {
    console.error('Proxy Error:', error);
    res.status(500).json({ error: `Failed to get response from AI. Details: ${error.message}` });
  }
}
