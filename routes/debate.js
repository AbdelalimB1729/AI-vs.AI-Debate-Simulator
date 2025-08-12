import express from 'express';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

// In-memory storage for debate state
const debates = new Map();

// OpenRouter API configuration
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Helper function to call OpenRouter API
async function callOpenRouterAPI(messages, model) {
  try {
    const response = await axios.post(OPENROUTER_URL, {
      model: model,
      messages: messages,
      max_tokens: 500,
      temperature: 0.7
    }, {
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'AI vs AI Debate Simulator'
      }
    });
    
    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('OpenRouter API Error:', error.response?.data || error.message);
    throw new Error('Failed to get AI response');
  }
}

// Helper function to add message to debate
function addMessageToDebate(debateId, speaker, content) {
  const debate = debates.get(debateId);
  if (debate) {
    const message = {
      speaker,
      content,
      timestamp: new Date().toLocaleTimeString(),
      id: Date.now()
    };
    debate.messages.push(message);
    return message;
  }
  return null;
}

// Start debate endpoint
router.post('/start', async (req, res) => {
  try {
    const { topic, rounds, ai1Personality, ai2Personality, model } = req.body;
    
    if (!OPENROUTER_API_KEY) {
      return res.status(500).json({ error: 'OpenRouter API key not configured' });
    }
    
    const debateId = Date.now().toString();
    
    // Create debate state
    const debate = {
      id: debateId,
      topic,
      rounds: parseInt(rounds),
      ai1Personality,
      ai2Personality,
      model,
      messages: [],
      currentRound: 0,
      isPaused: false,
      isComplete: false,
      ai1Messages: [],
      ai2Messages: []
    };
    
    debates.set(debateId, debate);
    
    // Create initial system prompts
    const ai1SystemPrompt = `You are ${ai1Personality} who strongly supports: ${topic}. You are engaging in a formal debate. Be persuasive, logical, and respectful. Keep responses concise but compelling.`;
    const ai2SystemPrompt = `You are ${ai2Personality} who strongly opposes: ${topic}. You are engaging in a formal debate. Be persuasive, logical, and respectful. Keep responses concise but compelling.`;
    
    // Add initial messages
    addMessageToDebate(debateId, 'System', `Debate started: ${topic}`);
    addMessageToDebate(debateId, 'System', `AI #1: ${ai1Personality} (Supports)`);
    addMessageToDebate(debateId, 'System', `AI #2: ${ai2Personality} (Opposes)`);
    
    // Start the debate asynchronously
    startDebate(debateId, ai1SystemPrompt, ai2SystemPrompt);
    
    res.json({ success: true, debateId });
    
  } catch (error) {
    console.error('Error starting debate:', error);
    res.status(500).json({ error: 'Failed to start debate' });
  }
});

// Get debate status
router.get('/status/:debateId', (req, res) => {
  const { debateId } = req.params;
  const debate = debates.get(debateId);
  
  if (!debate) {
    return res.status(404).json({ error: 'Debate not found' });
  }
  
  res.json({
    id: debate.id,
    topic: debate.topic,
    messages: debate.messages,
    currentRound: debate.currentRound,
    totalRounds: debate.rounds,
    isPaused: debate.isPaused,
    isComplete: debate.isComplete
  });
});

// Pause/Resume debate
router.post('/toggle-pause/:debateId', (req, res) => {
  const { debateId } = req.params;
  const debate = debates.get(debateId);
  
  if (!debate) {
    return res.status(404).json({ error: 'Debate not found' });
  }
  
  debate.isPaused = !debate.isPaused;
  addMessageToDebate(debateId, 'System', `Debate ${debate.isPaused ? 'paused' : 'resumed'}`);
  
  // Emit to connected clients
  const io = req.app.get('io');
  io.emit('debate-update', {
    debateId,
    isPaused: debate.isPaused,
    message: addMessageToDebate(debateId, 'System', `Debate ${debate.isPaused ? 'paused' : 'resumed'}`)
  });
  
  res.json({ success: true, isPaused: debate.isPaused });
});

// Inject audience message
router.post('/inject-message/:debateId', async (req, res) => {
  const { debateId } = req.params;
  const { message } = req.body;
  const debate = debates.get(debateId);
  
  if (!debate) {
    return res.status(404).json({ error: 'Debate not found' });
  }
  
  // Add audience message
  const audienceMessage = addMessageToDebate(debateId, 'Audience', message);
  
  // Emit to connected clients
  const io = req.app.get('io');
  io.emit('new-message', { debateId, message: audienceMessage });
  
  // Resume debate if paused
  if (debate.isPaused) {
    debate.isPaused = false;
    startDebate(debateId, 
      `You are ${debate.ai1Personality} who strongly supports: ${debate.topic}`,
      `You are ${debate.ai2Personality} who strongly opposes: ${debate.topic}`
    );
  }
  
  res.json({ success: true, message: audienceMessage });
});

// Skip to verdict
router.post('/skip-to-verdict/:debateId', async (req, res) => {
  const { debateId } = req.params;
  const debate = debates.get(debateId);
  
  if (!debate) {
    return res.status(404).json({ error: 'Debate not found' });
  }
  
  try {
    await generateVerdict(debateId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate verdict' });
  }
});

// Debate page
router.get('/:debateId', (req, res) => {
  const { debateId } = req.params;
  const debate = debates.get(debateId);
  
  if (!debate) {
    return res.status(404).render('error', { error: 'Debate not found!' });
  }
  
  res.render('debate', { debate });
});

// Main debate logic
async function startDebate(debateId, ai1SystemPrompt, ai2SystemPrompt) {
  const debate = debates.get(debateId);
  if (!debate) return;
  
  // Get io instance from app
  const io = global.io || null;
  
  try {
    while (debate.currentRound < debate.rounds && !debate.isComplete && !debate.isPaused) {
      // AI #1 turn
      if (!debate.isPaused) {
        const ai1Messages = [
          { role: 'system', content: ai1SystemPrompt },
          ...debate.ai1Messages
        ];
        
        const ai1Response = await callOpenRouterAPI(ai1Messages, debate.model);
        const ai1Message = addMessageToDebate(debateId, 'AI #1', ai1Response);
        debate.ai1Messages.push({ role: 'user', content: `Round ${debate.currentRound + 1}: ${debate.topic}` });
        debate.ai1Messages.push({ role: 'assistant', content: ai1Response });
        
        if (io) {
          io.emit('new-message', { debateId, message: ai1Message });
        }
        
        debate.currentRound++;
        
        // Small delay between responses
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      
      // AI #2 turn
      if (debate.currentRound < debate.rounds && !debate.isPaused) {
        const ai2Messages = [
          { role: 'system', content: ai2SystemPrompt },
          ...debate.ai2Messages
        ];
        
        const ai2Response = await callOpenRouterAPI(ai2Messages, debate.model);
        const ai2Message = addMessageToDebate(debateId, 'AI #2', ai2Response);
        debate.ai2Messages.push({ role: 'user', content: `Round ${debate.currentRound + 1}: ${debate.topic}` });
        debate.ai2Messages.push({ role: 'assistant', content: ai2Response });
        
        if (io) {
          io.emit('new-message', { debateId, message: ai2Message });
        }
        
        debate.currentRound++;
        
        // Small delay between responses
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    // Generate verdict if debate is complete
    if (debate.currentRound >= debate.rounds && !debate.isComplete) {
      await generateVerdict(debateId);
    }
    
  } catch (error) {
    console.error('Debate error:', error);
    addMessageToDebate(debateId, 'System', 'Error occurred during debate');
    if (io) {
      io.emit('debate-error', { debateId, error: error.message });
    }
  }
}

// Generate verdict
async function generateVerdict(debateId) {
  const debate = debates.get(debateId);
  if (!debate) return;
  
  const io = global.io || null;
  
  try {
    // Create transcript for judge
    const transcript = debate.messages
      .filter(msg => msg.speaker !== 'System')
      .map(msg => `${msg.speaker}: ${msg.content}`)
      .join('\n\n');
    
    const judgePrompt = `You are the debate judge. Read the following transcript and declare the winner with clear reasoning. Be fair and objective.

Debate Topic: ${debate.topic}
AI #1 (${debate.ai1Personality}): Supports the topic
AI #2 (${debate.ai2Personality}): Opposes the topic

Transcript:
${transcript}

Please provide your verdict with reasoning:`;
    
    const verdict = await callOpenRouterAPI([
      { role: 'system', content: 'You are an impartial debate judge. Provide clear, reasoned verdicts.' },
      { role: 'user', content: judgePrompt }
    ], debate.model);
    
    const verdictMessage = addMessageToDebate(debateId, 'Judge', verdict);
    debate.isComplete = true;
    
    if (io) {
      io.emit('new-message', { debateId, message: verdictMessage });
      io.emit('debate-complete', { debateId });
    }
    
  } catch (error) {
    console.error('Verdict error:', error);
    addMessageToDebate(debateId, 'System', 'Error generating verdict');
    if (io) {
      io.emit('debate-error', { debateId, error: 'Failed to generate verdict' });
    }
  }
}

export default router;
