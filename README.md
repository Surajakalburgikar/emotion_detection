# Sentiments - Emotion Detection App

A minimalist emotion detection application built with React, Express, and Gemini AI. It also features a robust local keyword-based fallback for environments with restricted API access.

## Features

- **Hybrid Intelligence**: Uses a prioritized chain of AI models (Gemini 3.1 Flash Lite, Gemma 4 31B, Gemini 1.5 Flash) for high-accuracy analysis with automatic fallback.
- **Local Fallback**: Implements a sophisticated keyword-based analysis engine if no cloud models are available.
- **Minimalist Design**: A clean, dark-themed interface built with Tailwind CSS and Framer Motion.
- **History Tracking**: Keeps a local record of your emotional scans using SQLite.
- **Privacy First**: Choose between Cloud (Gemini) or Local analysis.

### Supported Emotions

The system is trained to detect seven core emotional states:
- **Happiness**: Joy, excitement, and positivity.
- **Sadness**: Grief, sorrow, and low energy.
- **Anger**: Frustration, rage, and annoyance.
- **Fear**: Anxiety, worry, and apprehension.
- **Surprise**: Shock, wonder, and amazement.
- **Disgust**: Revulsion and strong dislike.
- **Neutral**: Calm and stable states.

### System Architecture

The application follows a modular architecture for better maintainability:

- **`/server`**: 
  - `ai.ts`: Manages the cloud model fallback chain (Gemini/Gemma).
  - `ml.ts`: Handles local NLP using Transformers.js and keyword fallbacks.
  - `db.ts`: SQLite database connection and migrations.
  - `routes.ts`: Express API endpoints.
  - `schemas.ts`: Zod validation and TypeScript types.
- **`/src`**:
  - `components/`: Modular React components (Sidebar, Modals, Results).
  - `services/`: API client services.
  - `types.ts` & `constants.ts`: Shared definitions and configuration.

### ML Engine Details

- **Cloud Mode**: Uses Gemini 3.1 Flash Lite. Requires an API key. 
- **Local (Model) Mode**: Uses `distilbert-base-uncased-emotion`. The first time you use this, the model will download automatically if internet is available. **No manual training required.**
- **Local (Fallback) Mode**: If the ML model cannot be downloaded (e.g., restricted network), the app uses a sophisticated keyword-based engine.

## Tech Stack

- **Frontend**: React (Vite), Tailwind CSS, Framer Motion, Lucide React.
- **Backend**: Node.js, Express, tsx.
- **AI/ML**: Google Generative AI (@google/genai), Transformers.js (@xenova/transformers).
- **Database**: SQLite (better-sqlite3).

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- A Google Gemini API Key (Optional but recommended for best results)

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd sentiments
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory and add your Gemini API Key:

```env
GEMINI_API_KEY=your_actual_api_key_here
```

See `.env.example` for reference.

### 4. Run the development server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### 5. Build for production

```bash
npm run build
npm start
```

## How it works

The app allows you to switch between **Hybrid**, **Cloud**, and **Local** modes. 

- **Hybrid**: Tries to use the Gemini API first. If it fails (quota, network, etc.), it automatically falls back to the local keyword matching engine.
- **Cloud**: Exclusively uses the Gemini API.
- **Local**: Runs a private analysis entirely within the server environment using a sophisticated keyword-based classifier.

## Licenses

This project uses several open-source libraries. Please check `package.json` for details.
