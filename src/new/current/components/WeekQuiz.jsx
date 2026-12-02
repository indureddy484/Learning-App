
import React, { useEffect, useState } from "react";
import "./WeekQuiz.css";

const TIMER_OPTIONS = [2, 5, 10, 15, 20];

const DAYS = [
  "Sunday", "Monday", "Tuesday", "Wednesday",
  "Thursday", "Friday", "Saturday",
];

const ORDINALS = [
  "first", "second", "third", "fourth",
  "fifth", "sixth", "seventh",
];

const shuffle = (items) => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const ordinalNumber = (number) => {
  if (number % 100 >= 11 && number % 100 <= 13) return `${number}th`;
  if (number % 10 === 1) return `${number}st`;
  if (number % 10 === 2) return `${number}nd`;
  if (number % 10 === 3) return `${number}rd`;
  return `${number}th`;
};

const makeLevel2Question = () => {
  const blankCount = Math.random() < 0.5 ? 1 : 2;
  const length = blankCount === 1 ? 3 : 4;
  const start = Math.floor(Math.random() * 7);

  const sequence = Array.from(
    { length },
    (_, index) => DAYS[(start + index) % 7]
  );

  const positions = shuffle(
    Array.from({ length }, (_, index) => index)
  ).slice(0, blankCount).sort((a, b) => a - b);

  const answers = positions.map((index) => sequence[index]);
  const answer = answers.join(" / ");

  const display = sequence.map((day, index) =>
    positions.includes(index) ? "__________" : day
  );

  const wrongOptions = [];

  while (wrongOptions.length < 3) {
    const wrong = shuffle(DAYS)
      .filter((day) => !answers.includes(day))
      .slice(0, blankCount)
      .join(" / ");

    if (wrong !== answer && !wrongOptions.includes(wrong)) {
      wrongOptions.push(wrong);
    }
  }

  return {
    display,
    answer,
    options: shuffle([answer, ...wrongOptions]),
  };
};

const generateQuestion = (level, language) => {
  if (level === "2") {
    return { type: 2, ...makeLevel2Question() };
  }

  if (level === "3") {
    return { type: 3, days: shuffle(DAYS), answer: DAYS };
  }

  const index = Math.floor(Math.random() * 7);
  const answer = DAYS[index];

  return {
    type: 1,
    text: language === "en"
      ? `The ${ORDINALS[index]} day of the week is`
      : `Week lo ${ordinalNumber(index + 1)} day enti?`,
    answer,
    options: shuffle([
      answer,
      ...shuffle(DAYS.filter((day) => day !== answer)).slice(0, 3),
    ]),
  };
};

const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
};

function WeekQuiz({ language = "en", level = "1", onBack }) {
  const quizLanguage =
    language === "te" || language === "telugu" ? "te" : "en";

  const quizLevel = String(level);

  const [selectedDuration, setSelectedDuration] = useState(5);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300);

  const [question, setQuestion] = useState(() =>
    generateQuestion(quizLevel, quizLanguage)
  );

  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [history, setHistory] = useState([]);

  const [arrangeMode, setArrangeMode] = useState("drag");
  const [arrangedDays, setArrangedDays] = useState([]);
  const [tapAnswers, setTapAnswers] = useState([]);
  const [dragIndex, setDragIndex] = useState(null);

  useEffect(() => {
    if (!quizStarted || quizCompleted) return;

    const timer = setInterval(() => {
      setTimeLeft((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [quizStarted, quizCompleted]);

  useEffect(() => {
    if (quizStarted && timeLeft === 0 && !quizCompleted) {
      setQuizCompleted(true);
    }
  }, [quizStarted, timeLeft, quizCompleted]);

  const resetCurrentQuestion = (nextQuestion) => {
    setQuestion(nextQuestion);
    setSelectedAnswer(null);
    setArrangedDays(nextQuestion.type === 3 ? shuffle(DAYS) : []);
    setTapAnswers([]);
  };

  const startQuiz = () => {
    const nextQuestion = generateQuestion(quizLevel, quizLanguage);
    resetCurrentQuestion(nextQuestion);
    setQuestionNumber(1);
    setHistory([]);
    setTimeLeft(selectedDuration * 60);
    setQuizCompleted(false);
    setQuizStarted(true);
  };

  const getCurrentSelection = () => {
    if (question.type === 3) {
      return arrangeMode === "drag" ? arrangedDays : tapAnswers;
    }
    return selectedAnswer;
  };

  const isCurrentCorrect = () => {
    if (question.type === 3) {
      const current = getCurrentSelection();
      return current.length === 7 &&
        current.every((day, index) => day === DAYS[index]);
    }

    return selectedAnswer === question.answer;
  };

  const submitAnswer = () => {
    if (quizCompleted || timeLeft === 0) return;

    const selection = getCurrentSelection();

    if (question.type === 3) {
      if (selection.length !== 7) return;
    } else if (selection === null) {
      return;
    }

    const correct = isCurrentCorrect();

    const record = {
      number: questionNumber,
      question: question.type === 1
        ? question.text
        : question.type === 2
        ? question.display.join(", ")
        : "Arrange the weekdays in the correct order",
      correctAnswer: question.type === 3
        ? DAYS.join(" → ")
        : question.answer,
      selectedAnswer: question.type === 3
        ? selection.join(" → ")
        : selection,
      isCorrect: correct,
    };

    setHistory((previous) => [...previous, record]);

    const nextQuestion = generateQuestion(quizLevel, quizLanguage);
    resetCurrentQuestion(nextQuestion);
    setQuestionNumber((previous) => previous + 1);
  };

  const finishQuiz = () => {
    if (!quizStarted || quizCompleted) return;
    setQuizCompleted(true);
  };

  const restartQuiz = () => {
    setQuizStarted(false);
    setQuizCompleted(false);
    setSelectedAnswer(null);
    setQuestionNumber(1);
    setHistory([]);
    setTimeLeft(selectedDuration * 60);
    resetCurrentQuestion(generateQuestion(quizLevel, quizLanguage));
  };

  const currentSelection = getCurrentSelection();

  const currentRecord = {
    number: questionNumber,
    question: question.type === 1
      ? question.text
      : question.type === 2
      ? question.display.join(", ")
      : "Arrange the weekdays in the correct order",
    correctAnswer: question.type === 3
      ? DAYS.join(" → ")
      : question.answer,
    selectedAnswer: question.type === 3
      ? currentSelection.join(" → ")
      : currentSelection,
    isCorrect: isCurrentCorrect(),
  };

  const resultHistory = quizCompleted
    ? [
        ...history,
        ...(currentSelection !== null &&
          (question.type !== 3 || currentSelection.length > 0)
          ? [currentRecord]
          : [{
              ...currentRecord,
              selectedAnswer: null,
              isCorrect: false,
            }]),
      ]
    : history;

  const correctCount = resultHistory.filter((item) => item.isCorrect).length;
  const incorrectCount = resultHistory.filter(
    (item) => item.selectedAnswer !== null && !item.isCorrect
  ).length;
  const unansweredCount = resultHistory.filter(
    (item) => item.selectedAnswer === null
  ).length;

  const totalQuestions = resultHistory.length;
  const accuracy = totalQuestions
    ? Math.round((correctCount / totalQuestions) * 100)
    : 0;

  const moveDraggedDay = (targetIndex) => {
    if (dragIndex === null || dragIndex === targetIndex) return;

    setArrangedDays((previous) => {
      const updated = [...previous];
      const [moved] = updated.splice(dragIndex, 1);
      updated.splice(targetIndex, 0, moved);
      return updated;
    });

    setDragIndex(null);
  };

  const selectTapDay = (day) => {
    if (tapAnswers.includes(day)) return;
    setTapAnswers((previous) => [...previous, day]);
  };

  const levelNames = {
    "1": "Identify the Day",
    "2": "Fill in the Blanks",
    "3": "Arrange the Weekdays",
  };

  // QUIZ SETUP
  if (!quizStarted && !quizCompleted) {
    return (
      <main className="week-quiz-page">
        <button className="week-quiz-back-button" onClick={onBack} type="button">
          ← BACK TO PRACTICE
        </button>

        <section className="week-quiz-setup-card">
          <div className="week-quiz-icon">📆</div>
          <span className="week-quiz-eyebrow">CALENDAR PRACTICE</span>
          <h1>Week Quiz – Level {quizLevel}</h1>
          <p className="week-quiz-description">
            {levelNames[quizLevel]} · {quizLanguage === "en" ? "English" : "Telugu"}
          </p>

          <div className="week-quiz-setting">
            <label>Select Time Limit</label>
            <div className="week-quiz-timer-options">
              {TIMER_OPTIONS.map((duration) => (
                <button
                  key={duration}
                  type="button"
                  className={selectedDuration === duration ? "active" : ""}
                  onClick={() => setSelectedDuration(duration)}
                >
                  {duration}<small>min</small>
                </button>
              ))}
            </div>
          </div>

          <button className="week-quiz-primary-button" onClick={startQuiz} type="button">
            ▶ Start Quiz
          </button>
        </section>
      </main>
    );
  }

  // RESULTS SCREEN
  if (quizCompleted) {
    return (
      <main className="week-quiz-page">
        <button className="week-quiz-back-button" onClick={onBack} type="button">
          ← BACK TO PRACTICE
        </button>

        <section className="week-quiz-result-card">
          <div className="week-quiz-icon">🏆</div>
          <span className="week-quiz-eyebrow">WEEK LEVEL {quizLevel}</span>
          <h1>Quiz Completed!</h1>
          <p className="week-quiz-description">Here is your performance analysis.</p>

          <div className="week-quiz-score">
            <span>Your Score</span>
            <strong>{correctCount} / {totalQuestions}</strong>
            <span>{accuracy}% Accuracy</span>
          </div>

          <div className="week-quiz-result-stats">
            <div className="week-quiz-stat correct">
              <strong>{correctCount}</strong><span>Correct</span>
            </div>
            <div className="week-quiz-stat incorrect">
              <strong>{incorrectCount}</strong><span>Incorrect</span>
            </div>
            <div className="week-quiz-stat unanswered">
              <strong>{unansweredCount}</strong><span>Unanswered</span>
            </div>
          </div>

          <h2 className="week-quiz-analysis-title">Question Analysis</h2>

          <div className="week-quiz-analysis-list">
            {resultHistory.map((item) => (
              <article
                className={`week-quiz-analysis-item ${
                  item.selectedAnswer === null
                    ? "not-answered"
                    : item.isCorrect
                    ? "answer-correct"
                    : "answer-incorrect"
                }`}
                key={item.number}
              >
                <strong>Q{item.number}. {item.question}</strong>
                <p>Your answer: <b>{item.selectedAnswer ?? "Not answered"}</b></p>
                <p>Correct answer: <b>{item.correctAnswer}</b></p>
                <span className="week-quiz-analysis-status">
                  {item.selectedAnswer === null
                    ? "Not Answered"
                    : item.isCorrect
                    ? "✓ Correct"
                    : "✗ Incorrect"}
                </span>
              </article>
            ))}
          </div>

          <button className="week-quiz-primary-button" onClick={restartQuiz} type="button">
            Play Again
          </button>
          <button className="week-quiz-secondary-button" onClick={onBack} type="button">
            Back to Practice
          </button>
        </section>
      </main>
    );
  }

  // ACTIVE QUIZ
  return (
    <main className="week-quiz-page">
      <header className="week-quiz-header">
        <button className="week-quiz-back-button week-quiz-active-back" onClick={onBack} type="button">
          ← BACK TO PRACTICE
        </button>

        <div className="week-quiz-heading">
          <span className="week-quiz-eyebrow">WEEK LEVEL {quizLevel}</span>
          <h1>Week Quiz</h1>
          <p>{levelNames[quizLevel]}</p>
        </div>

        <button className="week-quiz-end-button week-quiz-header-end" onClick={finishQuiz} type="button">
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

        {question.type === 1 && (
          <>
            <div className="week-quiz-question">{question.text}</div>
            <div className="week-quiz-answer-options">
              {question.options.map((option, index) => (
                <button
                  key={option}
                  type="button"
                  className={selectedAnswer === option ? "selected" : ""}
                  onClick={() => setSelectedAnswer(option)}
                >
                  <span>{String.fromCharCode(65 + index)}</span>{option}
                </button>
              ))}
            </div>
          </>
        )}

        {question.type === 2 && (
          <>
            <div className="week-quiz-question">Fill in the missing day(s):</div>
            <div className="week-blank-sequence">
              {question.display.map((item, index) => (
                <span key={index} className={item === "__________" ? "week-blank" : "week-day-chip"}>
                  {item}
                </span>
              ))}
            </div>
            <div className="week-quiz-answer-options">
              {question.options.map((option, index) => (
                <button
                  key={option}
                  type="button"
                  className={selectedAnswer === option ? "selected" : ""}
                  onClick={() => setSelectedAnswer(option)}
                >
                  <span>{String.fromCharCode(65 + index)}</span>{option}
                </button>
              ))}
            </div>
          </>
        )}

        {question.type === 3 && (
          <>
            <div className="week-quiz-question">
              Arrange the weekdays in the correct order.
            </div>

            <div className="week-arrange-mode">
              <button
                type="button"
                className={arrangeMode === "drag" ? "active" : ""}
                onClick={() => {
                  setArrangeMode("drag");
                  setArrangedDays(shuffle(DAYS));
                  setTapAnswers([]);
                }}
              >
                Drag &amp; Drop
              </button>
              <button
                type="button"
                className={arrangeMode === "tap" ? "active" : ""}
                onClick={() => {
                  setArrangeMode("tap");
                  setTapAnswers([]);
                  setArrangedDays([]);
                }}
              >
                Tap in Order
              </button>
            </div>

            {arrangeMode === "drag" ? (
              <div className="week-arrange-list">
                {arrangedDays.map((day, index) => (
                  <button
                    key={day}
                    type="button"
                    draggable
                    className="week-arrange-item"
                    onDragStart={() => setDragIndex(index)}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={() => moveDraggedDay(index)}
                  >
                    <span>{index + 1}</span>{day}<small>☰</small>
                  </button>
                ))}
              </div>
            ) : (
              <>
                <div className="week-tap-answer">
                  {tapAnswers.map((day, index) => (
                    <button
                      type="button"
                      key={day}
                      onClick={() => setTapAnswers((previous) => previous.filter((item) => item !== day))}
                    >
                      {index + 1}. {day} ×
                    </button>
                  ))}
                </div>

                <div className="week-tap-options">
                  {question.days
                    .filter((day) => !tapAnswers.includes(day))
                    .map((day) => (
                      <button type="button" key={day} onClick={() => selectTapDay(day)}>
                        {day}
                      </button>
                    ))}
                </div>
              </>
            )}
          </>
        )}

        <p className="week-quiz-instruction">
          {question.type === 3
            ? "Arrange all seven days, then click Next."
            : "Select one answer and click Next."}
        </p>

        <button
          className="week-quiz-primary-button"
          onClick={submitAnswer}
          disabled={
            question.type === 3
              ? (arrangeMode === "drag" ? arrangedDays.length !== 7 : tapAnswers.length !== 7)
              : selectedAnswer === null
          }
          type="button"
        >
          ➡ Next
        </button>

        <button className="week-quiz-end-button week-quiz-end-middle" onClick={finishQuiz} type="button">
          ⛔ End Test
        </button>
      </section>
    </main>
  );
}

export default WeekQuiz;
