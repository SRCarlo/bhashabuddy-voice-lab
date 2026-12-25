# BhashaBuddy Voice Lab 🎙️

**A multilingual, voice-first AI English tutor powered by Sarvam AI.**

BhashaBuddy Voice Lab helps learners improve their spoken English through AI-powered conversations, speech recognition, and natural voice interactions.

## 🚀 Project Overview

BhashaBuddy is designed to make English learning more interactive and accessible.

Users can practice English, ask questions, receive grammar corrections, and eventually interact with an AI tutor using their voice.

The project also explores voice quality and naturalness using **Sarvam's latest TTS model**, accessed through the Sarvam Year-End Hackathon beta program.

## ✨ Planned Features

- 🤖 AI-powered English tutor
- 💬 Interactive English conversation practice
- 🌐 Multilingual learning support
- 🎤 Speech-to-Text (STT)
- 🔊 Text-to-Speech (TTS)
- ✍️ Grammar correction and sentence improvement
- 📚 Vocabulary explanations and examples
- 🧪 Voice Lab for evaluating generated speech
- 📊 Voice quality feedback and evaluation

*Features are being implemented incrementally.*

## 🛠️ Technology Stack

### Backend
- Node.js
- Express.js
- JavaScript (ES Modules)
- Sarvam AI API
- Multer
- Helmet
- CORS
- Express Rate Limit
- dotenv

### AI Services
- Sarvam Chat API
- Sarvam Speech-to-Text
- Sarvam's latest TTS model (private beta access)

### Frontend
- Next.js (planned)

## 📁 Project Structure

```text
bhashabuddy-voice-lab/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── env.js
│   │   │
│   │   ├── controllers/
│   │   │   ├── chat.controller.js
│   │   │   ├── speech.controller.js
│   │   │   └── voice-lab.controller.js
│   │   │
│   │   ├── middleware/
│   │   │   └── error.middleware.js
│   │   │
│   │   ├── routes/
│   │   │   ├── chat.routes.js
│   │   │   ├── speech.routes.js
│   │   │   └── voice-lab.routes.js
│   │   │
│   │   ├── services/
│   │   │   ├── chat.service.js
│   │   │   ├── evaluation.service.js
│   │   │   ├── sarvam-client.js
│   │   │   ├── speech.service.js
│   │   │   └── translation.service.js
│   │   │
│   │   ├── utils/
│   │   │   └── audio.utils.js
│   │   │
│   │   └── server.js
│   │
│   ├── .env.example
│   └── package.json
│
├── frontend/             # Planned
│
├── .gitignore
└── README.md
```

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/SRCarlo/bhashabuddy-voice-lab.git
cd bhashabuddy-voice-lab
```

### 2. Navigate to backend

```bash
cd backend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the `backend` folder.

Use the following structure:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

SARVAM_API_KEY=your_sarvam_api_key
SARVAM_CHAT_MODEL=your_chat_model
SARVAM_TTS_MODEL=your_private_beta_model
SARVAM_TTS_SPEAKER=your_configured_speaker
```

Replace the placeholder values with your authorized credentials and model configuration.

**Never commit your `.env` file or expose API keys and private beta documentation.**

### 5. Start the backend

```bash
npm run dev
```

Backend server:

```text
http://localhost:5000
```

## 🧪 API Testing

The chat endpoint is available at:

```http
POST /api/chat
```

Example PowerShell request:

```powershell
$body = @{
    message = "Explain the difference between Hello and Hi. Give me two examples."
    history = @()
} | ConvertTo-Json

$result = Invoke-RestMethod `
    -Uri "http://localhost:5000/api/chat" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body

$result.data.reply
```

## 🎯 Hackathon Track

**Track:** Beta Testers

**Event:** Sarvam Year-End Hackathon

**Project:** BhashaBuddy Voice Lab

The project explores practical applications of Sarvam's latest TTS model through multilingual English learning and voice interaction.

## 🗺️ Development Roadmap

- [x] Initialize project repository
- [x] Set up Express backend
- [x] Configure environment variables
- [x] Integrate Sarvam Chat API
- [x] Test AI English tutor response
- [ ] Implement Speech-to-Text
- [ ] Implement Text-to-Speech
- [ ] Build voice-based English practice
- [ ] Develop Voice Lab evaluation
- [ ] Build Next.js frontend
- [ ] Add conversation history
- [ ] Test and deploy the application

## 🔐 Security

- API keys are stored in environment variables.
- `.env` files are excluded from Git.
- Private beta documentation and model identifiers are not shared publicly.
- API requests are handled through the backend.

## 👨‍💻 Developer

**Shubham Raut**

GitHub: [@SRCarlo](https://github.com/SRCarlo)

Project: [BhashaBuddy Voice Lab](https://github.com/SRCarlo/bhashabuddy-voice-lab)

---

*Built with curiosity and powered by Sarvam AI.*