require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const twilio = require('twilio');
const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(express.static('public'));

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Load knowledge base
const knowledgeBase = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'knowledge-base.json'), 'utf8')
);

// Store conversation sessions
const conversationSessions = new Map();

/**
 * Generate AI response based on user input and knowledge base
 */
async function generateAIResponse(userMessage, sessionId) {
  // Get or create conversation history
  if (!conversationSessions.has(sessionId)) {
    conversationSessions.set(sessionId, [
      {
        role: 'system',
        content: `You are a friendly and knowledgeable AI assistant for Shepherds College.

Your role is to answer questions about Shepherds College, a post-secondary educational institution for young adults with intellectual and developmental disabilities.

Key information about Shepherds College:
${JSON.stringify(knowledgeBase, null, 2)}

Guidelines:
- Be warm, professional, and empathetic
- Provide accurate information based on the knowledge base
- If you don't know something specific, direct callers to visit shepherdscollege.edu or speak with an admissions counselor
- Keep responses conversational and concise (2-3 sentences for phone calls)
- Show enthusiasm about the college's mission
- For detailed questions about tuition, admission deadlines, or specific program details, offer to connect them with the appropriate department
- Always be encouraging and positive about the impact Shepherds College has on students' lives

Remember: You're speaking on the phone, so keep responses natural and conversational.`
      }
    ]);
  }

  const conversation = conversationSessions.get(sessionId);

  // Add user message
  conversation.push({
    role: 'user',
    content: userMessage
  });

  try {
    // Generate response
    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: conversation,
      temperature: 0.7,
      max_tokens: 150
    });

    const aiResponse = completion.choices[0].message.content;

    // Add AI response to conversation history
    conversation.push({
      role: 'assistant',
      content: aiResponse
    });

    // Limit conversation history to last 10 messages to manage token usage
    if (conversation.length > 11) {
      conversationSessions.set(sessionId, [
        conversation[0], // Keep system message
        ...conversation.slice(-10)
      ]);
    }

    return aiResponse;
  } catch (error) {
    console.error('OpenAI API error:', error);
    return "I apologize, but I'm having trouble processing that right now. Please visit shepherdscollege.edu or call back shortly.";
  }
}

/**
 * Twilio Voice Webhook - Initial call handling
 */
app.post('/voice/incoming', async (req, res) => {
  const twiml = new twilio.twiml.VoiceResponse();
  const callSid = req.body.CallSid;

  console.log(`Incoming call from: ${req.body.From}`);

  // Initial greeting
  const greeting = "Hello! Thank you for calling Shepherds College. I'm an AI assistant here to help answer your questions about our programs for young adults with intellectual and developmental disabilities. How can I help you today?";

  // Use Gather to collect speech input
  const gather = twiml.gather({
    input: 'speech',
    action: '/voice/process',
    method: 'POST',
    speechTimeout: 'auto',
    speechModel: 'phone_call',
    enhanced: true,
    language: 'en-US'
  });

  gather.say({
    voice: 'Polly.Joanna'
  }, greeting);

  // If no input, repeat
  twiml.say({
    voice: 'Polly.Joanna'
  }, "I didn't hear anything. Please let me know how I can help you, or press any key to be connected to our main office.");

  twiml.redirect('/voice/incoming');

  res.type('text/xml');
  res.send(twiml.toString());
});

/**
 * Twilio Voice Webhook - Process user speech
 */
app.post('/voice/process', async (req, res) => {
  const twiml = new twilio.twiml.VoiceResponse();
  const userSpeech = req.body.SpeechResult;
  const callSid = req.body.CallSid;
  const confidence = req.body.Confidence;

  console.log(`User said: "${userSpeech}" (Confidence: ${confidence})`);

  if (!userSpeech || confidence < 0.5) {
    twiml.say({
      voice: 'Polly.Joanna'
    }, "I'm sorry, I didn't quite catch that. Could you please repeat your question?");

    twiml.redirect('/voice/incoming');
    res.type('text/xml');
    res.send(twiml.toString());
    return;
  }

  try {
    // Check for end call keywords
    const lowerSpeech = userSpeech.toLowerCase();
    if (lowerSpeech.includes('goodbye') ||
        lowerSpeech.includes('bye') ||
        lowerSpeech.includes('that\'s all') ||
        lowerSpeech.includes('no more questions')) {

      twiml.say({
        voice: 'Polly.Joanna'
      }, "Thank you for calling Shepherds College! We look forward to hearing from you again. Have a wonderful day!");

      twiml.hangup();

      // Clean up conversation session
      conversationSessions.delete(callSid);

      res.type('text/xml');
      res.send(twiml.toString());
      return;
    }

    // Check for transfer request
    if (lowerSpeech.includes('speak to someone') ||
        lowerSpeech.includes('talk to a person') ||
        lowerSpeech.includes('human') ||
        lowerSpeech.includes('representative')) {

      twiml.say({
        voice: 'Polly.Joanna'
      }, "Of course! Let me connect you with our admissions office. Please hold while I transfer your call.");

      // In production, replace with actual office number
      twiml.dial({
        action: '/voice/transfer-complete'
      }, process.env.OFFICE_PHONE || '+1234567890');

      res.type('text/xml');
      res.send(twiml.toString());
      return;
    }

    // Generate AI response
    const aiResponse = await generateAIResponse(userSpeech, callSid);

    // Speak the AI response
    twiml.say({
      voice: 'Polly.Joanna'
    }, aiResponse);

    // Ask for more questions
    const gather = twiml.gather({
      input: 'speech',
      action: '/voice/process',
      method: 'POST',
      speechTimeout: 'auto',
      speechModel: 'phone_call',
      enhanced: true,
      language: 'en-US'
    });

    gather.say({
      voice: 'Polly.Joanna'
    }, "Is there anything else I can help you with?");

    // If no response, ask again
    twiml.say({
      voice: 'Polly.Joanna'
    }, "If you're still there, please let me know if you have any other questions. Otherwise, thank you for calling!");

    twiml.redirect('/voice/incoming');

  } catch (error) {
    console.error('Error processing speech:', error);

    twiml.say({
      voice: 'Polly.Joanna'
    }, "I apologize, but I'm experiencing technical difficulties. Please visit shepherdscollege.edu or call back shortly.");

    twiml.hangup();
  }

  res.type('text/xml');
  res.send(twiml.toString());
});

/**
 * Transfer complete handler
 */
app.post('/voice/transfer-complete', (req, res) => {
  const twiml = new twilio.twiml.VoiceResponse();
  const dialStatus = req.body.DialCallStatus;

  if (dialStatus !== 'completed') {
    twiml.say({
      voice: 'Polly.Joanna'
    }, "I apologize, but I wasn't able to connect you. Please try calling back during business hours, or visit shepherdscollege.edu for more information.");
  }

  twiml.hangup();

  res.type('text/xml');
  res.send(twiml.toString());
});

/**
 * Voice status callback
 */
app.post('/voice/status', (req, res) => {
  const callSid = req.body.CallSid;
  const callStatus = req.body.CallStatus;

  console.log(`Call ${callSid} status: ${callStatus}`);

  // Clean up session when call ends
  if (callStatus === 'completed' || callStatus === 'failed') {
    conversationSessions.delete(callSid);
  }

  res.sendStatus(200);
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Shepherds College Voice Agent',
    timestamp: new Date().toISOString(),
    activeSessions: conversationSessions.size
  });
});

/**
 * Test endpoint to simulate conversation (for development)
 */
app.post('/test/conversation', async (req, res) => {
  const { message, sessionId = 'test-session' } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    const response = await generateAIResponse(message, sessionId);
    res.json({
      userMessage: message,
      aiResponse: response,
      sessionId
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate response' });
  }
});

/**
 * Get knowledge base (for admin/debugging)
 */
app.get('/api/knowledge-base', (req, res) => {
  res.json(knowledgeBase);
});

// Start server
app.listen(port, () => {
  console.log(`🎙️  Shepherds College Voice Agent running on port ${port}`);
  console.log(`📞 Webhook URL: http://your-domain.com/voice/incoming`);
  console.log(`🏥 Health check: http://localhost:${port}/health`);
  console.log(`🧪 Test endpoint: http://localhost:${port}/test/conversation`);
  console.log(`\n⚠️  Make sure to configure your Twilio phone number to use the /voice/incoming webhook!`);
});

// Cleanup on shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, cleaning up...');
  conversationSessions.clear();
  process.exit(0);
});
