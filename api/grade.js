import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  organization: process.env.OPENAI_ORGANIZATION,
});

export default async function handler(req, res) {
  // Handle CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userResponse, referenceAnswer, scenario } = req.body;

    if (!userResponse || !referenceAnswer) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const prompt = `You are grading a sales rep's response to a prospecting scenario.

SCENARIO: ${scenario}

REFERENCE ANSWER (the ideal response):
${referenceAnswer}

USER'S RESPONSE:
${userResponse}

Grade the user's response on a scale of 0-100 based on:
1. Does it capture the key concepts from the reference answer?
2. Does it use similar positioning or questioning techniques?
3. Is it professional and appropriate for a sales context?
4. Does it address the core pain point or objection?

Be lenient but fair - they don't need to match word-for-word, but should demonstrate understanding of the strategy.

Respond with ONLY a JSON object in this exact format:
{
  "score": <number between 0-100>,
  "feedback": "<brief explanation of the score in 1-2 sentences>"
}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 1024,
      temperature: 0.7,
      response_format: { type: "json_object" },
      messages: [{
        role: 'system',
        content: 'You are a sales training evaluator. Always respond with valid JSON.'
      }, {
        role: 'user',
        content: prompt
      }]
    });

    const responseText = completion.choices[0].message.content;
    const grading = JSON.parse(responseText);

    res.json(grading);
  } catch (error) {
    console.error('Grading error:', error);
    res.status(500).json({
      error: 'Failed to grade response',
      details: error.message
    });
  }
}
