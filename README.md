 
# BhashaBuddy Voice Lab

<p align="center">
  <img src="https://img.shields.io/badge/AI-Powered-8A2BE2?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Sarvam%20AI-Integrated-0066CC?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Next.js-16.5.3-black?style=for-the-badge&logo=next.js" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=node.js&logoColor=white" />
</p>

<p align="center">
  <b>An AI-powered multilingual English learning platform with real-time voice interaction, speech recognition, pronunciation practice, and intelligent feedback.</b>
</p>

<p align="center">
  <a href="https://bhashabuddy-voice-lab.vercel.app/">Live Application</a> •
  <a href="https://github.com/SRCarlo/bhashabuddy-voice-lab">GitHub Repository</a> •
  <a href="https://bhashabuddy-backend-y8we.onrender.com/api/health">Backend API</a>
</p>

---

## About the Project

**BhashaBuddy Voice Lab** is an AI-powered language learning platform designed to help users improve their spoken English through natural voice conversations and interactive learning experiences.

The platform integrates Sarvam AI technologies to provide speech-to-text transcription, AI-powered English tutoring, and text-to-speech generation.

It focuses on making English learning more accessible, interactive, and practical, especially for users who prefer learning through their native languages.

## Key Features

### AI Voice Tutor
- Interact with an AI-powered English tutor.
- Practice conversational English.
- Receive grammar corrections.
- Get explanations and examples.
- Improve everyday communication skills.

### Speech Recognition
- Record your voice.
- Convert speech into text.
- View recognized speech.
- Practice speaking and sentence formation.

### AI Voice Generation
- Convert tutor responses into speech.
- Listen to generated voice responses.
- Experience natural voice-based learning.

### Voice Lab
- Explore AI-generated voice experiences.
- Work with speech samples.
- Evaluate voice output and provide feedback.

### English Practice & Quiz
- Generate AI-powered English quizzes.
- Choose topics and difficulty levels.
- Answer interactive questions.
- Submit answers and view your results.

### Learning History
- Review previous learning activity.
- Track your practice sessions.
- Revisit your learning progress.

## Technology Stack

### Frontend

<p>
  <img src="https://skillicons.dev/icons?i=nextjs,react,js,tailwind,html,css" />
</p>

- Next.js 16
- React 19
- JavaScript
- Tailwind CSS
- React Icons

### Backend

<p>
  <img src="https://skillicons.dev/icons?i=nodejs,express" />
</p>

- Node.js
- Express.js
- REST APIs
- Multer
- Helmet
- CORS
- Express Rate Limit

### AI Integration

- Sarvam AI – AI-powered language and speech capabilities.
- Sarvam 105B – AI tutor chat model.
- Saaras v4 – Speech-to-text.
- Sarvam TTS – Text-to-speech, including beta model integration.

### Deployment

<p>
  <img src="https://skillicons.dev/icons?i=vercel,github" />
</p>

- Vercel – Frontend hosting.
- Render – Backend hosting.
- GitHub – Source code management.

## System Architecture

```text
                 USER
                  |
                  v
          NEXT.JS FRONTEND
          (Vercel Deployment)
                  |
                  | REST API
                  v
          EXPRESS.JS BACKEND
          (Render Deployment)
                  |
          +-------+--------+
          |       |        |
          v       v        v
       CHAT     SPEECH    QUIZ
       API       API       API
          |       |
          v       v
              SARVAM AI
                  |
        +---------+---------+
        |         |         |
        v         v         v
      CHAT      STT        TTS
    105B      SAARAS      SARVAM
```

## Project Structure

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
│   │   │   ├── quiz.controller.js
│   │   │   ├── speech.controller.js
│   │   │   └── voice-lab.controller.js
│   │   │
│   │   ├── middleware/
│   │   │   └── error.middleware.js
│   │   │
│   │   ├── routes/
│   │   │   ├── chat.routes.js
│   │   │   ├── quiz.routes.js
│   │   │   ├── speech.routes.js
│   │   │   └── voice-lab.routes.js
│   │   │
│   │   ├── services/
│   │   │   ├── chat.service.js
│   │   │   ├── evaluation.service.js
│   │   │   ├── quiz.service.js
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
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── app/
│   │   ├── components/
│   │   ├── history/
│   │   ├── practice/
│   │   ├── tutor/
│   │   ├── voice-lab/
│   │   ├── globals.css
│   │   ├── layout.js
│   │   └── page.js
│   │
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

## Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- Sarvam AI API key

### 1. Clone the Repository

```bash
git clone https://github.com/SRCarlo/bhashabuddy-voice-lab.git

cd bhashabuddy-voice-lab
```

### 2. Backend Setup

```bash
cd backend

npm install
```

Create a `.env` file inside the backend folder.

Use `.env.example` as a reference.

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000

SARVAM_API_KEY=your_sarvam_api_key
SARVAM_CHAT_MODEL=sarvam-105b
SARVAM_TTS_MODEL=
SARVAM_TTS_SPEAKER=
```

Add your actual Sarvam API key locally. Never commit your `.env` file.

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend

npm install
```

Create a `.env.local` file inside the frontend folder.

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:3000
```

## API Endpoints

Base URL:

```text
http://localhost:5000
```

| Method | Endpoint                   | Description           |
| ------ | -------------------------- | --------------------- |
| GET    | `/api/health`              | Backend health check  |
| POST   | `/api/chat`                | AI tutor chat         |
| POST   | `/api/speech/transcribe`   | Speech-to-text        |
| POST   | `/api/speech/speak`        | Text-to-speech        |
| POST   | `/api/speech/conversation` | Voice conversation    |
| POST   | `/api/quiz/generate`       | Generate English quiz |

### Health Check Example

```http
GET /api/health
```

Example response:

```json
{
  "success": true,
  "application": "BhashaBuddy Voice Lab",
  "status": "running"
}
```

## Security

The backend includes several security measures:

- Helmet security headers.
- CORS configuration.
- Express rate limiting.
- Request body size limits.
- Audio upload size and MIME type validation.
- Centralized error handling.
- Environment-based API key management.

The Sarvam API key is stored on the backend and is never required in the frontend.

## Deployment

### Frontend – Vercel

Live application:

https://bhashabuddy-voice-lab.vercel.app/

Required environment variable:

```env
NEXT_PUBLIC_API_BASE_URL=https://bhashabuddy-backend-y8we.onrender.com
```

### Backend – Render

Backend URL:

https://bhashabuddy-backend-y8we.onrender.com

Health endpoint:

https://bhashabuddy-backend-y8we.onrender.com/api/health

Required environment variables:

```env
PORT=5000
NODE_ENV=production
CLIENT_URL=https://bhashabuddy-voice-lab.vercel.app

SARVAM_API_KEY=your_sarvam_api_key
SARVAM_CHAT_MODEL=sarvam-105b
SARVAM_TTS_MODEL=your_configured_model
SARVAM_TTS_SPEAKER=your_configured_speaker
```

Configure actual credentials and supported model settings in the Render dashboard. Do not publish private beta identifiers or credentials.

## Project Goals

- Make English speaking practice accessible through AI.
- Provide interactive voice-based learning.
- Help learners improve grammar and sentence formation.
- Support multilingual explanations.
- Explore modern AI speech technologies.
- Build practical applications using Generative AI.

## Future Improvements

- Personalized learning recommendations.
- More language support.
- Advanced pronunciation feedback.
- Detailed learning analytics.
- Expanded voice evaluation capabilities.
- Improved conversation memory and progress tracking.

## Hackathon Project

Built for the **Sarvam Year-End Hackathon 2026**.

The project explores how modern Indian AI technologies can make language learning more interactive and accessible.

## Author

**Shubham Raut**

- GitHub: [@SRCarlo](https://github.com/SRCarlo)
- Project: [BhashaBuddy Voice Lab](https://github.com/SRCarlo/bhashabuddy-voice-lab)

---

<p align="center">
  <b>Built with ❤️ using JavaScript, Next.js, Node.js, and Sarvam AI.</b>
</p>

<p align="center">
  ⭐ If you find this project interesting, consider giving the repository a star!
</p>
