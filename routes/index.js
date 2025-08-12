import express from 'express';

const router = express.Router();

// Free OpenRouter models
const freeModels = [
  { id: 'mistralai/mistral-7b-instruct', name: 'Mistral 7B Instruct' },
  { id: 'openai/gpt-3.5-turbo', name: 'GPT-3.5 Turbo' },
  { id: 'anthropic/claude-instant-v1', name: 'Claude Instant v1' },
  { id: 'google/palm-2-chat-bison', name: 'PaLM 2 Chat Bison' },
  { id: 'meta-llama/llama-2-7b-chat', name: 'Llama 2 7B Chat' },
  { id: 'microsoft/dialo-gpt-medium', name: 'DialoGPT Medium' }
];

// Sample personality options
const personalities = [
  'Conservative Politician',
  'Liberal Activist',
  'Scientist',
  'Philosopher',
  'Business Executive',
  'Environmentalist',
  'Religious Leader',
  'Skeptic',
  'Optimist',
  'Pessimist',
  'Historian',
  'Futurist'
];

router.get('/', (req, res) => {
  res.render('index', {
    models: freeModels,
    personalities: personalities
  });
});

export default router;
