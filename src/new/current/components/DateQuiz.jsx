
import React, { useEffect, useState } from "react";
import { makeDateQuestion } from "./DateQuestions";
import "./DateQuiz.css";

const TIMER_OPTIONS = [2, 5, 10, 15, 20];

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
}

function DateQuiz({ level, language, onBack }) {
  const [duration, setDuration] = useState(5);
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);

  const [time, setTime] = useState(5 * 60);
  const [question, setQuestion] = useState(() =>
    makeDateQuestion(level, language)
  );

  const [selected, setSelected] = useState(null);
  const [number, setNumber] = useState(1);
  const [history, setHistory] = useState([]);

  // TIMER
  useEffect(() => {
    if (!started || completed) return;

    const timer = setInterval(() => {
      setTime((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [started, completed]);

  // AUTO FINISH WHEN TIMER REACHES ZERO
  useEffect(() => {
    if (started && time === 0 && !completed) {
      setCompleted(true);
    }
  }, [started, time, completed]);

  // START QUIZ
  const start = () => {
    setQuestion(makeDateQuestion(level, language));
    setSelected(null);
    setNumber(1);
    setHistory([]);
    setTime(duration * 60);
    setCompleted(false);
    setStarted(true);
  };

  // NEXT QUESTION
  const next = () => {
    if (selected === null || completed || time === 0) {
      return;
    }

    const record = {
      number,
      question: question.prompt,
      correctAnswer: question.answer,
      selectedAnswer: selected,
      isCorrect: selected === question.answer,
    };

    setHistory((previous) => [...previous, record]);

    setQuestion(makeDateQuestion(level, language));
    setSelected(null);
    setNumber((previous) => previous + 1);
  };

  // END TEST
  const finish = () => {
    if (!started || completed) return;
    setCompleted(true);
  };

  // RESET QUIZ
  const reset = () => {
    setStarted(false);
    setCompleted(false);
    setSelected(null);
    setNumber(1);
    setHistory([]);
    setTime(duration * 60);
    setQuestion(makeDateQuestion(level, language));
  };

  // INCLUDE CURRENT QUESTION IN FINAL ANALYSIS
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

  const levelName = {
    "1": "Date Format",
    "2": "Month & Year",
    "3": "Yesterday & Tomorrow",
  };

  // QUIZ SETUP
  if (!started && !completed) {
    return (
      <main className="date-quiz-page">
        <button
          className="date-quiz-back"
          onClick={onBack}
          type="button"
        >
          ← BACK TO PRACTICE
        </button>

        <section className="date-quiz-panel">
          <div className="date-quiz-icon">📅</div>

          <span className="date-quiz-eyebrow">
            DATE LEVEL {level}
          </span>

          <h1>Date Quiz</h1>

          <p>
            {levelName[level]} – Answer as many questions as
            you can before time runs out.
          </p>

          <label className="date-quiz-label">
            Select Time Limit
          </label>

          <div className="date-quiz-times">
            {TIMER_OPTIONS.map((value) => (
              <button
                type="button"
                key={value}
                className={duration === value ? "active" : ""}
                onClick={() => setDuration(value)}
              >
                {value}
                <small>min</small>
              </button>
            ))}
          </div>

          <button
            className="date-quiz-primary"
            onClick={start}
            type="button"
          >
            ▶ Start Quiz
          </button>
        </section>
      </main>
    );
  }

  // RESULTS SCREEN
  if (completed) {
    return (
      <main className="date-quiz-page">
        <button
          className="date-quiz-back"
          onClick={onBack}
          type="button"
        >
          ← BACK TO PRACTICE
        </button>

        <section className="date-quiz-panel date-quiz-results">
          <div className="date-quiz-icon">🏆</div>

          <span className="date-quiz-eyebrow">
            DATE LEVEL {level}
          </span>

          <h1>Quiz Completed!</h1>

          <p>Your performance analysis</p>

          <div className="date-quiz-score">
            <span>Your Score</span>
            <strong>
              {correct} / {total}
            </strong>
            <span>{accuracy}% Accuracy</span>
          </div>

          <div className="date-quiz-stats">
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

          <div className="date-quiz-analysis">
            {results.map((item) => (
              <article key={item.number}>
                <strong>
                  Q{item.number}. {item.question}
                </strong>

                <p>
                  Your answer:{" "}
                  <b>
                    {item.selectedAnswer ?? "Not answered"}
                  </b>
                </p>

                <p>
                  Correct answer:{" "}
                  <b>{item.correctAnswer}</b>
                </p>

                <span
                  className={
                    item.selectedAnswer === null
                      ? "date-analysis-unanswered"
                      : item.isCorrect
                      ? "date-analysis-correct"
                      : "date-analysis-wrong"
                  }
                >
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
            className="date-quiz-primary"
            onClick={reset}
            type="button"
          >
            Play Again
          </button>

          <button
            className="date-quiz-secondary"
            onClick={reset}
            type="button"
          >
            Back to Quiz Setup
          </button>
        </section>
      </main>
    );
  }

  // ACTIVE QUIZ SCREEN
  return (
    <main className="date-quiz-page">
      <header className="date-quiz-header">
        <button
          className="date-quiz-back"
          onClick={onBack}
          type="button"
        >
          ← BACK TO PRACTICE
        </button>

        <div className="date-quiz-heading">
          <span className="date-quiz-eyebrow">
            DATE LEVEL {level}
          </span>

          <h1>Date Quiz</h1>

          <p>Choose the correct answer.</p>
        </div>

        <button
          className="date-quiz-end"
          onClick={finish}
          type="button"
        >
          ⛔ End Test
        </button>
      </header>

      <section className="date-quiz-panel">
        <div className="date-quiz-info">
          <span>Question {number}</span>
          <span>Answered: {history.length}</span>
          <span>{duration} min test</span>
        </div>

        <div className="date-quiz-timer">
          ⏰ Time Left: {formatTime(time)}
        </div>

        <div className="date-quiz-question">
          {question.prompt}
        </div>

        <p className="date-quiz-instruction">
          Select one answer and click Next.
        </p>

        <div className="date-quiz-options">
          {question.options.map((option, index) => (
            <button
              type="button"
              key={`${number}-${option}`}
              className={selected === option ? "selected" : ""}
              onClick={() => setSelected(option)}
              aria-pressed={selected === option}
            >
              <span>
                {String.fromCharCode(65 + index)}
              </span>

              {option}
            </button>
          ))}
        </div>

        <button
          className="date-quiz-primary"
          onClick={next}
          disabled={selected === null || time === 0}
          type="button"
        >
          ➡ Next
        </button>

        <button
          className="date-quiz-end date-quiz-end-bottom"
          onClick={finish}
          type="button"
        >
          ⛔ End Test
        </button>
      </section>
    </main>
  );
}

export default DateQuiz;
