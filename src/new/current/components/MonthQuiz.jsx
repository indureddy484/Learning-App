
import React, { useEffect, useState } from "react";
import "./MonthQuiz.css";

const TIMER_OPTIONS = [2, 5, 10, 15, 20];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DAYS_IN_MONTH = [
  31, 28, 31, 30, 31, 30,
  31, 31, 30, 31, 30, 31,
];

const shuffle = (arr) => {
  const a = [...arr];

  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }

  return a;
};

const monthName = (i) => MONTHS[i];

function makeQuestion(level, lang) {
  const idx = Math.floor(Math.random() * 12);
  const month = monthName(idx);

  let prompt;
  let answer;
  let pool;

  if (level === "1") {
    const types = [
      {
        offset: 1,
        en: `If this month is ${month}, what will next month be?`,
        te: `Ee month ${month} ayithe, next month emiti?`,
      },
      {
        offset: -1,
        en: `If this month is ${month}, what was last month?`,
        te: `Ee month ${month} ayithe, last month emiti?`,
      },
      {
        offset: 1,
        en: `If last month was ${month}, what is the present month?`,
        te: `Last month ${month} ayithe, present month emiti?`,
      },
      {
        offset: -1,
        en: `If next month is ${month}, what is the present month?`,
        te: `Next month ${month} ayithe, present month emiti?`,
      },
      {
        offset: 2,
        en: `If last month was ${month}, what will next month be?`,
        te: `Last month ${month} ayithe, next month emiti?`,
      },
      {
        offset: -2,
        en: `If next month is ${month}, what was last month?`,
        te: `Next month ${month} ayithe, last month emiti?`,
      },
    ];

    const t = types[Math.floor(Math.random() * types.length)];

    const answerIndex = (idx + t.offset + 12) % 12;

    prompt = lang === "en" ? t.en : t.te;

    answer = monthName(answerIndex);

    pool = MONTHS.filter((_, i) => i !== answerIndex);
  } else {
    const type = Math.random() < 0.5 ? "order" : "days";

    if (type === "order") {
      prompt =
        lang === "en"
          ? `${month} is which month of the year?`
          : `${month} enno month?`;

      answer = String(idx + 1);

      pool = Array.from(
        { length: 12 },
        (_, i) => String(i + 1)
      ).filter((v) => v !== answer);
    } else {
      prompt =
        lang === "en"
          ? `How many days are there in ${month}?`
          : `${month} month lo enni days untayi?`;

      answer = String(DAYS_IN_MONTH[idx]);

      pool = ["28", "29", "30", "31"].filter(
        (v) => v !== answer
      );
    }
  }

  return {
    prompt,
    answer,
    options: shuffle([
      answer,
      ...shuffle(pool).slice(0, 3),
    ]),
  };
}

const formatTime = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(
    s % 60
  ).padStart(2, "0")}`;

function MonthQuiz({
  level = "1",
  language = "en",
  onBack,
}) {
  const [duration, setDuration] = useState(5);
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [time, setTime] = useState(300);

  const [question, setQuestion] = useState(
    () => makeQuestion(level, language)
  );

  const [selected, setSelected] = useState(null);
  const [number, setNumber] = useState(1);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!started || completed) return;

    const id = setInterval(() => {
      setTime((v) => Math.max(v - 1, 0));
    }, 1000);

    return () => clearInterval(id);
  }, [started, completed]);

  useEffect(() => {
    if (started && time === 0) {
      setCompleted(true);
    }
  }, [started, time]);

  const start = () => {
    setQuestion(makeQuestion(level, language));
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

    setHistory((h) => [
      ...h,
      {
        number,
        question: question.prompt,
        correctAnswer: question.answer,
        selectedAnswer: selected,
        isCorrect: selected === question.answer,
      },
    ]);

    setQuestion(makeQuestion(level, language));
    setSelected(null);
    setNumber((n) => n + 1);
  };

  const reset = () => {
    setStarted(false);
    setCompleted(false);
    setSelected(null);
    setNumber(1);
    setHistory([]);
    setTime(duration * 60);
    setQuestion(makeQuestion(level, language));
  };

  // Include the current question and selected answer in results.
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

  const correct = results.filter((x) => x.isCorrect).length;

  const incorrect = results.filter(
    (x) => x.selectedAnswer !== null && !x.isCorrect
  ).length;

  const unanswered = results.filter(
    (x) => x.selectedAnswer === null
  ).length;

  const total = results.length;

  const accuracy = total
    ? Math.round((correct / total) * 100)
    : 0;

  if (!started && !completed) {
    return (
      <main className="month-quiz-page">
        <button
          className="month-quiz-back"
          onClick={onBack}
          type="button"
        >
          ← BACK TO PRACTICE
        </button>

        <section className="month-quiz-panel">
          <div className="month-quiz-icon">🗓️</div>

          <span className="month-quiz-eyebrow">
            MONTH LEVEL {level}
          </span>

          <h1>Month Quiz</h1>

          <p>
            Answer as many questions as you can before time runs out.
          </p>

          <label className="month-quiz-label">
            Select Time Limit
          </label>

          <div className="month-quiz-times">
            {TIMER_OPTIONS.map((v) => (
              <button
                type="button"
                key={v}
                className={duration === v ? "active" : ""}
                onClick={() => setDuration(v)}
              >
                {v}
                <small>min</small>
              </button>
            ))}
          </div>

          <button
            className="month-quiz-primary"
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
      <main className="month-quiz-page">
        <button
          className="month-quiz-back"
          onClick={onBack}
          type="button"
        >
          ← BACK TO PRACTICE
        </button>

        <section className="month-quiz-panel month-quiz-results">
          <div className="month-quiz-icon">🏆</div>

          <span className="month-quiz-eyebrow">
            MONTH LEVEL {level}
          </span>

          <h1>Quiz Completed!</h1>

          <p>Your performance analysis</p>

          <div className="month-quiz-score">
            <span>Your Score</span>
            <strong>
              {correct} / {total}
            </strong>
            <span>{accuracy}% Accuracy</span>
          </div>

          <div className="month-quiz-stats">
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

          <div className="month-quiz-analysis">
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
            className="month-quiz-primary"
            onClick={reset}
            type="button"
          >
            Play Again
          </button>

          <button
            className="month-quiz-secondary"
            onClick={reset}
            type="button"
          >
            Back to Quiz Setup
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="month-quiz-page">
      <header className="month-quiz-header">
        <button
          className="month-quiz-back"
          onClick={onBack}
          type="button"
        >
          ← BACK TO PRACTICE
        </button>

        <div>
          <span className="month-quiz-eyebrow">
            MONTH LEVEL {level}
          </span>

          <h1>Month Quiz</h1>

          <p>Choose the correct answer.</p>
        </div>

        <button
          className="month-quiz-end"
          onClick={finish}
          type="button"
        >
          ⛔ End Test
        </button>
      </header>

      <section className="month-quiz-panel">
        <div className="month-quiz-info">
          <span>Question {number}</span>
          <span>Answered: {history.length}</span>
          <span>{duration} min test</span>
        </div>

        <div className="month-quiz-timer">
          ⏰ Time Left: {formatTime(time)}
        </div>

        <div className="month-quiz-question">
          {question.prompt}
        </div>

        <p>Select one answer and click Next.</p>

        <div className="month-quiz-options">
          {question.options.map((v, i) => (
            <button
              type="button"
              key={`${number}-${v}`}
              className={selected === v ? "selected" : ""}
              onClick={() => setSelected(v)}
            >
              <span>{String.fromCharCode(65 + i)}</span>
              {v}
            </button>
          ))}
        </div>

        <button
          className="month-quiz-primary"
          disabled={selected === null || time === 0}
          onClick={next}
          type="button"
        >
          ➡ Next
        </button>

        <button
          className="month-quiz-end month-quiz-end-bottom"
          onClick={finish}
          type="button"
        >
          ⛔ End Test
        </button>
      </section>
    </main>
  );
}

export default MonthQuiz;
