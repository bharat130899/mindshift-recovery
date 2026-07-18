# MindShift 🧠 - GenAI Habit-Breaking & Addiction Recovery Coach

MindShift is a premium, client-side, GenAI-powered web application designed to help users break bad habits and overcome addictions (such as excessive screen time, sugar cravings, smoking, or compulsive spending). 

Built for the **Google Build with AI - PromptWars Hackathon**, MindShift leverages Cognitive Behavioral Therapy (CBT) techniques, real-time contextual nudges, dynamic progress streaks, financial/time savings metrics, and a crisis panic helper ("Urge Surfer").

---

## ✨ Features

1. **Adaptive CBT AI Coach**: A responsive conversational coach that acts as an expert CBT therapist. Users select their emotional state (Calm, Stressed, Anxious, Bored, Tempted, Motivated), and the AI therapist tailors its dialogue, tone, and guidance accordingly.
2. **Real-Time Intelligent Nudges**: Changing the craving slider (1-10) or situational trigger (Boredom, Stress, Social pressure, Fatigue, Loneliness) immediately fires a context-aware coping nudge to help users resist the urge in the moment.
3. **Streak & Savings Dashboard**: Tracks consecutive clean days, calculating estimated money saved (e.g. tobacco costs) and recovery hours saved (e.g. screen time) in real-time.
4. **Visual Log Grid**: A weekly matrix showing logged states (Clean vs. Setback) using a clear color-coded layout.
5. **Urge Surfer Grounding (Crisis Mode)**: A full-screen overlay for moments of high craving. Features:
   - A visual, expanding/contracting **breathing circle guide** (Inhale, Hold, Exhale).
   - Dynamic AI-generated sensory grounding steps based on the target habit.
6. **Robust Escaping & Security**: Custom HTML sanitization middleware (`escapeHTML`) implemented to block Cross-Site Scripting (XSS) attacks on chat boxes and logging fields.
7. **Strict Accessibility (A11y)**: Built with proper semantic HTML5 tags, full ARIA roles, assistive live labels, keyboard focus-visible outlines, and support for high-contrast dark/light modes.
8. **Dual-Mode API Integration**:
   - **Live AI Mode**: Connected directly to Google's **Gemini 1.5 Flash API** using client-side fetch calls (saving API Keys to secure LocalStorage).
   - **Offline Heuristics Engine**: High-fidelity rule-based text generator to keep the page completely responsive and interactive even when no API Key is provided.

---

## 🛠️ Technology Stack

- **Structure**: Semantic HTML5 & WAI-ARIA landmarks.
- **Styling**: Vanilla CSS3 Custom Variables (glowing shadows, CSS grid/flexbox, keyframes, transitions).
- **Core Controller**: Vanilla JS ES Modules (State management, event routing, LocalStorage sync).
- **Icons & Typography**: FontAwesome & Google Fonts (Outfit).
- **AI Core**: Gemini 1.5 Flash API.
- **Testing Harness**: Jest (ES Module test suite).

---

## 🧪 Testing Suite (Target: 100/100 Testing Score)

MindShift includes a comprehensive unit testing suite using **Jest** to ensure all logic (streak, metrics, date format, and HTML escaping) works perfectly and securely.

### How to Run Tests:
1. Initialize the project dependencies:
   ```bash
   npm install
   ```
2. Run the test suite:
   ```bash
   npm test
   ```

*The suite will run Jest in ES Modules mode and print the test coverage report.*

---

## 🚀 How to Run Locally

1. Open your terminal inside the project directory:
   ```bash
   cd "C:\Users\bharat\Downloads\GenAi Promptwars"
   ```
2. Start a local server:
   - Using Python:
     ```bash
     python -m http.server 8000
     ```
   - Using Node:
     ```bash
     npx serve
     ```
3. Open your browser and navigate to `http://localhost:8000` (or the port specified).

---

## ⚙️ Live Gemini API Key Config

To enable live AI generation:
1. Open the application.
2. Click the sliders/settings icon at the top right header.
3. Input your **Gemini API Key** and click **Save Key**.
4. The badge will switch to **Live AI Active**. The coach, nudges, and grounding instructions will now fetch live, dynamic responses from the Gemini API.
