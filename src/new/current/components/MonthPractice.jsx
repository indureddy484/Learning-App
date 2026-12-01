
import React, { useEffect, useRef, useState } from "react";
import "./MonthPractice.css";
import MonthPracticeWorksheet from "./MonthPracticeWorksheet";

const MONTHS = [
  { en: "January", te: "January" },
  { en: "February", te: "February" },
  { en: "March", te: "March" },
  { en: "April", te: "April" },
  { en: "May", te: "May" },
  { en: "June", te: "June" },
  { en: "July", te: "July" },
  { en: "August", te: "August" },
  { en: "September", te: "September" },
  { en: "October", te: "October" },
  { en: "November", te: "November" },
  { en: "December", te: "December" },
];

const ORDINALS = [
  "first", "second", "third", "fourth", "fifth", "sixth",
  "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"
];

const TELUGU_ORDINALS = [
  "modati", "rendo", "moodo", "nalugo", "aidho", "aaro",
  "yedho", "enimidho", "tommidho", "padho", "padakonDo", "pannendho"
];

const DAYS_IN_MONTH = [
  31, 28, 31, 30, 31, 30,
  31, 31, 30, 31, 30, 31
];

const shuffle = (arr) => {
  const a = [...arr];

  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }

  return a;
};

function makeQuestion(level, lang) {
  const idx = Math.floor(Math.random() * 12);
  const month = MONTHS[idx][lang];

  let prompt = "";
  let answer = "";
  let pool = [];

  if (level === "1") {
    const types = [
      {
        offset: 1,
        en: `If this month is ${month}, what will next month be?`,
        te: `Ee month ${month} ayithe, next month emiti?`
      },
      {
        offset: -1,
        en: `If this month is ${month}, what was last month?`,
        te: `Ee month ${month} ayithe, last month emiti?`
      },
      {
        offset: 1,
        en: `If last month was ${month}, what is the present month?`,
        te: `Last month ${month} ayithe, present month emiti?`
      },
      {
        offset: 1,
        en: `If next month is ${month}, what is the present month?`,
        te: `Next month ${month} ayithe, present month emiti?`
      },
      {
        offset: 2,
        en: `If last month was ${month}, what will next month be?`,
        te: `Last month ${month} ayithe, next month emiti?`
      },
      {
        offset: -2,
        en: `If next month is ${month}, what was last month?`,
        te: `Next month ${month} ayithe, last month emiti?`
      }
    ];

    const type = types[Math.floor(Math.random() * types.length)];
    const answerIndex = (idx + type.offset + 12) % 12;

    prompt = lang === "en" ? type.en : type.te;
    answer = MONTHS[answerIndex][lang];
    pool = MONTHS
      .filter((_, i) => i !== answerIndex)
      .map(m => m[lang]);

  } else {
    const type = Math.random() < 0.5 ? "order" : "days";

    if (type === "order") {
      prompt = lang === "en"
        ? `${month} is which month of the year?`
        : `${month} samvatsaram lo enava nela?`;

      answer = String(idx + 1);

      pool = Array.from({ length: 12 }, (_, i) => String(i + 1))
        .filter(v => v !== answer);

    } else {
      prompt = lang === "en"
        ? `How many days are there in ${month}?`
        : `${month} nelalo enni rojulu untayi?`;

      answer = String(DAYS_IN_MONTH[idx]);
      pool = ["28", "29", "30", "31"].filter(v => v !== answer);
    }
  }

  const options = shuffle([
    answer,
    ...shuffle(pool).slice(0, 3)
  ]);

  return { prompt, answer, options };
}

function MonthPractice({
  onBack,
  onStartQuiz,
  initialLevel = "1",
  initialLanguage = "en"
}) {
  const [level, setLevel] = useState(initialLevel);
  const [language, setLanguage] = useState(initialLanguage);
  const [started, setStarted] = useState(false);
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(0);
  const [count, setCount] = useState(0);
  const [showWorksheet, setShowWorksheet] = useState(false);

  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const playSound = (name) => {
    const audio = new Audio(`/sounds/${name}.mp3`);
    audio.play().catch(() => {});
  };

  const begin = () => {
    clearTimeout(timerRef.current);

    setScore(0);
    setCount(1);
    setSelected(null);
    setFeedback("");
    setQuestion(makeQuestion(level, language));
    setStarted(true);
  };

  const next = () => {
    setQuestion(makeQuestion(level, language));
    setSelected(null);
    setFeedback("");
    setCount(v => v + 1);
  };

  const answerQuestion = (value) => {
    if (feedback === "correct") return;

    clearTimeout(timerRef.current);

    if (value === question.answer) {
      setSelected(value);
      setScore(v => v + 1);
      setFeedback("correct");
      playSound("very-good");

      timerRef.current = setTimeout(next, 1100);
    } else {
      setSelected(null);
      setFeedback("wrong");
      playSound("try-again");

      timerRef.current = setTimeout(() => {
        setFeedback("");
      }, 900);
    }
  };

  const backToSetup = () => {
    clearTimeout(timerRef.current);

    setStarted(false);
    setQuestion(null);
    setSelected(null);
    setFeedback("");
  };

  // SETUP SCREEN
  if (!started) {
    return (
      <main className="month-practice-page">
        <button
          className="month-back-button"
          onClick={onBack}
          type="button"
        >
          ← BACK
        </button>

        <section className="month-setup-card">
          <div className="month-icon">🗓️</div>

          <span className="month-eyebrow">
            CALENDAR PRACTICE
          </span>

          <h1>Months of the Year</h1>

          <p>Choose a level and language to begin.</p>

          <div className="month-select-grid">
            <label>
              Select Level

              <select
                value={level}
                onChange={e => setLevel(e.target.value)}
              >
                <option value="1">
                  Level 1 – Month Before & After
                </option>

                <option value="2">
                  Level 2 – Month Order & Days
                </option>
              </select>
            </label>

            <label>
              Select Language

              <select
                value={language}
                onChange={e => setLanguage(e.target.value)}
              >
                <option value="en">English</option>
                <option value="te">Telugu</option>
              </select>
            </label>
          </div>

          <div className="month-setup-actions">
            <button
              className="month-primary-button"
              onClick={begin}
              type="button"
            >
              Start Practice
            </button>

            <button
              className="month-print-button"
              onClick={() => setShowWorksheet(true)}
              type="button"
            >
              🖨️ Print Questions
            </button>
          </div>
        </section>

        {showWorksheet && (
          <MonthPracticeWorksheet
            level={level}
            language={language}
            onClose={() => setShowWorksheet(false)}
          />
        )}
      </main>
    );
  }

  // PRACTICE SCREEN
  return (
    <main className="month-practice-page">
      <header className="month-practice-header">
        <button
          className="month-back-button"
          onClick={backToSetup}
          type="button"
        >
          ← CHANGE LEVEL
        </button>

        <h2>Month Practice – Level {level}</h2>

        <div className="month-score">
          Score: {score}
        </div>
      </header>

      <div className="month-quiz-area">
        <button
          className="month-quiz-button"
          onClick={() => onStartQuiz?.({ level, language })}
          type="button"
        >
          📝 Take Month Quiz
        </button>
      </div>

      <section className="month-question-card">
        <div className="month-question-number">
          Question {count}
        </div>

        <h2>{question.prompt}</h2>

        <div className="month-options">
          {question.options.map((option, i) => (
            <button
              key={`${count}-${option}`}
              type="button"
              className={`month-option ${
                selected === option && feedback === "correct"
                  ? "month-correct"
                  : ""
              }`}
              onClick={() => answerQuestion(option)}
              disabled={feedback === "correct"}
            >
              <span className="month-option-letter">
                {String.fromCharCode(65 + i)}
              </span>

              <span>{option}</span>
            </button>
          ))}
        </div>

        {feedback === "correct" && (
          <div className="month-feedback month-feedback-correct">
            ✓ Correct answer! Very good!
          </div>
        )}

        {feedback === "wrong" && (
          <div className="month-feedback month-feedback-wrong">
            ✗ Wrong answer! Try again.
          </div>
        )}
      </section>
    </main>
  );
}

export default MonthPractice;
