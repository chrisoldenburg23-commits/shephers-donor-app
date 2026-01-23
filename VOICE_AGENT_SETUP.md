# Shepherds College AI Voice Agent Setup Guide

This guide will help you set up the AI voice agent that can answer phone calls and provide information about Shepherds College using knowledge from the company website.

## Overview

The voice agent system includes:
- **Node.js/Express server** for handling webhooks
- **Twilio** for phone call management and speech-to-text
- **OpenAI GPT-4** for conversational AI responses
- **Knowledge base** with information about Shepherds College

## Prerequisites

Before you begin, you'll need:

1. **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
2. **Twilio account** - [Sign up here](https://www.twilio.com/try-twilio)
3. **OpenAI API key** - [Get one here](https://platform.openai.com/api-keys)
4. **Twilio phone number** - Purchase through Twilio console
5. **Public URL** for webhooks (use ngrok for development)

## Step 1: Install Dependencies

```bash
npm install
```

This will install all required packages:
- `express` - Web server framework
- `twilio` - Twilio SDK for voice calls
- `openai` - OpenAI API client
- `dotenv` - Environment variable management
- Plus additional utilities

## Step 2: Configure Environment Variables

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` and add your credentials:

```env
# OpenAI API Key
OPENAI_API_KEY=sk-your-actual-openai-key

# Twilio Credentials (from Twilio Console)
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your-actual-auth-token
TWILIO_PHONE_NUMBER=+1234567890

# Your office phone for transfers
OFFICE_PHONE=+1234567890
```

### Getting Your Credentials

**OpenAI API Key:**
1. Go to https://platform.openai.com/api-keys
2. Click "Create new secret key"
3. Copy the key and paste it in your `.env` file

**Twilio Credentials:**
1. Sign up at https://www.twilio.com/try-twilio
2. Go to Console Dashboard
3. Copy your Account SID and Auth Token
4. Purchase a phone number with Voice capabilities
5. Add all to your `.env` file

## Step 3: Set Up Public URL (for Development)

For local development, you need a public URL for Twilio webhooks. Use ngrok:

1. Download ngrok: https://ngrok.com/download
2. Start ngrok:
```bash
ngrok http 3000
```
3. Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`)

## Step 4: Configure Twilio Phone Number

1. Log into Twilio Console
2. Go to Phone Numbers → Manage → Active Numbers
3. Click on your phone number
4. Scroll to "Voice Configuration"
5. Set "A CALL COMES IN" webhook to:
   ```
   https://your-ngrok-url.ngrok.io/voice/incoming
   ```
   (Replace with your actual ngrok URL)
6. Set HTTP method to: `POST`
7. Click "Save"

## Step 5: Start the Server

```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

You should see:
```
🎙️  Shepherds College Voice Agent running on port 3000
📞 Webhook URL: http://your-domain.com/voice/incoming
🏥 Health check: http://localhost:3000/health
🧪 Test endpoint: http://localhost:3000/test/conversation
```

## Step 6: Test the Voice Agent

### Test via Phone Call

1. Call your Twilio phone number
2. You should hear: "Hello! Thank you for calling Shepherds College..."
3. Try asking questions like:
   - "What is Shepherds College?"
   - "What programs do you offer?"
   - "How can I apply?"
   - "What is the tuition?"
   - "How can I donate?"

### Test via API (Development)

```bash
curl -X POST http://localhost:3000/test/conversation \
  -H "Content-Type: application/json" \
  -d '{"message": "What programs do you offer?"}'
```

## Features

### Conversational AI
- Powered by GPT-4 Turbo
- Natural conversation flow
- Context-aware responses
- Maintains conversation history

### Voice Recognition
- Twilio's enhanced speech recognition
- Handles various accents and speech patterns
- Confidence scoring to ensure accuracy

### Call Management
- Automatic greeting
- Natural conversation flow
- Transfer to human representative option
- Graceful call ending
- Session cleanup

### Knowledge Base
- Comprehensive information about Shepherds College
- Programs and admissions
- Donor information
- FAQs
- Easily updatable via `knowledge-base.json`

## Customization

### Update Knowledge Base

Edit `knowledge-base.json` to add or modify information:

```json
{
  "organization": {
    "name": "Shepherds College",
    "mission": "Your updated mission statement..."
  },
  "faqs": [
    {
      "question": "New question?",
      "answer": "New answer..."
    }
  ]
}
```

Restart the server after making changes.

### Modify AI Behavior

Edit the system prompt in `server.js` (line 36-60) to change:
- Tone and personality
- Response length
- Specific instructions
- Call handling behavior

### Change Voice

In `server.js`, find instances of `voice: 'Polly.Joanna'` and change to:
- `Polly.Matthew` (male voice)
- `Polly.Salli` (female voice)
- See all options: https://www.twilio.com/docs/voice/twiml/say/text-speech#amazon-polly

## API Endpoints

### Twilio Webhooks (for Twilio only)
- `POST /voice/incoming` - Initial call handler
- `POST /voice/process` - Speech processing
- `POST /voice/transfer-complete` - Transfer completion
- `POST /voice/status` - Call status updates

### Public Endpoints
- `GET /health` - Health check
- `POST /test/conversation` - Test conversation (development)
- `GET /api/knowledge-base` - View knowledge base

## Production Deployment

### Option 1: Heroku

1. Create a Heroku app:
```bash
heroku create shepherds-voice-agent
```

2. Add environment variables:
```bash
heroku config:set OPENAI_API_KEY=your-key
heroku config:set TWILIO_ACCOUNT_SID=your-sid
# ... add all env vars
```

3. Deploy:
```bash
git push heroku main
```

4. Update Twilio webhook to: `https://shepherds-voice-agent.herokuapp.com/voice/incoming`

### Option 2: DigitalOcean/AWS/Azure

1. Deploy Node.js app to your preferred platform
2. Ensure the server is publicly accessible
3. Update Twilio webhooks with your public URL
4. Set environment variables in your hosting platform

### Option 3: Railway

1. Connect your GitHub repo to Railway
2. Add environment variables in Railway dashboard
3. Deploy automatically
4. Use Railway-provided URL for Twilio webhooks

## Monitoring and Logs

### Check Call Logs
```bash
# View console logs
npm start

# You'll see:
# - Incoming calls
# - User speech transcripts
# - AI responses
# - Call status updates
```

### Twilio Console
- View call history and recordings
- Check webhook delivery status
- Monitor usage and costs

### Health Check
```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "status": "healthy",
  "service": "Shepherds College Voice Agent",
  "timestamp": "2024-01-23T12:00:00.000Z",
  "activeSessions": 2
}
```

## Troubleshooting

### Issue: "OpenAI API error"
- Check your `OPENAI_API_KEY` is correct
- Verify you have API credits available
- Check OpenAI API status

### Issue: "Twilio webhook failed"
- Verify your public URL is accessible
- Check ngrok is running (for development)
- Verify webhook URL in Twilio console
- Check server logs for errors

### Issue: "No speech detected"
- Ensure you're speaking clearly
- Check phone connection quality
- Verify Twilio speech recognition is configured

### Issue: "Call doesn't connect"
- Verify Twilio phone number is configured
- Check webhook URL is correct
- Ensure server is running
- Check Twilio account balance

## Cost Estimates

### OpenAI (GPT-4 Turbo)
- ~$0.01 per call (based on average conversation)
- 100 calls/month ≈ $1/month

### Twilio
- Phone number: ~$1/month
- Incoming calls: $0.0085/minute
- Speech recognition: $0.02/minute
- 100 calls averaging 3 minutes: ~$7/month

**Total estimated cost: ~$10-15/month for moderate usage**

## Security Best Practices

1. **Never commit `.env` file** - It's in `.gitignore`
2. **Use strong API keys** - Rotate regularly
3. **Enable Twilio webhook authentication** - Verify requests are from Twilio
4. **Use HTTPS only** - Never use HTTP in production
5. **Monitor usage** - Set up alerts for unusual activity
6. **Limit API access** - Use environment-specific keys

## Updating the Knowledge Base

To keep information current:

1. Regularly review `knowledge-base.json`
2. Update with new programs, tuition, contact info
3. Add new FAQs based on common questions
4. Test changes via the test endpoint
5. Restart server to apply changes

## Support

For issues or questions:
- Check server logs: `npm start`
- Review Twilio debugger: https://console.twilio.com/monitor/debugger
- Check OpenAI status: https://status.openai.com/
- Review this documentation

## Next Steps

1. Customize the knowledge base with accurate Shepherds College information
2. Test thoroughly with various questions
3. Train staff on how calls are handled
4. Set up call forwarding for complex inquiries
5. Monitor and refine based on real conversations
6. Consider adding call recording for quality assurance
7. Add analytics to track common questions

## Advanced Features (Future Enhancements)

- Call recording and transcription
- Analytics dashboard
- Multi-language support
- Integration with CRM system
- Voicemail handling
- After-hours messaging
- Sentiment analysis
- Automatic follow-up emails
- Calendar integration for scheduling

---

**Need help?** Check the server logs, Twilio console, and ensure all environment variables are correctly set.
