# 📚 StudyMate — AI Study Assistant

> A modern, feature-rich web application designed to supercharge your learning with AI-powered presentation generation, AI quiz generation, Pomodoro focus tracking, interactive flashcards, task management, and smart note-taking.

---

## 🔗 Submission & Evaluation Links

- **Live Web App (Vercel)**: [https://studymate-ai-assistant.vercel.app](https://studymate-ai-assistant.vercel.app)
- **Live Web App (GitHub Pages)**: [https://abhi7126.github.io/study-assistant/](https://abhi7126.github.io/study-assistant/)
- **GitHub Repository**: [https://github.com/ABHI7126/study-assistant](https://github.com/ABHI7126/study-assistant)

### 📋 Student & Project Details
- **Student Name**: Abhi (ABHI7126)
- **Project Name**: StudyMate — AI-Powered Study Assistant
- **Primary Tech Stack**: HTML5, Vanilla CSS3, JavaScript (ES6+), Google Gemini API, PptxGenJS, Vercel

---

## ✨ Features & Capabilities

### 1. 📊 AI Presentation (PPT) Generator
- **Topic-Based Generation**: Enter any subject (e.g. *Photosynthesis*, *Machine Learning*, *World War II*).
- **Customizable Options**:
  - Slide Count (5, 8, 10, 12 slides)
  - Themes (Professional Navy & Gold, Academic Green, Dark Mode, Vibrant Purple, Minimal White)
  - Detail Level (Brief, Standard, Detailed) and Target Audience
- **Live Preview & Download**: Interactive in-browser slide preview with direct export to an editable `.pptx` PowerPoint file.

### 2. 🧠 AI Quiz Generator
- **Topic-to-Quiz**: Generates custom practice quizzes for any topic on demand using Gemini AI.
- **Flexible Settings**:
  - Question Counts (5 to 20 questions)
  - Difficulty Levels (Easy, Medium, Hard, Mixed)
  - Format Types (Multiple Choice, True/False, Mixed)
  - Per-Question Timer options
- **Instant Feedback**: Real-time answer validation, score percentage breakdown, and detailed explanations for every question.

### 3. ⏱️ Pomodoro Focus Timer
- **Modes**: Focus Time (25 min), Short Break (5 min), Long Break (15 min).
- **Interactive SVG Ring**: Visual countdown ring that updates smoothly in real time.
- **Session Progress Tracking**: Automatic session dot counters (4 focus sessions trigger a long break).
- **Customization**: Adjustable durations and toggleable audio bell alerts.

### 4. 🃏 Flashcard Decks & Spaced Review
- **Deck Management**: Organize cards into multiple custom subject decks.
- **Interactive 3D Flip**: Tap or click to reveal answers with smooth CSS 3D transforms.
- **Study Mode**: Memory rating system (Missed, Hard, Got It) with progress tracking.

### 5. ✅ Study Task Manager
- **Task Organization**: Categorize by Subject (Math, Science, CS, History, etc.) and Priority (🔴 High, 🟡 Medium, 🟢 Low).
- **Filters**: View All, Active, Completed, or High Priority tasks.

### 6. 📝 Note-Taking System
- **Rich Editor**: Multi-note sidebar with live search filtering.
- **Color Coding**: Organize notes with custom color tags.
- **Auto-Save**: Automatic debounced background saving to local storage.

### 7. 🎨 Human-Centered Responsive UI
- **Modern Aesthetics**: Built with a sleek dark-mode theme, glassmorphism accents, and intuitive typography.
- **Mobile First**: Full mobile drawer navigation menu and responsive grid layouts.
- **Persistence**: Built-in `localStorage` integration keeps stats, notes, tasks, and flashcards saved across sessions.

---

## ⚡ Deployment Options

### Deploying to Vercel

#### Option A: Via Vercel Dashboard (Recommended)
1. Push your code to GitHub (`git push origin main`).
2. Go to [Vercel Dashboard](https://vercel.com/new).
3. Click **Import Repository** and select `ABHI7126/study-assistant`.
4. Click **Deploy**! Vercel will automatically detect `vercel.json` and deploy your app instantly.

#### Option B: Via Vercel CLI
```bash
npx vercel
```
Follow the interactive prompts to log in and deploy directly from your terminal.

---

## 📄 License
This project is created for educational and evaluation purposes.
