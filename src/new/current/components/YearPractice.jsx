
import React, { useEffect, useRef, useState } from "react";
import { makeYearQuestion } from "./YearQuestions";
import YearPracticeWorksheet from "./YearPracticeWorksheet";
import "./YearPractice.css";

function YearPractice({ onBack, onStartQuiz }) {
  const [level, setLevel] = useState("1");
  const [language, setLanguage] = useState("en");
  const [started, setStarted] = useState(false);
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(0);
  const [count, setCount] = useState(0);
  const [showWorksheet, setShowWorksheet] = useState(false);

  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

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
    setQuestion(makeYearQuestion(level, language));
    setStarted(true);
  };

  const nextQuestion = () => {
    setQuestion(makeYearQuestion(level, language));
    setSelected(null);
    setFeedback("");
    setCount((n) => n + 1);
  };

  const answerQuestion = (value) => {
    if (feedback === "correct") return;

    clearTimeout(timerRef.current);

    if (value === question.answer) {
      setSelected(value);
      setScore((s) => s + 1);
      setFeedback("correct");
      playSound("very-good");

      timerRef.current = setTimeout(nextQuestion, 1100);
    } else {
      setSelected(value);
      setFeedback("wrong");
      playSound("try-again");

      timerRef.current = setTimeout(() => {
        setSelected(null);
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

  if (!started) {
    return (
      <main className="year-practice-page">
        <button
          className="year-back-button"
          onClick={onBack}
          type="button"
        >
          ← BACK
        </button>

        <section className="year-setup-card">
          <div className="year-icon">🗓️</div>

          <span className="year-eyebrow">
            CALENDAR PRACTICE
          </span>

          <h1>Year 2025 &amp; 2026</h1>

          <p>
            Use the 2025 and 2026 calendars to find the correct day.
          </p>

          <div className="year-select-grid">
            <label>
              Select Level

              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                <option value="1">
                  Level 1 – Find the Day
                </option>

                <option value="2">
                  Level 2 – Important Days
                </option>
              </select>
            </label>

            <label>
              Select Language

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="en">English</option>
                <option value="te">Telugu</option>
              </select>
            </label>
          </div>

          <div className="year-level-hint">
            {level === "1"
              ? "Find the weekday for different dates in 2025 and 2026."
              : "Find the weekday for Republic Day, Independence Day, Christmas and other special dates."}
          </div>

          <div className="year-setup-actions">
            <button
              className="year-primary-button"
              onClick={begin}
              type="button"
            >
              Start Practice
            </button>

            <button
              className="year-print-button"
              onClick={() => setShowWorksheet(true)}
              type="button"
            >
              🖨️ Print Questions
            </button>
          </div>
        </section>

        {showWorksheet && (
          <YearPracticeWorksheet
            level={level}
            language={language}
            onClose={() => setShowWorksheet(false)}
          />
        )}
      </main>
    );
  }

  return (
    <main className="year-practice-page">
      <header className="year-practice-header">
        <button
          className="year-back-button"
          onClick={backToSetup}
          type="button"
        >
          ← CHANGE LEVEL
        </button>

        <h2>Year Practice – Level {level}</h2>

        <div className="year-score">
          Score: {score}
        </div>
      </header>

      <div className="year-quiz-area">
        <button
          className="year-quiz-button"
          onClick={() => onStartQuiz?.({ level, language })}
          type="button"
        >
          📝 Take Year Quiz
        </button>
      </div>

      <section className="year-question-card">
        <div className="year-question-number">
          Question {count}
        </div>

        <h2>{question.prompt}</h2>

        <div className="year-options">
          {question.options.map((option, index) => (
            <button
              key={`${count}-${option}`}
              type="button"
              className={`year-option ${
                selected === option && feedback === "correct"
                  ? "year-correct"
                  : ""
              } ${
                selected === option && feedback === "wrong"
                  ? "year-wrong"
                  : ""
              }`}
              onClick={() => answerQuestion(option)}
              disabled={feedback === "correct"}
            >
              <span className="year-option-letter">
                {String.fromCharCode(65 + index)}
              </span>

              <span>{option}</span>
            </button>
          ))}
        </div>

        {feedback === "correct" && (
          <div className="year-feedback year-feedback-correct">
            ✓ Correct answer! Very good!
          </div>
        )}

        {feedback === "wrong" && (
          <div className="year-feedback year-feedback-wrong">
            ✗ Wrong answer! Try again.
          </div>
        )}
      </section>
    </main>
  );
}

export default YearPractice;
