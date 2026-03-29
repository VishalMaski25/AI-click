# 🎨 AI Clipart Generator

Transform your photos into stunning clipart-style art using AI. Choose from 5 unique visual styles and generate them all at once!

![Platform](https://img.shields.io/badge/Platform-Android-green)
![React Native](https://img.shields.io/badge/React%20Native-Expo-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## 📱 Download APK

**[Download APK from Google Drive](YOUR_DRIVE_LINK_HERE)**

## 🎬 Screen Recording

**[Watch Demo on Google Drive](YOUR_RECORDING_LINK_HERE)**

## ✨ Features

### Core
- 📸 **Image Upload** - Camera or gallery with automatic compression
- 🎨 **5 Art Styles** - Cartoon, Flat Illustration, Anime, Pixel Art, Sketch
- ⚡ **Batch Generation** - Generate all styles simultaneously
- 💾 **Download/Share** - Save to gallery or share via native share sheet
- 👁️ **Before/After** - Hold-to-compare with original image

### Bonus Features
- ✏️ Custom prompt editor
- 🎚️ Style intensity control
- 📋 Generation history
- 🔄 Per-style retry on failure
- 📥 Batch download all results

## 🏗️ Architecture

```
ai-clipart/
├── App.js                    # Entry point
├── src/
│   ├── screens/              # 6 screen components
│   │   ├── HomeScreen.js     # Landing with hero animation
│   │   ├── UploadScreen.js   # Camera/gallery picker
│   │   ├── StyleSelectScreen.js  # Style grid + controls
│   │   ├── GenerateScreen.js # Batch generation + progress
│   │   ├── ResultsScreen.js  # Gallery of results
│   │   └── PreviewScreen.js  # Full-screen preview
│   ├── components/           # Reusable UI components
│   │   ├── GradientButton.js
│   │   ├── Header.js
│   │   ├── ResultCard.js
│   │   ├── SkeletonLoader.js
│   │   └── StyleCard.js
│   ├── navigation/           # React Navigation setup
│   ├── services/             # API layer
│   ├── store/                # Zustand state management
│   ├── theme/                # Design tokens
│   └── utils/                # Image processing helpers
├── server/                   # Express backend proxy
│   ├── server.js             # API proxy with rate limiting
│   └── .env.example          # Environment template
└── README.md
```

## 🛠️ Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Mobile | React Native (Expo) | Fast development, EAS builds for APK |
| Navigation | React Navigation | Industry standard |
| State | Zustand | Lightweight, simple API |
| Image Processing | expo-image-manipulator | Client-side compression |
| AI Backend | Stability AI (SDXL) | Quality image-to-image generation |
| Backend Proxy | Express.js | API key security, rate limiting |
| Security | Helmet + express-rate-limit | Production-ready security |

## 🚀 Setup

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Android device or emulator
- Stability AI API key ([get one here](https://platform.stability.ai/))

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/ai-clipart-generator.git
cd ai-clipart-generator/ai-clipart
npm install
```

### 2. Backend Setup

```bash
cd server
npm install
cp .env.example .env
# Edit .env and add your STABILITY_API_KEY
```

### 3. Run Backend

```bash
cd server
npm start
# Server runs on http://localhost:3001
```

### 4. Configure API URL

In `src/services/apiService.js`, update `API_BASE_URL`:
- **Local dev (emulator):** `http://10.0.2.2:3001`
- **Local dev (device):** `http://YOUR_LOCAL_IP:3001`
- **Production:** Your deployed backend URL

### 5. Run App

```bash
npx expo start
# Press 'a' for Android
```

### 6. Build APK

```bash
npx expo install expo-dev-client
eas build -p android --profile preview
```

## 🎯 Tech Decisions & Tradeoffs

### Why Expo over bare React Native?
- **Faster development** with managed workflow
- **EAS Build** for easy APK generation without Android Studio
- Built-in modules for camera, media library, sharing

### Why Stability AI?
- **Image-to-image** capability (not just text-to-image)
- **Consistent quality** for clipart-style transformations
- **Reasonable pricing** with free tier available

### Why Zustand over Redux?
- **Less boilerplate** - no actions, reducers, dispatch
- **Simpler mental model** for this app's complexity
- **Better performance** with selective subscriptions

### Why Backend Proxy?
- **API key security** - keys never touch client code
- **Rate limiting** - prevents abuse (10 req/min per IP)
- **Input validation** - sanitize before forwarding to AI

### Tradeoffs Made
1. **Expo vs bare RN** - Limited native module access, but faster development
2. **Single AI provider** - Could add fallback providers for reliability
3. **No offline caching** - Results cached in memory, not persisted
4. **No user auth** - Simplified for time; would add for production

## 🔒 Security

- ✅ API keys stored server-side only (`.env`)
- ✅ Rate limiting (10 requests/minute per IP)
- ✅ Input validation (image size, prompt length)
- ✅ Helmet security headers
- ✅ CORS configured
- ✅ No exposed secrets in client code

## 📊 Performance

- ⚡ First meaningful UI < 1 second
- 🔄 Non-blocking async generation
- 📉 Client-side image compression (< 1MB uploads)
- 🎞️ Smooth animations via `useNativeDriver`
- 💤 Skeleton loaders instead of blank states

## 📄 License

MIT License
