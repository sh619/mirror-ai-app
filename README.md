# 🔮 Mirror AI - Digital Luxury Beauty Analysis App

> AI-powered beauty analysis and makeup recommendations with a premium digital experience

## 🏗️ Project Structure

```
mirror-ai/
├── backend/          # FastAPI + Gemini Vision API
│   ├── app/
│   │   ├── main.py
│   │   ├── routes/
│   │   └── services/
│   ├── requirements.txt
│   └── Dockerfile
│
└── frontend/         # React Native App
    ├── src/
    │   ├── screens/
    │   ├── components/
    │   └── styles/
    ├── ios/
    ├── android/
    └── package.json
```

## ✨ Features

- 🎯 **Face Analysis** - AI-powered facial feature detection and classification
- 💄 **Tool Recognition** - Smart makeup tool identification and inventory
- 🎨 **Color Analysis** - Personalized undertone and color recommendations
- 📱 **Native Mobile** - iOS & Android support with smooth animations
- 🪟 **Glassmorphism UI** - Premium design with blur effects and gradients

## 🚀 Quick Start

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend Setup

```bash
cd frontend
npm install
cd ios && pod install && cd ..
npx react-native run-ios
```

## 🎨 Design System

- **Primary Color**: `#ec1380` (Digital Luxury Pink)
- **Background**: `#221019` (Deep Dark)
- **Typography**: Space Grotesk
- **Effects**: Glassmorphism, AI Scanner Overlays

## 📱 App Flow

```
Welcome Screen → Face Capture → AI Analysis → Semantic Audit → Results
```

## 🔧 Tech Stack

**Backend:**
- FastAPI (Python)
- Gemini Vision API
- Docker support

**Frontend:**
- React Native
- TypeScript
- React Native Reanimated
- BlurView for glassmorphism

## 🌟 Screenshots

*Coming soon - beautiful AI-powered beauty analysis interface*

---

Built for the future of personalized beauty technology ✨