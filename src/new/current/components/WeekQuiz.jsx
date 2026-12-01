
import React, { useEffect, useState } from "react";
import "./WeekQuiz.css";

const TIMER_OPTIONS = [2, 5, 10, 15, 20];

// Sunday is the first day of the week
const DAYS = [
  { en: "Sunday", te: "Adivaram" },
  { en: "Monday", te: "Somavaram" },
  { en: "Tuesday", te: "Mangalavaram" },
  { en: "Wednesday", te: "Budhavaram" },
  { en: "Thursday", te: "Guruvaram" },
  { en: "Friday", te: "Sukravaram" },
  { en: "Saturday", te: "Sanivaram" },
];

const ORDINALS = [
  "first",
  "second",
  "third",
  "fourth",
  "fifth",
  "sixth",
  "seventh",
];

const TELUGU_ORDINALS = [
  "modati",
  "rendo",
  "moodo",
  "nalugo",
  "aidho",
  "aaro",
  "yedho",
];

// SHUFFLE OPTIONS
const shuffleArray = (array) => {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

// FORMAT TIMER
const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remaining
  ).padStart(2, "0")}`;
};

// GENERATE WEEK PRACTICE-BASED QUESTIONS
const generateQuestion = (language, previousIndex = -1) => {
  let dayIndex;

  do {
    dayIndex = Math.floor(Math.random() * 7);
  } while (dayIndex === previousIndex);

  const questionText =
    language === "en"
      ? `The ${ORDINALS[dayIndex]} day of the week is`
      : `Vaaram lo ${TELUGU_ORDINALS[dayIndex]} roju`;

  const correctDay = DAYS[dayIndex];

  const wrongOptions = shuffleArray(
    DAYS.filter((_, index) => index !== dayIndex)
  ).slice(0, 3);

  const options = shuffleArray([
    correctDay,
    ...wrongOptions,
  ]);

  return {
    id: dayIndex,
    text: questionText,
    options: options.map((day) => day[language]),
    answer: correctDay[language],
  };
};

function WeekQuiz({ language, onBack }) {
  // SUPPORT BOTH "en"/"te" AND "english"/"telugu"
  const quizLanguage =
    language === "te" || language === "telugu"
      ? "te"
      : "en";

  const [selectedDuration, setSelectedDuration] =
    useState(5);

  const [quizStarted, setQuizStarted] =
    useState(false);

  const [quizCompleted, setQuizCompleted] =
    useState(false);

  const [timeLeft, setTimeLeft] =
    useState(5 * 60);

  const [question, setQuestion] = useState(() =>
    generateQuestion(quizLanguage)
  );

  const [selectedAnswer, setSelectedAnswer] =
    useState(null);

  const [questionNumber, setQuestionNumber] =
    useState(1);

  const [history, setHistory] = useState([]);

  // TIMER
  useEffect(() => {
    if (!quizStarted || quizCompleted) return;

    const timer = setInterval(() => {
      setTimeLeft((previous) =>
        Math.max(previous - 1, 0)
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [quizStarted, quizCompleted]);

  // AUTOMATICALLY FINISH WHEN TIME REACHES ZERO
  useEffect(() => {
    if (quizStarted && timeLeft === 0) {
      setQuizCompleted(true);
    }
  }, [quizStarted, timeLeft]);

  // START QUIZ
  const startQuiz = () => {
    setQuestion(generateQuestion(quizLanguage));
    setSelectedAnswer(null);
    setQuestionNumber(1);
    setHistory([]);
    setTimeLeft(selectedDuration * 60);
    setQuizCompleted(false);
    setQuizStarted(true);
  };

  // SUBMIT ANSWER AND MOVE TO NEXT QUESTION
  const submitAnswer = () => {
    if (
      selectedAnswer === null ||
      quizCompleted ||
      timeLeft === 0
    ) {
      return;
    }

    const record = {
      number: questionNumber,
      question: question.text,
      correctAnswer: question.answer,
      selectedAnswer,
      isCorrect: selectedAnswer === question.answer,
    };

    setHistory((previous) => [...previous, record]);

    setQuestion(
      generateQuestion(quizLanguage, question.id)
    );

    setSelectedAnswer(null);

    setQuestionNumber((previous) => previous + 1);
  };

  // END TEST
  const endTest = () => {
    setQuizCompleted(true);
  };

  // RESTART QUIZ
  const restartQuiz = () => {
    setQuizStarted(false);
    setQuizCompleted(false);
    setSelectedAnswer(null);
    setQuestionNumber(1);
    setHistory([]);
    setTimeLeft(selectedDuration * 60);
    setQuestion(generateQuestion(quizLanguage));
  };

  // BACK TO QUIZ SETUP
  const backToSetup = () => {
    setQuizStarted(false);
    setQuizCompleted(false);
    setSelectedAnswer(null);
    setQuestionNumber(1);
    setHistory([]);
    setTimeLeft(selectedDuration * 60);
    setQuestion(generateQuestion(quizLanguage));
  };

  // RESULT HISTORY
  const resultHistory = quizCompleted
    ? [
        ...history,
        {
          number: questionNumber,
          question: question.text,
          correctAnswer: question.answer,
          selectedAnswer: null,
          isCorrect: false,
        },
      ]
    : history;

  // RESULT CALCULATIONS
  const correctCount = history.filter(
    (item) => item.isCorrect
  ).length;

  const incorrectCount = history.filter(
    (item) => !item.isCorrect
  ).length;

  const unansweredCount = quizCompleted ? 1 : 0;

  const totalQuestions = resultHistory.length;

  const accuracy =
    totalQuestions > 0
      ? Math.round(
          (correctCount / totalQuestions) * 100
        )
      : 0;

  // =========================================
  // TIMER SETUP SCREEN
  // =========================================

  if (!quizStarted && !quizCompleted) {
    return (
      <main className="week-quiz-page">
        <button
          className="week-quiz-back-button"
          onClick={onBack}
          type="button"
        >
          ← BACK TO PRACTICE
        </button>

        <section className="week-quiz-setup-card">
          <div className="week-quiz-icon">📆</div>

          <span className="week-quiz-eyebrow">
            CALENDAR PRACTICE
          </span>

          <h1>Week Quiz</h1>

          <p className="week-quiz-description">
            Answer as many questions as you can before
            the time runs out.
          </p>

          <div className="week-quiz-setting">
            <label>Select Time Limit</label>

            <div className="week-quiz-timer-options">
              {TIMER_OPTIONS.map((duration) => (
                <button
                  key={duration}
                  type="button"
                  className={
                    selectedDuration === duration
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setSelectedDuration(duration)
                  }
                >
                  {duration}
                  <small>min</small>
                </button>
              ))}
            </div>
          </div>

          <button
            className="week-quiz-primary-button"
            onClick={startQuiz}
            type="button"
          >
            ▶ Start Quiz
          </button>
        </section>
      </main>
    );
  }

  // =========================================
  // RESULTS AND ANALYSIS SCREEN
  // =========================================

  if (quizCompleted) {
    return (
      <main className="week-quiz-page">
        <button
          className="week-quiz-back-button"
          onClick={onBack}
          type="button"
        >
          ← BACK TO PRACTICE
        </button>

        <section className="week-quiz-result-card">
          <div className="week-quiz-icon">🏆</div>

          <span className="week-quiz-eyebrow">
            CALENDAR PRACTICE
          </span>

          <h1>Quiz Completed!</h1>

          <p className="week-quiz-description">
            Great effort! Here is your performance analysis.
          </p>

          <div className="week-quiz-score">
            <span>Your Score</span>

            <strong>
              {correctCount} / {totalQuestions}
            </strong>

            <span>{accuracy}% Accuracy</span>
          </div>

          <div className="week-quiz-result-stats">
            <div className="week-quiz-stat correct">
              <strong>{correctCount}</strong>
              <span>Correct</span>
            </div>

            <div className="week-quiz-stat incorrect">
              <strong>{incorrectCount}</strong>
              <span>Incorrect</span>
            </div>

            <div className="week-quiz-stat unanswered">
              <strong>{unansweredCount}</strong>
              <span>Unanswered</span>
            </div>
          </div>

          <h2 className="week-quiz-analysis-title">
            Question Analysis
          </h2>

          <div className="week-quiz-analysis-list">
            {resultHistory.map((item) => (
              <div
                className={`week-quiz-analysis-item ${
                  item.selectedAnswer === null
                    ? "not-answered"
                    : item.isCorrect
                    ? "answer-correct"
                    : "answer-incorrect"
                }`}
                key={item.number}
              >
                <div className="week-quiz-analysis-question">
                  <strong>Q{item.number}.</strong>
                  <span>{item.question}</span>
                </div>

                <div className="week-quiz-analysis-answer">
                  Your answer:{" "}
                  <strong>
                    {item.selectedAnswer === null
                      ? "Not answered"
                      : item.selectedAnswer}
                  </strong>
                </div>

                <div className="week-quiz-analysis-answer">
                  Correct answer:{" "}
                  <strong>{item.correctAnswer}</strong>
                </div>

                <span className="week-quiz-analysis-status">
                  {item.selectedAnswer === null
                    ? "Not Answered"
                    : item.isCorrect
                    ? "✓ Correct"
                    : "✗ Incorrect"}
                </span>
              </div>
            ))}
          </div>

          <button
            className="week-quiz-primary-button"
            onClick={restartQuiz}
            type="button"
          >
            Play Again
          </button>

          <button
            className="week-quiz-secondary-button"
            onClick={backToSetup}
            type="button"
          >
            Back to Quiz Setup
          </button>
        </section>
      </main>
    );
  }

  // =========================================
  // ACTIVE QUIZ SCREEN
  // =========================================

  return (
    <main className="week-quiz-page">
      <header className="week-quiz-header">
        <button
          className="week-quiz-back-button week-quiz-active-back"
          onClick={onBack}
          type="button"
        >
          ← BACK TO PRACTICE
        </button>

        <div className="week-quiz-heading">
          <span className="week-quiz-eyebrow">
            CALENDAR QUIZ
          </span>

          <h1>Week Quiz</h1>

          <p>Choose the correct answer.</p>
        </div>

        <button
          className="week-quiz-end-button week-quiz-header-end"
          onClick={endTest}
          type="button"
        >
          ⛔ End Test
        </button>
      </header>

      <section className="week-quiz-card">
        <div className="week-quiz-info">
          <span>Question {questionNumber}</span>

          <span>Answered: {history.length}</span>

          <span>{selectedDuration} min test</span>
        </div>

        <div className="week-quiz-timer-display">
          ⏰ Time Left: {formatTime(timeLeft)}
        </div>

        <div className="week-quiz-question">
          {question.text}?
        </div>

        <p className="week-quiz-instruction">
          Select one answer and click Next.
        </p>

        <div className="week-quiz-answer-options">
          {question.options.map((option, index) => (
            <button
              type="button"
              key={`${questionNumber}-${option}`}
              className={
                selectedAnswer === option
                  ? "selected"
                  : ""
              }
              onClick={() => setSelectedAnswer(option)}
              aria-pressed={selectedAnswer === option}
            >
              <span>
                {String.fromCharCode(65 + index)}
              </span>

              {option}
            </button>
          ))}
        </div>

        <button
          className="week-quiz-primary-button"
          onClick={submitAnswer}
          disabled={
            selectedAnswer === null || timeLeft === 0
          }
          type="button"
        >
          ➡ Next
        </button>

        <button
          className="week-quiz-end-button week-quiz-end-middle"
          onClick={endTest}
          type="button"
        >
          ⛔ End Test
        </button>
      </section>
    </main>
  );
}

export default WeekQuiz;
