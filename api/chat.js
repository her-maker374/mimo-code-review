export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.MIMO_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'MIMO_API_KEY not configured' });

  try {
    const { messages, model = 'mimo-v2.5-pro', max_completion_tokens = 4096, temperature = 0.3 } = req.body;
    if (!messages || !Array.isArray(messages)) return res.status(400).json({ error: 'messages array required' });

    const t0 = Date.now();
    const response = await fetch('https://token-plan-sgp.xiaomimimo.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages, max_completion_tokens, temperature, top_p: 0.95 }),
    });
    const latency = Date.now() - t0;

    if (!response.ok) return res.status(response.status).json({ error: await response.text() });
    const data = await response.json();
    data._latency_ms = latency;
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
