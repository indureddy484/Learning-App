import React, { useEffect, useRef, useState } from "react";
import { makeDateQuestion } from "./DateQuestions";
import DatePracticeWorksheet from "./DatePracticeWorksheet";
import "./DatePractice.css";

function DatePractice({ onBack, onStartQuiz }) {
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
    setQuestion(makeDateQuestion(level, language));
    setStarted(true);
  };

  const nextQuestion = () => {
    setQuestion(makeDateQuestion(level, language));
    setSelected(null);
    setFeedback("");
    setCount((value) => value + 1);
  };

  const answerQuestion = (value) => {
    if (feedback === "correct") return;

    clearTimeout(timerRef.current);
    setSelected(value);

    if (value === question.answer) {
      setScore((value) => value + 1);
      setFeedback("correct");
      playSound("very-good");

      timerRef.current = setTimeout(nextQuestion, 1100);
    } else {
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

  const levelDescription = {
    "1":
      language === "te"
        ? "Date ni words nundi DD-MM-YYYY format loki maarchandi."
        : "Convert dates written in words into DD-MM-YYYY format.",

    "2":
      language === "te"
        ? "Date chusi month mariyu year gurthinchandi."
        : "Look at a date and identify its month or year.",

    "3":
      language === "te"
        ? "Next day mariyu previous day dates kanukkondi."
        : "Find yesterday's and tomorrow's dates.",
  };

  if (!started) {
    return (
      <main className="date-practice-page">
        <button
          className="date-back-button"
          onClick={onBack}
          type="button"
        >
          ← BACK
        </button>

        <section className="date-setup-card">
          <div className="date-icon">📅</div>

          <span className="date-eyebrow">
            CALENDAR PRACTICE
          </span>

          <h1>Date Practice</h1>

          <p>
            Learn to read, write and understand dates.
          </p>

          <div className="date-select-grid">
            <label>
              Select Level

              <select
                value={level}
                onChange={(event) => setLevel(event.target.value)}
              >
                <option value="1">
                  Level 1 – Date Format
                </option>

                <option value="2">
                  Level 2 – Month &amp; Year
                </option>

                <option value="3">
                  Level 3 – Yesterday &amp; Tomorrow
                </option>
              </select>
            </label>

            <label>
              Select Language

              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
              >
                <option value="en">English</option>
                <option value="te">Telugu</option>
              </select>
            </label>
          </div>

          <div className="date-level-hint">
            {levelDescription[level]}
          </div>

          <div className="date-setup-actions">
            <button
              className="date-primary-button"
              onClick={begin}
              type="button"
            >
              Start Practice
            </button>

            <button
              className="date-print-button"
              onClick={() => setShowWorksheet(true)}
              type="button"
            >
              🖨️ Print Questions
            </button>
          </div>
        </section>

        {showWorksheet && (
          <DatePracticeWorksheet
            level={level}
            language={language}
            onClose={() => setShowWorksheet(false)}
          />
        )}
      </main>
    );
  }

  return (
    <main className="date-practice-page">
      <header className="date-practice-header">
        <button
          className="date-back-button"
          onClick={backToSetup}
          type="button"
        >
          ← CHANGE LEVEL
        </button>

        <h2>Date Practice – Level {level}</h2>

        <div className="date-score">
          Score: {score}
        </div>
      </header>

      <div className="date-quiz-area">
        <button
          className="date-quiz-button"
          onClick={() =>
            onStartQuiz?.({ level, language })
          }
          type="button"
        >
          📝 Take Date Quiz
        </button>
      </div>

      <section className="date-question-card">
        <div className="date-question-number">
          Question {count}
        </div>

        <h2>{question.prompt}</h2>

        <div className="date-options">
          {question.options.map((option, index) => (
            <button
              key={`${count}-${option}`}
              type="button"
              className={`date-option ${
                selected === option && feedback === "correct"
                  ? "date-correct"
                  : ""
              } ${
                selected === option && feedback === "wrong"
                  ? "date-wrong"
                  : ""
              }`}
              onClick={() => answerQuestion(option)}
              disabled={feedback === "correct"}
            >
              <span className="date-option-letter">
                {String.fromCharCode(65 + index)}
              </span>

              <span>{option}</span>
            </button>
          ))}
        </div>

        {feedback === "correct" && (
          <div className="date-feedback date-feedback-correct">
            ✓ Correct answer! Very good!
          </div>
        )}

        {feedback === "wrong" && (
          <div className="date-feedback date-feedback-wrong">
            ✗ Wrong answer! Try again.
          </div>
        )}
      </section>
    </main>
  );
}

export default DatePractice;