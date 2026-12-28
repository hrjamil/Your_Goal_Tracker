# AI/ML Routine Tracker (with Interactive Panda Companion)

An intuitive, local-first web application designed for students following the **Apna College 5-Month AI/ML Job-Ready Plan**.

---

## 📁 Project Structure

```
AI-ML-Routine-Tracker/
├── index.html              # Main HTML markup & structure (with inline vector panda for 100% offline file:/// compatibility)
├── css/
│   └── styles.css          # 30% liquid glass styling, themes, centered duration & responsiveness
├── js/
│   ├── app.js              # Application routine logic, statistics, calendar & persistence
│   └── panda-tracking.js   # Cursor tracking, 3D head tilt, natural blinking & breathing engine
├── assets/
│   ├── bamboo-forest-bg.jpg# Sunlit bamboo forest backdrop
│   ├── panda.svg           # Original vector panda mascot (sitting behind bamboo ledge)
│   └── bamboo.svg          # Serene bamboo vector artwork
└── README.md               # Documentation & setup guide
```

---

## ⚡ Features

1. **Daily Routine Tracker**: 
   - 19 scheduled activities for Saturday–Thursday.
   - 11 scheduled activities for Friday (weekly off & revision day).
   - Centered duration indicator aligned seamlessly with the row.
2. **Current Activity Indicator**:
   - Real-time pulse indicator (`● NOW`) highlighting ongoing tasks.
3. **Weekly Progress Rings**:
   - Conic-gradient circular completion meters for every day of the week.
4. **Streak & Consistency Metrics**:
   - Tracks ongoing streak, personal best streak, and productive days (70%+ target).
5. **Interactive Monthly Calendar**:
   - Visual completion heat-map (Green for 70%+, Amber for 1–69%, Neutral for none).
6. **Custom Columns & Row Customization**:
   - Add new custom columns (e.g. Difficulty, Resource Link).
   - Reorder tasks with Up/Down buttons, add rows, or edit times.
7. **Daily Journaling / Notes**:
   - Integrated "Wins, doubts, what to improve tomorrow" textarea with instant auto-save feedback.
8. **100% Local & Private**:
   - No backend, no telemetry, no cookies. Stored purely in browser `localStorage` under key `aiml-routine-v1`.

---

## 🚀 How to Run Locally

1. Open `index.html` directly in any modern web browser (Google Chrome, Microsoft Edge, Safari, Mozilla Firefox).
2. No installation, `npm`, or build step required.
