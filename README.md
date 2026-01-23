# Shepherds College - Donor Prospecting Tool & AI Voice Agent

A comprehensive platform for Shepherds College that includes:
1. **Donor Prospecting Tool** - Interactive web-based CRM for managing donor relationships
2. **AI Voice Agent** - Intelligent phone system that answers calls and provides information about Shepherds College

## Features

### Donor Prospecting Tool
- 200+ verified donor prospects across 34 states
- Full contact details (phone, email, physical address)
- CRM tracking with notes, status updates, and follow-ups
- Interactive web interface built with React
- Real-time prospect management

### AI Voice Agent
- 24/7 automated phone answering system
- Natural conversation powered by OpenAI GPT-4
- Real-time speech recognition via Twilio
- Comprehensive knowledge base about Shepherds College
- Seamless transfer to human representatives
- Call session management and history

## Quick Start

### Donor Prospecting Tool
Simply open `index.html` in a web browser to use the donor prospecting tool.

### AI Voice Agent
See [VOICE_AGENT_SETUP.md](VOICE_AGENT_SETUP.md) for detailed setup instructions.

**Quick setup:**
```bash
# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your API keys

# Start the server
npm start
```

## Project Structure

```
shephers-donor-app/
├── index.html                 # Donor prospecting web app
├── server.js                  # Voice agent server
├── knowledge-base.json        # AI knowledge database
├── test-voice-agent.html      # Voice agent testing interface
├── package.json               # Node.js dependencies
├── .env.example               # Environment variables template
├── VOICE_AGENT_SETUP.md       # Detailed setup guide
└── README.md                  # This file
```

## Technologies

### Donor Tool
- React 17
- Tailwind CSS
- Vanilla JavaScript

### Voice Agent
- Node.js & Express
- Twilio (voice calls & speech recognition)
- OpenAI GPT-4 Turbo (conversational AI)
- RESTful API architecture

## Documentation

- **Voice Agent Setup**: See [VOICE_AGENT_SETUP.md](VOICE_AGENT_SETUP.md)
- **API Documentation**: Available in server.js comments
- **Knowledge Base**: See knowledge-base.json for content structure

## Requirements

### Donor Tool
- Modern web browser
- No installation required

### Voice Agent
- Node.js 18+
- Twilio account (free trial available)
- OpenAI API key
- Public URL for webhooks (ngrok for development)

## About Shepherds College

Shepherds College provides post-secondary education for young adults with intellectual and developmental disabilities, focusing on:
- Independent living skills
- Vocational training
- Social and communication development
- Spiritual growth
- Life skills education

Visit [www.shepherdscollege.edu](https://www.shepherdscollege.edu) for more information.

## Support

For questions or issues:
1. Check the [VOICE_AGENT_SETUP.md](VOICE_AGENT_SETUP.md) troubleshooting section
2. Review server logs
3. Check Twilio debugger console

## License

MIT
