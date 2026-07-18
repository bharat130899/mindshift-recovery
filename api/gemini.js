/**
 * MindShift – Vercel Serverless Proxy for Gemini API
 *
 * Accepts POST requests from the frontend with:
 *   { prompt, systemInstruction, model?, userApiKey? }
 *
 * Priority:
 *   1. Uses userApiKey if provided by the client (BYOK mode)
 *   2. Falls back to GEMINI_API_KEY environment variable (server key)
 *   3. Returns 401 if neither is available
 */

export default async function handler(req, res) {
  // Only allow POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
  }

  const { prompt, systemInstruction, model, userApiKey } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Missing required field: prompt' });
  }

  // Resolve API key — user-supplied key takes priority over server env
  const apiKey = (userApiKey && userApiKey.trim()) || process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(401).json({
      error: 'No Gemini API key available. Please enter your API key in the Settings panel.',
      offline: true
    });
  }

  // Resolve model — default to gemini-1.5-flash
  const resolvedModel = (model && model.trim()) || 'gemini-1.5-flash';

  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${resolvedModel}:generateContent?key=${apiKey}`;

  const requestBody = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 512
    }
  };

  if (systemInstruction) {
    requestBody.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  try {
    const geminiResponse = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    if (!geminiResponse.ok) {
      const errBody = await geminiResponse.json().catch(() => ({}));
      const message = errBody?.error?.message || geminiResponse.statusText;
      return res.status(geminiResponse.status).json({ error: `Gemini API Error: ${message}` });
    }

    const data = await geminiResponse.json();

    // Extract generated text
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return res.status(502).json({ error: 'Empty or invalid response from Gemini.' });
    }

    // Return text to frontend
    return res.status(200).json({ text });

  } catch (err) {
    console.error('Proxy fetch error:', err);
    return res.status(500).json({ error: `Internal Server Error: ${err.message}` });
  }
}
