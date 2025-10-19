const axios = require('axios');

const PROVIDER = (process.env.LLM_PROVIDER || 'openai').toLowerCase();
const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const BASE_URL = process.env.OPENAI_BASE;
const API_KEY = process.env.OPENAI_KEY;

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${API_KEY}`
  }
});

async function chatCompletion(messages, model = MODEL) {
  try {
    console.log('Making request to:', `${BASE_URL}/chat/completions`);
    
    const response = await axiosInstance.post('/chat/completions', {
      model,
      messages,
      temperature: 0.7,
      max_tokens: 4000
    });

    return response.data;

  } catch (err) {
    console.error('Chat completion error:', {
      status: err?.response?.status,
      data: err?.response?.data,
      message: err?.message,
      code: err?.code
    });

    throw new Error('LLM request failed', { cause: err });
  }
}

module.exports = { chatCompletion };
