# AI vs. AI Debate Simulator

A Node.js web application that simulates AI vs. AI debates using OpenRouter's free models. Watch artificial intelligences engage in compelling debates on any topic with real-time updates and interactive controls.

## Features

- 🤖 **AI vs. AI Debates**: Two AI participants with different personalities debate any topic
- 🎯 **Customizable Personalities**: Choose from various personality types (Scientist, Politician, Philosopher, etc.)
- 🧠 **Multiple AI Models**: Support for free OpenRouter models (Mistral, GPT-3.5, Claude, etc.)
- ⚡ **Real-time Updates**: Live debate streaming with Socket.io
- 🎮 **Interactive Controls**: Pause/Resume, inject audience messages, skip to verdict
- 👨‍⚖️ **AI Judge**: Automatic verdict generation after debate conclusion
- 📱 **Responsive Design**: Beautiful UI with Bootstrap and modern styling

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- OpenRouter API key (free tier available)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-vs-ai-debate-simulator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` and add your OpenRouter API key:
   ```
   OPENROUTER_API_KEY=your_openrouter_api_key_here
   PORT=3000
   NODE_ENV=development
   ```

4. **Get OpenRouter API Key**
   - Visit [OpenRouter](https://openrouter.ai/)
   - Sign up for a free account
   - Get your API key from the dashboard
   - Add it to your `.env` file

## Usage

1. **Start the application**
   ```bash
   npm start
   ```
   
   For development with auto-restart:
   ```bash
   npm run dev
   ```

2. **Access the application**
   - Open your browser and go to `http://localhost:3000`
   - Fill out the debate setup form:
     - **Debate Topic**: Enter any topic you want the AIs to debate
     - **Number of Rounds**: Choose 3, 5, 7, or 10 rounds
     - **AI Model**: Select from available free models
     - **AI #1 Personality**: Choose personality for the supporting side
     - **AI #2 Personality**: Choose personality for the opposing side
   - Click "Start Debate" to begin

3. **Watch the Debate**
   - The debate will start automatically with real-time updates
   - Use the control buttons to:
     - **Pause/Resume**: Temporarily stop or continue the debate
     - **Inject Message**: Add an audience message to influence the debate
     - **Skip to Verdict**: End the debate early and get the judge's verdict

## Supported AI Models

The application supports these free OpenRouter models:
- **Mistral 7B Instruct** (`mistralai/mistral-7b-instruct`)
- **GPT-3.5 Turbo** (`openai/gpt-3.5-turbo`)
- **Claude Instant v1** (`anthropic/claude-instant-v1`)
- **PaLM 2 Chat Bison** (`google/palm-2-chat-bison`)
- **Llama 2 7B Chat** (`meta-llama/llama-2-7b-chat`)
- **DialoGPT Medium** (`microsoft/dialo-gpt-medium`)

## Personality Types

Choose from these personality types for your AI debaters:
- Conservative Politician
- Liberal Activist
- Scientist
- Philosopher
- Business Executive
- Environmentalist
- Religious Leader
- Skeptic
- Optimist
- Pessimist
- Historian
- Futurist

## Architecture

- **Backend**: Node.js with Express (ES modules)
- **Frontend**: EJS templates with Bootstrap 5
- **Real-time**: Socket.io for live updates
- **AI Integration**: OpenRouter API for AI model access
- **Storage**: In-memory storage (no database required)

## File Structure

```
ai-vs-ai-debate-simulator/
├── app.js                 # Main Express application
├── package.json           # Dependencies and scripts
├── env.example           # Environment variables template
├── README.md             # This file
├── routes/
│   ├── index.js          # Home page routes
│   └── debate.js         # Debate logic and API endpoints
└── views/
    ├── index.ejs         # Home page with setup form
    ├── debate.ejs        # Debate page with chat interface
    └── error.ejs         # Error page template
```

## API Endpoints

- `GET /` - Home page with debate setup form
- `POST /debate/start` - Start a new debate
- `GET /debate/:id` - View specific debate
- `GET /debate/status/:id` - Get debate status
- `POST /debate/toggle-pause/:id` - Pause/Resume debate
- `POST /debate/inject-message/:id` - Inject audience message
- `POST /debate/skip-to-verdict/:id` - Skip to verdict

## Socket.io Events

- `new-message` - New message in debate
- `debate-update` - Debate state update (pause/resume)
- `debate-complete` - Debate finished
- `debate-error` - Error occurred

## Customization

### Adding New Models
Edit `routes/index.js` and add new models to the `freeModels` array:
```javascript
const freeModels = [
  // ... existing models
  { id: 'new-model-id', name: 'New Model Name' }
];
```

### Adding New Personalities
Edit `routes/index.js` and add new personalities to the `personalities` array:
```javascript
const personalities = [
  // ... existing personalities
  'New Personality Type'
];
```

### Styling
The application uses Bootstrap 5 with custom CSS. Modify the styles in the EJS templates to customize the appearance.

## Troubleshooting

### Common Issues

1. **"OpenRouter API key not configured"**
   - Make sure you've added your API key to the `.env` file
   - Verify the API key is valid in your OpenRouter dashboard

2. **"Failed to get AI response"**
   - Check your internet connection
   - Verify your OpenRouter API key has sufficient credits
   - Some models may have rate limits

3. **Socket.io connection issues**
   - Ensure the server is running
   - Check browser console for connection errors
   - Verify firewall settings aren't blocking the connection

### Debug Mode
Run the application in development mode for detailed logs:
```bash
NODE_ENV=development npm run dev
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Acknowledgments

- [OpenRouter](https://openrouter.ai/) for providing free AI model access
- [Socket.io](https://socket.io/) for real-time communication
- [Bootstrap](https://getbootstrap.com/) for the UI framework
- [Express.js](https://expressjs.com/) for the web framework

## Support

If you encounter any issues or have questions, please:
1. Check the troubleshooting section above
2. Review the OpenRouter documentation
3. Open an issue on the repository

---

**Enjoy watching AI debates! 🤖⚖️**
