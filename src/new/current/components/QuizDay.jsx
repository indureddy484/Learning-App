import React, { useEffect, useState } from "react";
import "./QuizDay.css";

const TIMER_OPTIONS = [2, 5, 10, 15, 20];

const DAYS = [
  { english: "Monday", telugu: "Somavaram" },
  { english: "Tuesday", telugu: "Mangalavaram" },
  { english: "Wednesday", telugu: "Budhavaram" },
  { english: "Thursday", telugu: "Guruvaram" },
  { english: "Friday", telugu: "Sukravaram" },
  { english: "Saturday", telugu: "Sanivaram" },
  { english: "Sunday", telugu: "Adivaram" },
];

const QUESTION_TYPES = [
  {
    id: "today-tomorrow",
    offset: 1,
    english: (day) => `If today is ${day}, what day will tomorrow be?`,
    telugu: (day) => `Okkavela ivvala ${day} ayyithe, repu em day avtadi?`,
  },
  {
    id: "today-yesterday",
    offset: -1,
    english: (day) => `If today is ${day}, what day was yesterday?`,
    telugu: (day) => `Okkavela ivvala ${day} ayyithe, ninna em day avtadi?`,
  },
  {
    id: "yesterday-today",
    offset: 1,
    english: (day) => `If yesterday was ${day}, what day is today?`,
    telugu: (day) => `Okkavela ninna ${day} ayyithe, ivvala em day avtadi?`,
  },
  {
    id: "tomorrow-today",
    offset: -1,
    english: (day) => `If tomorrow is ${day}, what day is today?`,
    telugu: (day) => `Okkavela repu ${day} ayyithe, ivvala em day avtadi?`,
  },
  {
    id: "yesterday-tomorrow",
    offset: 2,
    english: (day) => `If yesterday was ${day}, what day will tomorrow be?`,
    telugu: (day) => `Okkavela ninna ${day} ayyithe, repu em day avtadi?`,
  },
  {
    id: "tomorrow-yesterday",
    offset: -2,
    english: (day) => `If tomorrow is ${day}, what day was yesterday?`,
    telugu: (day) => `Okkavela repu ${day} ayyithe, ninna em day avtadi?`,
  },
  {
    id: "day-after-tomorrow",
    offset: 2,
    english: (day) => `If today is ${day}, what day will the day after tomorrow be?`,
    telugu: (day) => `Okkavela ivvala ${day} ayyithe, ellundi em day avtadi?`,
  },
  {
    id: "day-before-yesterday",
    offset: -2,
    english: (day) => `If today is ${day}, what day was the day before yesterday?`,
    telugu: (day) => `Okkavela ivvala ${day} ayyithe, monna em day?`,
  },
];

const shuffle = (items) => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remaining
  ).padStart(2, "0")}`;
};

const getDayIndex = (index) => (index + 7) % 7;

const generateQuestion = (language, previousQuestionId = null) => {
  let questionType;

  do {
    questionType =
      QUESTION_TYPES[
        Math.floor(Math.random() * QUESTION_TYPES.length)
      ];
  } while (
    QUESTION_TYPES.length > 1 &&
    questionType.id === previousQuestionId
  );

  const givenDayIndex = Math.floor(Math.random() * 7);

  const answerIndex = getDayIndex(
    givenDayIndex + questionType.offset
  );

  const correctAnswer = DAYS[answerIndex][language];

  const wrongAnswers = DAYS
    .filter((_, index) => index !== answerIndex)
    .map((day) => day[language]);

  const options = shuffle([
    correctAnswer,
    ...shuffle(wrongAnswers).slice(0, 3),
  ]);

  return {
    id: questionType.id,
    question:
      language === "english"
        ? questionType.english(DAYS[givenDayIndex].english)
        : questionType.telugu(DAYS[givenDayIndex].english),
    correctAnswer,
    options,
  };
};

function QuizDay({ language, onBack }) {
  const [selectedDuration, setSelectedDuration] = useState(5);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);

  const [timeLeft, setTimeLeft] = useState(5 * 60);
  const [question, setQuestion] = useState(() =>
    generateQuestion(language)
  );

  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [history, setHistory] = useState([]);

  // TIMER
  useEffect(() => {
    if (!quizStarted || quizCompleted) return;

    const timer = setInterval(() => {
      setTimeLeft((previous) => Math.max(previous - 1, 0));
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
    setQuestion(generateQuestion(language));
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
      question: question.question,
      correctAnswer: question.correctAnswer,
      selectedAnswer,
      isCorrect: selectedAnswer === question.correctAnswer,
    };

    setHistory((previous) => [...previous, record]);

    setQuestion((previousQuestion) =>
      generateQuestion(language, previousQuestion.id)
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
    setQuestion(generateQuestion(language));
  };

  // RETURN TO QUIZ SETUP
  const backToSetup = () => {
    setQuizStarted(false);
    setQuizCompleted(false);
    setSelectedAnswer(null);
    setQuestionNumber(1);
    setHistory([]);
    setTimeLeft(selectedDuration * 60);
    setQuestion(generateQuestion(language));
  };

  // INCLUDE CURRENT QUESTION AS UNANSWERED
  const resultHistory = quizCompleted
    ? [
        ...history,
        {
          number: questionNumber,
          question: question.question,
          correctAnswer: question.correctAnswer,
          selectedAnswer: null,
          isCorrect: false,
        },
      ]
    : history;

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
      ? Math.round((correctCount / totalQuestions) * 100)
      : 0;

  // =========================================
  // TIMER SETUP SCREEN
  // =========================================

  if (!quizStarted && !quizCompleted) {
    return (
      <main className="day-quiz-page">
        <button
          className="day-quiz-back-button"
          onClick={onBack}
          type="button"
        >
          ← BACK TO PRACTICE
        </button>

        <section className="day-quiz-setup-card">
          <div className="day-quiz-icon">🗓️</div>

          <span className="day-quiz-eyebrow">
            CALENDAR PRACTICE
          </span>

          <h1>Day Quiz</h1>

          <p className="day-quiz-description">
            Answer as many questions as you can before the time runs out.
          </p>

          <div className="day-quiz-setting">
            <label>Select Time Limit</label>

            <div className="day-quiz-timer-options">
              {TIMER_OPTIONS.map((duration) => (
                <button
                  key={duration}
                  type="button"
                  className={
                    selectedDuration === duration ? "active" : ""
                  }
                  onClick={() => setSelectedDuration(duration)}
                >
                  {duration}
                  <small>min</small>
                </button>
              ))}
            </div>
          </div>

          <button
            className="day-quiz-primary-button"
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
      <main className="day-quiz-page">
        <button
          className="day-quiz-back-button"
          onClick={onBack}
          type="button"
        >
          ← BACK TO PRACTICE
        </button>

        <section className="day-quiz-result-card">
          <div className="day-quiz-icon">🏆</div>

          <span className="day-quiz-eyebrow">
            CALENDAR PRACTICE
          </span>

          <h1>Quiz Completed!</h1>

          <p className="day-quiz-description">
            Great effort! Here is your performance analysis.
          </p>

          <div className="day-quiz-score">
            <span>Your Score</span>

            <strong>
              {correctCount} / {totalQuestions}
            </strong>

            <span>{accuracy}% Accuracy</span>
          </div>

          <div className="day-quiz-result-stats">
            <div className="day-quiz-stat correct">
              <strong>{correctCount}</strong>
              <span>Correct</span>
            </div>

            <div className="day-quiz-stat incorrect">
              <strong>{incorrectCount}</strong>
              <span>Incorrect</span>
            </div>

            <div className="day-quiz-stat unanswered">
              <strong>{unansweredCount}</strong>
              <span>Unanswered</span>
            </div>
          </div>

          <h2 className="day-quiz-analysis-title">
            Question Analysis
          </h2>

          <div className="day-quiz-analysis-list">
            {resultHistory.map((item) => (
              <div
                className={`day-quiz-analysis-item ${
                  item.selectedAnswer === null
                    ? "not-answered"
                    : item.isCorrect
                    ? "answer-correct"
                    : "answer-incorrect"
                }`}
                key={item.number}
              >
                <div className="day-quiz-analysis-question">
                  <strong>Q{item.number}.</strong>
                  <span>{item.question}</span>
                </div>

                <div className="day-quiz-analysis-answer">
                  Your answer:{" "}
                  <strong>
                    {item.selectedAnswer === null
                      ? "Not answered"
                      : item.selectedAnswer}
                  </strong>
                </div>

                <div className="day-quiz-analysis-answer">
                  Correct answer:{" "}
                  <strong>{item.correctAnswer}</strong>
                </div>

                <span className="day-quiz-analysis-status">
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
            className="day-quiz-primary-button"
            onClick={restartQuiz}
            type="button"
          >
            Play Again
          </button>

          <button
            className="day-quiz-secondary-button"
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
    <main className="day-quiz-page">
      <header className="day-quiz-header">
        <button
          className="day-quiz-back-button day-quiz-active-back"
          onClick={onBack}
          type="button"
        >
          ← BACK TO PRACTICE
        </button>

        <div className="day-quiz-heading">
          <span className="day-quiz-eyebrow">CALENDAR QUIZ</span>
          <h1>Day Quiz</h1>
          <p>Choose the correct answer.</p>
        </div>

        <button
          className="day-quiz-end-button day-quiz-header-end"
          onClick={endTest}
          type="button"
        >
          ⛔ End Test
        </button>
      </header>

      <section className="day-quiz-card">
        <div className="day-quiz-info">
          <span>Question {questionNumber}</span>
          <span>Answered: {history.length}</span>
          <span>{selectedDuration} min test</span>
        </div>

        <div className="day-quiz-timer-display">
          ⏰ Time Left: {formatTime(timeLeft)}
        </div>

        <div className="day-quiz-question">
          {question.question}
        </div>

        <p className="day-quiz-instruction">
          Select one answer and click Next.
        </p>

        <div className="day-quiz-answer-options">
          {question.options.map((option, index) => (
            <button
              type="button"
              key={`${questionNumber}-${option}`}
              className={
                selectedAnswer === option ? "selected" : ""
              }
              onClick={() => setSelectedAnswer(option)}
              aria-pressed={selectedAnswer === option}
            >
              <span>{String.fromCharCode(65 + index)}</span>
              {option}
            </button>
          ))}
        </div>

        <button
          className="day-quiz-primary-button"
          onClick={submitAnswer}
          disabled={selectedAnswer === null || timeLeft === 0}
          type="button"
        >
          ➡ Next
        </button>

        <button
          className="day-quiz-end-button day-quiz-end-middle"
          onClick={endTest}
          type="button"
        >
          ⛔ End Test
        </button>
      </section>
    </main>
  );
}

export default QuizDay;