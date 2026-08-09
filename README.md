**# 🚀 PrepPulse — AI-Powered Adaptive Learning Roadmap**

PrepPulse is a modern **\*\*AI-powered learning roadmap platform\*\*** built for students preparing for technical careers, interviews, and competitive programming.

It combines structured learning roadmaps with Gemini-powered features that personalize studying based on the learner's progress and quiz performance.

**---**

**## ✨ Features**

**### 🗺️ Adaptive Learning Roadmaps**
\- Structured hierarchy: **\*\*Goal → Module → Topic → Subtopic\*\***
\- Built-in roadmap for:
  - **\*\*Java Backend Developer\*\***
  - **\*\*Data Structures & Algorithms (DSA)\*\***
\- Expandable modules and topics
\- Individual subtopic completion tracking
\- Progress bars for modules and the complete roadmap
\- Roadmap-specific progress instead of one common progress system

**### 🤖 AI Study Plan — High Priority Feature**
Generate a personalized study plan using Gemini.

The user selects:
\- Number of days
\- Hours per day
\- Current level:
  - Beginner
  - Intermediate
  - Advanced

The AI considers completed subtopics and generates a day-by-day plan with:
\- Daily focus
\- Tasks
\- Estimated time
\- Personalized learning sequence

**### 📝 AI Notes / Explain Topic**
For any topic or subtopic, users can ask Gemini to explain the concept.

The generated explanation is designed to include:
\- Beginner-friendly explanation
\- Examples
\- Common mistakes
\- Quick recap

AI-generated content is rendered using a lightweight custom Markdown renderer.

**### 🧠 AI Revision Mode**
Revision mode uses the user's previous quiz performance to identify weak areas.

It:
1\. Finds weak topics from quiz history
2\. Generates revision questions using Gemini
3\. Lets the user complete a focused revision quiz
4\. Stores the revision result
5\. Updates analytics and future quiz recommendations

**### 🧪 AI Quiz Generator**
Generate a short AI quiz for:
\- Modules
\- Topics
\- Subtopics

Each quiz contains:
\- 3 questions
\- 4 options per question
\- Correct answer
\- Explanation
\- Final score

Quiz results are stored locally and used for mastery calculations.

**### 📊 Analytics Dashboard**
Analytics tracks learning performance using real stored data.

Includes:
\- Overall concept mastery
\- Topic-level mastery
\- Weakest-topic insight
\- Quiz history
\- Learning streak
\- Gamification/progress information
\- Performance-based recommendations

**### 🔥 Learning Streak**
A streak is calculated from actual learning activity.

Activity can be recorded when the user:
\- Completes a subtopic
\- Finishes a quiz

The streak is calculated from consecutive calendar days and persists in \`localStorage\`.

**### 🏆 Gamification**
Progress is presented through:
\- Completion statistics
\- Learning streak
\- Mastery percentage
\- Quiz performance
\- Achievement/progress-style UI

**### 📚 Custom AI Roadmap / Syllabus Upload**
Users can create their own roadmap instead of using only the built-in roadmaps.

Input:
\- Paste syllabus/notes
\- Upload \`.txt\` or \`.md\`
\- Maximum input: approximately 30,000 characters
\- Gemini API key

Gemini organizes the input into:
**\*\*Goal → Module → Topic → Subtopic\*\***

Custom roadmaps are stored locally and have their own roadmap/progress tracking.

**### 🔑 User-Provided Gemini API Key**
PrepPulse does **\*\*not require a \`.env\` file\*\*** for the Gemini key.

The user enters their Gemini API key inside the application.

The key is stored in browser \`localStorage\` under:

\`\`\`text
gemini\_api\_key
\`\`\`

This makes the project easy to run locally without exposing a key in the source code.

\> ⚠️ For a production application, a backend proxy/server-side API integration should be used instead of exposing an API key to the browser.

**### 📱 Responsive UI**
\- Responsive layout
\- Mobile-friendly modals
\- Scrollable modal content
\- Background scroll locking while modals are open
\- Escape-key modal closing
\- Dark modern learning-dashboard interface

**---**

**# 🧩 Main Application Structure**

\`\`\`text
PrepPulse
│
├── Goal
│   ├── Module
│   │   ├── Topic
│   │   │   └── Subtopic
│   │   │
│   │   ├── Quiz
│   │   └── Explain
│   │
│   ├── AI Study Plan
│   ├── AI Revision
│   └── Analytics
│
└── Custom AI Roadmap
    ├── Syllabus / Notes
    ├── Gemini processing
    └── Generated roadmap
\`\`\`

**---**

**# 🛠️ Tech Stack**

**## Frontend**
\- React 18
\- TypeScript
\- JavaScript
\- Vite
\- Tailwind CSS
\- Lucide React

**## AI**
\- Google Gemini API
\- Client-side API requests
\- User-provided API key

**## Storage**
\- Browser \`localStorage\`

Stored data includes:
\- Roadmap progress
\- Custom roadmaps
\- Gemini API key
\- Quiz results
\- Learning activity/streak

**## Testing**
\- Vitest
\- React Testing Library
\- Jest DOM

**## Code Quality**
\- ESLint
\- TypeScript

**---**

**# 📁 Project Structure**

\`\`\`text
PrepPulse/
│
├── src/
│   ├── components/
│   │   ├── AIStudyPlanModal.jsx
│   │   ├── Analytics.jsx
│   │   ├── ExplainModal.jsx
│   │   ├── Header.jsx
│   │   ├── ModuleCard.jsx
│   │   ├── ProgressBar.jsx
│   │   ├── QuizModal.jsx
│   │   ├── RevisionModal.jsx
│   │   ├── Roadmap.jsx
│   │   ├── SyllabusModal.jsx
│   │   └── TopicRow\.jsx
│   │
│   │   └── \_\_tests\_\_/
│   │       ├── AIStudyPlanModal.test.jsx
│   │       ├── ExplainModal.test.jsx
│   │       └── RevisionModal.test.jsx
│   │
│   ├── data/
│   │   └── roadmap.js
│   │
│   ├── lib/
│   │   ├── gemini.js
│   │   ├── miniMarkdown.jsx
│   │   ├── quizResults.js
│   │   ├── streak.js
│   │   ├── useModalBehavior.js
│   │   └── \_\_tests\_\_/
│   │       ├── gemini.test.js
│   │       └── setup.js
│   │
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.ts
├── vitest.config.ts
├── tailwind.config.js
├── postcss.config.js
├── eslint.config.js
├── tsconfig.json
├── tsconfig.app.json
└── tsconfig.node.json
\`\`\`

**---**

**# 🧠 AI Architecture**

All Gemini functionality is centralized through:

\`\`\`text
src/lib/gemini.js
\`\`\`

The application sends prompts to the Gemini API and handles:
\- API key validation
\- Network errors
\- HTTP errors
\- Empty responses
\- JSON cleanup

AI features using the Gemini utility include:
\- Quiz generation
\- Topic explanation
\- AI revision
\- AI study plans
\- Custom syllabus-to-roadmap generation

**---**

**# 💾 Local Storage**

PrepPulse is currently a frontend-first application.

Important storage keys include:

\`\`\`text
gemini\_api\_key
preppulse\:v1
preppulse\:activity\_days
preppulse\:quiz\_results
\`\`\`

**### \`gemini\_api\_key\`**
Stores the user's Gemini API key.

**### \`preppulse\:v1\`**
Stores application state such as:
\- Active goal
\- Completed subtopics
\- Custom roadmaps

**### \`preppulse\:activity\_days\`**
Stores learning activity dates for streak calculation.

**### \`preppulse\:quiz\_results\`**
Stores quiz performance and is used for:
\- Topic mastery
\- Weak-topic detection
\- Revision mode
\- Analytics
\- Future quiz difficulty

**---**

**# 🎯 Quiz Difficulty Logic**

Quiz difficulty is based on mastery percentage.

\`\`\`text
Mastery < 40%     → Easy
40% - 70%         → Medium
Mastery > 70%     → Hard
\`\`\`

This allows quizzes to adapt to the learner's demonstrated performance.

**---**

**# 📈 Mastery Calculation**

Quiz results are aggregated at topic and subtopic level.

For a topic:

\`\`\`text
Mastery % = Total Correct Answers / Total Questions × 100
\`\`\`

If a subtopic has quiz history, its own mastery is preferred.

Otherwise, the system falls back to the parent topic's mastery.

**---**

**# 🧪 Testing**

Run all tests:

\`\`\`bash
npm test
\`\`\`

Run TypeScript checking:

\`\`\`bash
npm run typecheck
\`\`\`

Run ESLint:

\`\`\`bash
npm run lint
\`\`\`

Create a production build:

\`\`\`bash
npm run build
\`\`\`

Preview the production build:

\`\`\`bash
npm run preview
\`\`\`

**---**

**# 🚀 Run the Project Locally**

**## 1. Install Node.js**

Install a current LTS version of Node.js.

Verify:

\`\`\`bash
node -v
npm -v
\`\`\`

**## 2. Clone the Repository**

\`\`\`bash
git clone https\://github.com/YOUR-USERNAME/PrepPulse.git
\`\`\`

Enter the project:

\`\`\`bash
cd PrepPulse
\`\`\`

**## 3. Install Dependencies**

\`\`\`bash
npm install
\`\`\`

**## 4. Start Development Server**

\`\`\`bash
npm run dev
\`\`\`

Vite will show a local URL, usually:

\`\`\`text
http\://localhost:5173
\`\`\`

**## 5. Add Gemini API Key**

Open PrepPulse in the browser.

Use the AI feature and enter your Gemini API key when requested.

No \`.env\` file is required for the current implementation.

**---**

**# 🔐 Gemini API Key Setup**

Get a Gemini API key from Google AI Studio.

Then enter it directly into PrepPulse when an AI feature asks for the key.

The current implementation saves it locally in the browser.

**### Important**

Never hardcode your real API key inside:

\`\`\`text
src/
\`\`\`

Do not commit a key such as:

\`\`\`javascript
const API\_KEY = "your-real-key";
\`\`\`

The current project avoids this by accepting the key from the user.

**---**


**# 🧪 Current Test Coverage**

The repository includes tests for:

**### Gemini utility**
\- JSON code-fence cleanup
\- Network error handling
\- API error messages
\- Generic error fallback

**### AI Study Plan**
\- Study-plan modal behavior

**### AI Explanation**
\- Explain modal behavior

**### AI Revision**
\- Revision modal behavior

**---**

**# 🔮 Future Improvements**

Potential next versions can add:

\- User authentication
\- Cloud database synchronization
\- Cross-device progress
\- Secure backend Gemini integration
\- Server-side API key protection
\- More career roadmaps
\- Custom roadmap editing
\- Spaced repetition
\- Flashcards
\- Daily reminders
\- More detailed achievements
\- Leaderboards
\- AI-generated coding problems
\- Interview preparation mode
\- Resume-based learning plans
\- Placement preparation roadmap
\- PDF syllabus import
\- Progress synchronization across devices

**---**

**# 🏗️ Roadmap Data**

Built-in roadmap data is maintained in:

\`\`\`text
src/data/roadmap.js
\`\`\`

The hierarchy is:

\`\`\`text
Goal
 └── Module
      └── Topic
           └── Subtopic
\`\`\`

This structure makes it possible to calculate progress at different levels and allows AI features to target specific learning areas.

**---**

**# 📌 Project Status**

**\*\*PrepPulse is currently a frontend-focused AI learning platform.\*\***

Core functionality includes:

\- ✅ Adaptive roadmaps
\- ✅ Java Backend roadmap
\- ✅ DSA roadmap
\- ✅ Custom AI roadmap generation
\- ✅ Subtopic progress tracking
\- ✅ AI quiz generation
\- ✅ AI Notes / Explain Topic
\- ✅ AI Study Plan
\- ✅ AI Revision Mode
\- ✅ Quiz analytics
\- ✅ Topic mastery
\- ✅ Weak-topic detection
\- ✅ Learning streak
\- ✅ Gamification
\- ✅ Local persistence
\- ✅ Responsive modals
\- ✅ Automated tests
\- ✅ TypeScript checking
\- ✅ ESLint

**---**

**# 👨‍💻 Author**

**\*\*Vinay\*\***

CSE Engineering Student

**---**

**# 📄 License**

This project is intended for learning, portfolio, and hackathon purposes.

Add a specific open-source license if you decide to distribute the project publicly under one.
