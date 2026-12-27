# BhashaBuddy Voice Lab

<p align="center">
  <img src="https://img.shields.io/badge/AI-Powered-8B5CF6?style=for-the-badge" alt="AI Powered" />
  <img src="https://img.shields.io/badge/Sarvam_AI-Integrated-06B6D4?style=for-the-badge" alt="Sarvam AI" />
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
</p>

<p align="center">
  <strong>Your AI-powered companion for confident English communication.</strong>
</p>

<p align="center">
  Practice English, improve speaking skills, learn grammar, and build confidence through AI-powered voice conversations.
</p>

---

## 📌 About the Project

**BhashaBuddy Voice Lab** is an AI-powered multilingual English learning platform designed to help learners improve their spoken English through interactive voice-based learning.

Built using Sarvam AI technologies, the platform combines speech recognition, AI-powered tutoring, and speech generation to deliver an engaging English learning experience.

Learners can communicate with an AI tutor, practice spoken English, receive feedback, generate quizzes, and experiment with AI-generated speech.

The goal is to make English learning more interactive, accessible, and practical.

---

## ✨ Features

### 🎙️ AI Voice Tutor

- Practice English through natural voice conversations.
- Convert spoken input into text.
- Receive AI-generated tutor responses.
- Listen to spoken tutor replies.
- Get grammar corrections and simple explanations.
- Practice everyday English conversations.

### 🗣️ Speech-to-Text (STT)

- Convert voice recordings into text.
- Powered by Sarvam Saaras v4.
- Supports configured Indian language options.
- Enables voice-based learning interactions.

### 🔊 Text-to-Speech (TTS)

- Generate speech from text.
- Integrated with Sarvam's latest TTS model.
- Listen to generated audio directly.
- Experiment with AI-powered speech generation.

### 🧪 Voice Lab

- Generate speech using custom text.
- Experiment with supported language settings.
- Listen to generated audio.
- Rate speech naturalness.
- Track evaluation request information.

### 📚 AI English Quiz

- Generate English quizzes using AI.
- Select topics and difficulty levels.
- Generate 5, 10, or 15 questions.
- Receive correct answers and explanations.
- Track quiz scores and performance.

### 📈 Learning History

- Track completed quizzes.
- Review previous voice conversations.
- View voice evaluation activities.
- Maintain recent learning activity.

### 📊 Learning Dashboard

- View learning activity statistics.
- Track quiz performance.
- Access learning modules.
- Navigate through the application.

---

## 🛠️ Technology Stack

### Frontend

<p>
  <img src="https://skillicons.dev/icons?i=nextjs,react,js,html,css" alt="Frontend technologies" />
</p>

- Next.js 16
- React 19
- JavaScript
- CSS
- React Icons

### Backend

<p>
  <img src="https://skillicons.dev/icons?i=nodejs,express" alt="Backend technologies" />
</p>

- Node.js
- Express.js
- REST APIs
- Multer
- Helmet
- CORS
- Express Rate Limit

### AI & Speech Technologies

- **Sarvam 105B:** AI tutor responses and quiz generation.
- **Sarvam Saaras v4:** Speech-to-Text.
- **Sarvam's latest TTS model:** Text-to-Speech.

### Development Tools

<p>
  <img src="https://skillicons.dev/icons?i=git,github,vscode" alt="Development tools" />
</p>

- Git
- GitHub
- Visual Studio Code
- npm
- PowerShell

---

## 🏗️ System Architecture

```text
                       USER
                         |
                         v
                NEXT.JS FRONTEND
                  localhost:3000
                         |
                         v
                 EXPRESS BACKEND
                  localhost:5000
                         |
             +-----------+-----------+
             |           |           |
             v           v           v
          AI CHAT      SPEECH      AI QUIZ
          SERVICE     SERVICE     SERVICE
             |           |           |
             +-----------+-----------+
                         |
                         v
                     SARVAM AI
                         |
             +-----------+-----------+
             |           |           |
             v           v           v
           CHAT         STT          TTS
           MODEL       MODEL        MODEL
                         |
                         v
                   USER RESPONSE
```

---

## 📁 Project Structure

```text
bhashabuddy-voice-lab/
│
├── backend/
│   │
│   ├── src/
│   │   │
│   │   ├── config/
│   │   │   └── env.js
│   │   │
│   │   ├── controllers/
│   │   │   ├── chat.controller.js
│   │   │   ├── speech.controller.js
│   │   │   ├── voice-lab.controller.js
│   │   │   └── quiz.controller.js
│   │   │
│   │   ├── middleware/
│   │   │   └── error.middleware.js
│   │   │
│   │   ├── routes/
│   │   │   ├── chat.routes.js
│   │   │   ├── speech.routes.js
│   │   │   ├── voice-lab.routes.js
│   │   │   └── quiz.routes.js
│   │   │
│   │   ├── services/
│   │   │   ├── chat.service.js
│   │   │   ├── evaluation.service.js
│   │   │   ├── sarvam-client.js
│   │   │   ├── speech.service.js
│   │   │   ├── translation.service.js
│   │   │   └── quiz.service.js
│   │   │
│   │   ├── utils/
│   │   │   └── audio.utils.js
│   │   │
│   │   └── server.js
│   │
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   │
│   ├── app/
│   │   │
│   │   ├── components/
│   │   │   └── AppShell.js
│   │   │
│   │   ├── lib/
│   │   │   └── history.js
│   │   │
│   │   ├── history/
│   │   │   └── page.js
│   │   │
│   │   ├── practice/
│   │   │   └── page.js
│   │   │
│   │   ├── tutor/
│   │   │   └── page.js
│   │   │
│   │   ├── voice-lab/
│   │   │   └── page.js
│   │   │
│   │   ├── globals.css
│   │   ├── layout.js
│   │   └── page.js
│   │
│   ├── public/
│   ├── .env.local.example
│   └── package.json
│
├── .gitignore
└── README.md
```

### 📂 Directory Description

| Directory                  | Description                            |
| -------------------------- | -------------------------------------- |
| `backend/src/config/`      | Application configuration              |
| `backend/src/controllers/` | Handles incoming API requests          |
| `backend/src/middleware/`  | Error handling and middleware          |
| `backend/src/routes/`      | Express API routes                     |
| `backend/src/services/`    | AI, speech, quiz, and evaluation logic |
| `backend/src/utils/`       | Reusable utility functions             |
| `frontend/app/components/` | Shared UI components                   |
| `frontend/app/lib/`        | Learning history utilities             |
| `frontend/app/history/`    | Learning activity history              |
| `frontend/app/practice/`   | AI-generated English quizzes           |
| `frontend/app/tutor/`      | AI voice tutor                         |
| `frontend/app/voice-lab/`  | Speech generation and evaluation       |

---

## 🚀 Getting Started

Follow these instructions to run the project locally.

### 📋 Prerequisites

Install the following:

- Node.js
- npm
- Git
- Sarvam AI API key

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/SRCarlo/bhashabuddy-voice-lab.git
```

```bash
cd bhashabuddy-voice-lab
```

### 2️⃣ Backend Setup

```powershell
cd backend
npm install
```

Create a `.env` file inside the backend folder.

```env
PORT=5000
CLIENT_URL=http://localhost:3000

SARVAM_API_KEY=your_sarvam_api_key
SARVAM_CHAT_MODEL=sarvam-105b

SARVAM_TTS_MODEL=your_enabled_tts_model
SARVAM_TTS_SPEAKER=your_enabled_speaker
```

**Important:** Use your authorized Sarvam AI credentials and enabled TTS configuration. Never upload your `.env` file or API key to GitHub.

### 3️⃣ Start Backend Server

```powershell
npm run dev
```

Backend URL:

`http://localhost:5000`

Health check:

`http://localhost:5000/api/health`

### 4️⃣ Frontend Setup

Open another terminal.

```powershell
cd frontend
npm install
```

Create `.env.local` inside the frontend folder.

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
```

### 5️⃣ Start Frontend Server

```powershell
npm run dev
```

Frontend URL:

`http://localhost:3000`

Open the URL in your browser to use BhashaBuddy Voice Lab.

---

## 🔌 API Documentation

Base URL:

`http://localhost:5000`

| Method | Endpoint                   | Description                 |
| ------ | -------------------------- | --------------------------- |
| GET    | `/api/health`              | Backend health check        |
| POST   | `/api/chat`                | AI tutor chat               |
| POST   | `/api/speech/transcribe`   | Speech-to-Text              |
| POST   | `/api/speech/speak`        | Text-to-Speech              |
| POST   | `/api/speech/conversation` | Voice-to-voice conversation |
| POST   | `/api/quiz/generate`       | AI quiz generation          |

### 📝 AI Quiz Request Example

**POST** `/api/quiz/generate`

Request body:

```json
{
  "topic": "Mixed",
  "difficulty": "Beginner",
  "count": 10
}
```

The API generates multiple-choice questions with answer indices and explanations.

---

## 🔐 Security

The application uses basic backend security practices:

- Environment variables for API credentials.
- Helmet security middleware.
- CORS configuration.
- API rate limiting.
- Audio upload size restrictions.
- Supported audio MIME type validation.
- Backend-mediated Sarvam API requests.

**Never expose your Sarvam API key in frontend code or public repositories.**

---

## 🔮 Future Improvements

- [ ] Personalized English learning paths.
- [ ] Advanced pronunciation feedback.
- [ ] Persistent user accounts.
- [ ] Cloud-based learning history.
- [ ] Detailed learning analytics.
- [ ] More interactive speaking exercises.
- [ ] Production deployment and monitoring.

---

## 🏆 Hackathon

**Built for Sarvam Year-End Hackathon 2026.**

BhashaBuddy Voice Lab explores how multilingual AI, speech recognition, and speech generation can make English learning more interactive and accessible.

---

## 👨‍💻 Author

**Shubham Raut**

<p>
  <a href="https://github.com/SRCarlo">
    <img src="https://img.shields.io/badge/GitHub-SRCarlo-181717?style=for-the-badge&logo=github" alt="GitHub Profile" />
  </a>
  <a href="https://github.com/SRCarlo/bhashabuddy-voice-lab">
    <img src="https://img.shields.io/badge/Repository-BhashaBuddy_Voice_Lab-8B5CF6?style=for-the-badge&logo=github" alt="GitHub Repository" />
  </a>
</p>

---

<p align="center">
  <strong>Learn. Speak. Improve. Repeat.</strong>
  <br />
  Made with passion for AI-powered language learning.
</p>