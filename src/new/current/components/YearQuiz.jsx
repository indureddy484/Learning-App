
import React, { useEffect, useState } from "react";
import { makeYearQuestion } from "./YearQuestions";
import "./YearQuiz.css";

const TIMER_OPTIONS = [2, 5, 10, 15, 20];

const formatTime = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(
    seconds % 60
  ).padStart(2, "0")}`;

function YearQuiz({ level = "1", language = "en", onBack }) {
  const [duration, setDuration] = useState(5);
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [time, setTime] = useState(300);

  const [question, setQuestion] = useState(() =>
    makeYearQuestion(level, language)
  );

  const [selected, setSelected] = useState(null);
  const [number, setNumber] = useState(1);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!started || completed) return undefined;

    const id = setInterval(() => {
      setTime((value) => Math.max(value - 1, 0));
    }, 1000);

    return () => clearInterval(id);
  }, [started, completed]);

  useEffect(() => {
    if (started && time === 0) {
      setCompleted(true);
    }
  }, [started, time]);

  const start = () => {
    setQuestion(makeYearQuestion(level, language));
    setSelected(null);
    setNumber(1);
    setHistory([]);
    setTime(duration * 60);
    setCompleted(false);
    setStarted(true);
  };

  const finish = () => {
    setCompleted(true);
  };

  const next = () => {
    if (selected === null || completed || time === 0) return;

    setHistory((items) => [
      ...items,
      {
        number,
        question: question.prompt,
        correctAnswer: question.answer,
        selectedAnswer: selected,
        isCorrect: selected === question.answer,
      },
    ]);

    setQuestion(makeYearQuestion(level, language));
    setSelected(null);
    setNumber((value) => value + 1);
  };

  const reset = () => {
    setStarted(false);
    setCompleted(false);
    setSelected(null);
    setNumber(1);
    setHistory([]);
    setTime(duration * 60);
    setQuestion(makeYearQuestion(level, language));
  };

  const results = completed
    ? [
        ...history,
        {
          number,
          question: question.prompt,
          correctAnswer: question.answer,
          selectedAnswer: selected,
          isCorrect:
            selected !== null && selected === question.answer,
        },
      ]
    : history;

  const correct = results.filter(
    (item) => item.isCorrect
  ).length;

  const incorrect = results.filter(
    (item) =>
      item.selectedAnswer !== null && !item.isCorrect
  ).length;

  const unanswered = results.filter(
    (item) => item.selectedAnswer === null
  ).length;

  const total = results.length;

  const accuracy = total
    ? Math.round((correct / total) * 100)
    : 0;

  if (!started && !completed) {
    return (
      <main className="year-quiz-page">
        <button
          className="year-quiz-back"
          onClick={onBack}
          type="button"
        >
          ← BACK TO PRACTICE
        </button>

        <section className="year-quiz-panel">
          <div className="year-quiz-icon">🗓️</div>

          <span className="year-quiz-eyebrow">
            YEAR LEVEL {level}
          </span>

          <h1>Year Quiz – 2025 &amp; 2026</h1>

          <p>
            Answer as many calendar questions as you can before time runs out.
          </p>

          <label className="year-quiz-label">
            Select Time Limit
          </label>

          <div className="year-quiz-times">
            {TIMER_OPTIONS.map((value) => (
              <button
                type="button"
                key={value}
                className={
                  duration === value ? "active" : ""
                }
                onClick={() => setDuration(value)}
              >
                {value}
                <small>min</small>
              </button>
            ))}
          </div>

          <button
            className="year-quiz-primary"
            onClick={start}
            type="button"
          >
            ▶ Start Quiz
          </button>
        </section>
      </main>
    );
  }

  if (completed) {
    return (
      <main className="year-quiz-page">
        <button
          className="year-quiz-back"
          onClick={onBack}
          type="button"
        >
          ← BACK TO PRACTICE
        </button>

        <section className="year-quiz-panel year-quiz-results">
          <div className="year-quiz-icon">🏆</div>

          <span className="year-quiz-eyebrow">
            YEAR LEVEL {level}
          </span>

          <h1>Quiz Completed!</h1>

          <p>Your performance analysis</p>

          <div className="year-quiz-score">
            <span>Your Score</span>
            <strong>{correct} / {total}</strong>
            <span>{accuracy}% Accuracy</span>
          </div>

          <div className="year-quiz-stats">
            <div>
              <strong>{correct}</strong>
              <span>Correct</span>
            </div>

            <div>
              <strong>{incorrect}</strong>
              <span>Incorrect</span>
            </div>

            <div>
              <strong>{unanswered}</strong>
              <span>Unanswered</span>
            </div>
          </div>

          <h2>Question Analysis</h2>

          <div className="year-quiz-analysis">
            {results.map((item) => (
              <article key={item.number}>
                <strong>
                  Q{item.number}. {item.question}
                </strong>

                <p>
                  Your answer:{" "}
                  <b>{item.selectedAnswer ?? "Not answered"}</b>
                </p>

                <p>
                  Correct answer: <b>{item.correctAnswer}</b>
                </p>

                <span>
                  {item.selectedAnswer === null
                    ? "Not Answered"
                    : item.isCorrect
                    ? "✓ Correct"
                    : "✗ Incorrect"}
                </span>
              </article>
            ))}
          </div>

          <button
            className="year-quiz-primary"
            onClick={reset}
            type="button"
          >
            Play Again
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="year-quiz-page">
      <header className="year-quiz-header">
        <button
          className="year-quiz-back"
          onClick={onBack}
          type="button"
        >
          ← BACK TO PRACTICE
        </button>

        <div>
          <span className="year-quiz-eyebrow">
            YEAR LEVEL {level}
          </span>

          <h1>Year Quiz</h1>

          <p>Choose the correct weekday.</p>
        </div>

        <button
          className="year-quiz-end"
          onClick={finish}
          type="button"
        >
          ⛔ End Test
        </button>
      </header>

      <section className="year-quiz-panel">
        <div className="year-quiz-info">
          <span>Question {number}</span>
          <span>Answered: {history.length}</span>
          <span>{duration} min test</span>
        </div>

        <div className="year-quiz-timer">
          ⏰ Time Left: {formatTime(time)}
        </div>

        <div className="year-quiz-question">
          {question.prompt}
        </div>

        <p>Select one answer and click Next.</p>

        <div className="year-quiz-options">
          {question.options.map((option, index) => (
            <button
              type="button"
              key={`${number}-${option}`}
              className={
                selected === option ? "selected" : ""
              }
              onClick={() => setSelected(option)}
            >
              <span>
                {String.fromCharCode(65 + index)}
              </span>

              {option}
            </button>
          ))}
        </div>

        <button
          className="year-quiz-primary"
          disabled={selected === null || time === 0}
          onClick={next}
          type="button"
        >
          ➡ Next
        </button>

        <button
          className="year-quiz-end year-quiz-end-bottom"
          onClick={finish}
          type="button"
        >
          ⛔ End Test
        </button>
      </section>
    </main>
  );
}

export default YearQuiz;
