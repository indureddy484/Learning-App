
import React, { useEffect, useRef, useState } from "react";
import "./MonthQuiz.css";

const TIMER_OPTIONS = [2, 5, 10, 15, 20];

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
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

const getMonthOrdinal = (number) => {
  if (number % 100 >= 11 && number % 100 <= 13) {
    return `${number}th month`;
  }

  switch (number % 10) {
    case 1: return `${number}st month`;
    case 2: return `${number}nd month`;
    case 3: return `${number}rd month`;
    default: return `${number}th month`;
  }
};

// LEVEL 3: FILL IN THE BLANKS
const makeLevel3Question = (lang) => {
  const blankCount = Math.random() < 0.5 ? 2 : 3;
  const length = blankCount + 2;
  const start = Math.floor(Math.random() * 12);

  const sequence = Array.from(
    { length },
    (_, index) => MONTHS[(start + index) % 12]
  );

  const answers = sequence.slice(1, -1);

  const display = sequence.map((month, index) =>
    index === 0 || index === sequence.length - 1
      ? month
      : "____________"
  );

  const wrongOptions = shuffle(
    MONTHS.filter((month) => !answers.includes(month))
  ).slice(0, 6 - blankCount);

  return {
    type: 3,
    prompt:
      lang === "en"
        ? "Fill in the missing months:"
        : "Missing months ni fill cheyyandi:",
    display,
    blankCount,
    answers,
    answer: answers.join(" → "),
    options: shuffle([...answers, ...wrongOptions]),
  };
};

// LEVEL 4: ARRANGE MONTHS
const makeLevel4Question = (lang) => ({
  type: 4,
  prompt:
    lang === "en"
      ? "Arrange all 12 months in the correct order."
      : "12 months ni correct order lo arrange cheyyandi.",
  months: shuffle(MONTHS),
  answer: MONTHS,
});

// GENERATE QUESTIONS
function makeQuestion(level, lang) {
  if (level === "3") {
    return makeLevel3Question(lang);
  }

  if (level === "4") {
    return makeLevel4Question(lang);
  }

  const idx = Math.floor(Math.random() * 12);
  const month = MONTHS[idx];

  let prompt;
  let answer;
  let pool;

  if (level === "1") {
    const types = [
      {
        offset: 1,
        en: `If this month is ${month}, what will next month be?`,
        te: `okkavela present month ${month} ayithe, next month emiti?`,
      },
      {
        offset: -1,
        en: `If this month is ${month}, what was last month?`,
        te: `okkavela present month ${month} ayithe, last month emiti?`,
      },
      {
        offset: 1,
        en: `If last month was ${month}, what is the present month?`,
        te: `okkavela last month ${month} ayithe, present month emiti?`,
      },
      {
        offset: 1,
        en: `If next month is ${month}, what is the present month?`,
        te: `okkavela next month ${month} ayithe, present month emiti?`,
      },
      {
        offset: 2,
        en: `If last month was ${month}, what will next month be?`,
        te: `okkavela last month ${month} ayithe, next month emiti?`,
      },
      {
        offset: -2,
        en: `If next month is ${month}, what was last month?`,
        te: `okkavela next month ${month} ayithe, last month emiti?`,
      },
    ];

    const type = types[Math.floor(Math.random() * types.length)];
    const answerIndex = (idx + type.offset + 12) % 12;

    prompt = lang === "en" ? type.en : type.te;
    answer = MONTHS[answerIndex];
    pool = MONTHS.filter((_, i) => i !== answerIndex);
  } else {
    const type = Math.random() < 0.5 ? "order" : "days";

    if (type === "order") {
      prompt =
        lang === "en"
          ? `${month} is which month of the year?`
          : `okkavela ${month} year lo enno month?`;

      answer = getMonthOrdinal(idx + 1);

      pool = Array.from(
        { length: 12 },
        (_, i) => getMonthOrdinal(i + 1)
      ).filter((value) => value !== answer);
    } else {
      prompt =
        lang === "en"
          ? `How many days are there in ${month}?`
          : `${month} month lo enni days untayi?`;

      answer = String(DAYS_IN_MONTH[idx]);

      pool = ["28", "29", "30", "31"].filter(
        (value) => value !== answer
      );
    }
  }

  return {
    type: Number(level),
    prompt,
    answer,
    options: shuffle([
      answer,
      ...shuffle(pool).slice(0, 3),
    ]),
  };
}

// FORMAT TIMER
const formatTime = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(
    seconds % 60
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
  const [filledMonths, setFilledMonths] = useState([]);

  const [selectedMonths, setSelectedMonths] = useState([]);
  const [availableMonths, setAvailableMonths] = useState([]);

  const [number, setNumber] = useState(1);
  const [history, setHistory] = useState([]);
  const [feedback, setFeedback] = useState("");

  const timerRef = useRef(null);
  const questionTimerRef = useRef(null);
  const completedRef = useRef(false);

  // SOUND
  const playSound = (name) => {
    const audio = new Audio(`/sounds/${name}.mp3`);
    audio.play().catch(() => {});
  };

  // TIMER
  useEffect(() => {
    if (!started || completed) return;

    const id = setInterval(() => {
      setTime((value) => Math.max(value - 1, 0));
    }, 1000);

    return () => clearInterval(id);
  }, [started, completed]);

  // FINISH WHEN TIME REACHES ZERO
  useEffect(() => {
    if (started && time === 0) {
      clearTimeout(questionTimerRef.current);
      completedRef.current = true;
      setCompleted(true);
    }
  }, [started, time]);

  // CLEAR TIMEOUTS ON UNMOUNT
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      clearTimeout(questionTimerRef.current);
    };
  }, []);

  // START QUIZ
  const start = () => {
    clearTimeout(questionTimerRef.current);

    const firstQuestion = makeQuestion(level, language);

    completedRef.current = false;

    setQuestion(firstQuestion);
    setSelected(null);
    setFilledMonths([]);
    setSelectedMonths([]);

    setAvailableMonths(
      level === "4" ? [...firstQuestion.months] : []
    );

    setFeedback("");
    setNumber(1);
    setHistory([]);
    setTime(duration * 60);
    setCompleted(false);
    setStarted(true);
  };

  // GET CURRENT ANSWER FOR RESULTS
  const getCurrentAnswer = () => {
    if (level === "4") {
      return selectedMonths.length === 12
        ? selectedMonths.join(" → ")
        : null;
    }

    if (level === "3") {
      return filledMonths.length === question.blankCount
        ? filledMonths.join(" → ")
        : null;
    }

    return selected;
  };

  // CHECK CURRENT ANSWER
  const isCurrentCorrect = () => {
    if (level === "4") {
      return (
        selectedMonths.length === 12 &&
        selectedMonths.every(
          (month, index) => month === MONTHS[index]
        )
      );
    }

    if (level === "3") {
      return (
        filledMonths.length === question.blankCount &&
        filledMonths.every(
          (month, index) => month === question.answers[index]
        )
      );
    }

    return selected !== null && selected === question.answer;
  };

  // RECORD CURRENT QUESTION
  const makeCurrentRecord = () => {
    return {
      number,
      question: question.prompt,
      correctAnswer:
        level === "4"
          ? MONTHS.join(" → ")
          : question.answer,
      selectedAnswer: getCurrentAnswer(),
      isCorrect: isCurrentCorrect(),
    };
  };

  // END TEST
  const finish = () => {
    clearTimeout(questionTimerRef.current);
    completedRef.current = true;
    setCompleted(true);
  };

  // LOAD NEXT QUESTION
  const loadNextQuestion = () => {
    if (completedRef.current) return;

    const nextQuestion = makeQuestion(level, language);

    setQuestion(nextQuestion);
    setSelected(null);
    setFilledMonths([]);
    setSelectedMonths([]);

    setAvailableMonths(
      level === "4" ? [...nextQuestion.months] : []
    );

    setFeedback("");
    setNumber((value) => value + 1);
  };

  // NEXT BUTTON FOR LEVELS 1, 2 AND 4
  const next = () => {
    if (completed || time === 0) return;

    if (level === "4") {
      if (selectedMonths.length !== 12) return;
    } else if (selected === null) {
      return;
    }

    setHistory((previous) => [
      ...previous,
      makeCurrentRecord(),
    ]);

    loadNextQuestion();
  };

  // RESET QUIZ
  const reset = () => {
    clearTimeout(questionTimerRef.current);

    const newQuestion = makeQuestion(level, language);

    completedRef.current = false;

    setStarted(false);
    setCompleted(false);
    setSelected(null);
    setFilledMonths([]);
    setSelectedMonths([]);

    setAvailableMonths(
      level === "4" ? [...newQuestion.months] : []
    );

    setFeedback("");
    setNumber(1);
    setHistory([]);
    setTime(duration * 60);
    setQuestion(newQuestion);
  };

  // LEVEL 3: FILL MONTHS ONE BY ONE
  // CHECK ONLY AFTER ALL BLANKS ARE FILLED
  const handleLevel3Answer = (month) => {
    if (
      completed ||
      time === 0 ||
      feedback === "correct" ||
      feedback === "wrong" ||
      filledMonths.includes(month) ||
      filledMonths.length >= question.blankCount
    ) {
      return;
    }

    const updatedAnswers = [...filledMonths, month];

    setFilledMonths(updatedAnswers);

    // Check after all blanks have been filled
    if (updatedAnswers.length === question.blankCount) {
      const allCorrect = updatedAnswers.every(
        (answer, index) =>
          answer === question.answers[index]
      );

      if (allCorrect) {
        const record = {
          number,
          question: question.prompt,
          correctAnswer: question.answer,
          selectedAnswer: updatedAnswers.join(" → "),
          isCorrect: true,
        };

        setHistory((previous) => [...previous, record]);
        setFeedback("correct");

        playSound("very-good");

        questionTimerRef.current = setTimeout(() => {
          if (!completedRef.current) {
            loadNextQuestion();
          }
        }, 1200);
      } else {
        setFeedback("wrong");
        playSound("try-again");

        questionTimerRef.current = setTimeout(() => {
          if (!completedRef.current) {
            setFilledMonths([]);
            setFeedback("");
          }
        }, 1000);
      }
    }
  };

  // LEVEL 4: ADD MONTH
  const addMonth = (month) => {
    if (
      completed ||
      selectedMonths.includes(month) ||
      !availableMonths.includes(month)
    ) {
      return;
    }

    setAvailableMonths((previous) =>
      previous.filter((item) => item !== month)
    );

    setSelectedMonths((previous) => [
      ...previous,
      month,
    ]);
  };

  // LEVEL 4: REMOVE MONTH
  const removeMonth = (month) => {
    if (completed) return;

    setSelectedMonths((previous) =>
      previous.filter((item) => item !== month)
    );

    setAvailableMonths((previous) =>
      shuffle([...previous, month])
    );
  };

  // LEVEL 4: DROP MONTH
  const handleMonthDrop = (event) => {
    event.preventDefault();

    if (completed) return;

    const month = event.dataTransfer.getData("text/plain");

    if (month) {
      addMonth(month);
    }
  };

  // LEVEL 4: RESET ARRANGEMENT
  const resetArrangement = () => {
    if (completed) return;

    setSelectedMonths([]);
    setAvailableMonths(shuffle(MONTHS));
  };

  // RESULTS
  const results = completed
    ? [...history, makeCurrentRecord()]
    : history;

  const correct = results.filter(
    (item) => item.isCorrect
  ).length;

  const incorrect = results.filter(
    (item) =>
      item.selectedAnswer !== null &&
      !item.isCorrect
  ).length;

  const unanswered = results.filter(
    (item) => item.selectedAnswer === null
  ).length;

  const total = results.length;

  const accuracy = total
    ? Math.round((correct / total) * 100)
    : 0;

  // QUIZ SETUP SCREEN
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

  // RESULTS SCREEN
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
                  <b>{item.selectedAnswer ?? "Not answered"}</b>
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

  // ACTIVE QUIZ SCREEN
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

        {/* LEVEL 1 AND LEVEL 2 */}
        {(level === "1" || level === "2") && (
          <>
            <p>Select one answer and click Next.</p>

            <div className="month-quiz-options">
              {question.options.map((value, index) => (
                <button
                  type="button"
                  key={`${number}-${value}`}
                  className={selected === value ? "selected" : ""}
                  onClick={() => setSelected(value)}
                  aria-pressed={selected === value}
                >
                  <span>{String.fromCharCode(65 + index)}</span>
                  {value}
                </button>
              ))}
            </div>
          </>
        )}

        {/* LEVEL 3: STEP-BY-STEP FILL IN THE BLANKS */}
        {level === "3" && (
          <>
            <p>
              Select the missing months one by one.
            </p>

            <div className="month-quiz-level3-sequence">
              {question.display.map((item, index) => {
                const isBlank = item === "____________";

                const blankIndex = isBlank
                  ? question.display
                      .slice(0, index + 1)
                      .filter((value) => value === "____________")
                      .length - 1
                  : -1;

                const filledMonth = isBlank
                  ? filledMonths[blankIndex]
                  : null;

                return (
                  <React.Fragment key={index}>
                    <span
                      className={
                        isBlank
                          ? filledMonth
                            ? "month-day-chip month-quiz-level3-filled"
                            : "month-blank"
                          : "month-day-chip"
                      }
                    >
                      {isBlank
                        ? filledMonth || "____________"
                        : item}
                    </span>

                    {index < question.display.length - 1 && (
                      <span className="month-quiz-level3-comma">
                        ,
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            <p className="month-quiz-level3-progress">
              Filled {filledMonths.length} of {question.blankCount} blanks
            </p>

            <div className="month-quiz-options month-quiz-level3-options">
              {question.options.map((value, index) => {
                const alreadyUsed = filledMonths.includes(value);

                return (
                  <button
                    type="button"
                    key={`${number}-${value}`}
                    className={alreadyUsed ? "selected" : ""}
                    onClick={() => handleLevel3Answer(value)}
                    disabled={
                      completed ||
                      time === 0 ||
                      alreadyUsed ||
                      feedback === "correct" ||
                      feedback === "wrong"
                    }
                  >
                    <span>{String.fromCharCode(65 + index)}</span>
                    {value}
                  </button>
                );
              })}
            </div>

            {feedback === "correct" && (
              <div className="month-quiz-level3-feedback month-quiz-level3-success">
                ✓ Excellent! All months are correct!
              </div>
            )}

            {feedback === "wrong" && (
              <div className="month-quiz-level3-feedback month-quiz-level3-error">
                ✗ One or more answers are incorrect. Try again!
              </div>
            )}
          </>
        )}

        {/* LEVEL 4: TWO-COLUMN MONTH ARRANGEMENT */}
        {level === "4" && (
          <>
            <p>
              Click or drag the months into the correct order.
            </p>

            <div className="month-quiz-level4-layout">
              {/* LEFT COLUMN - AVAILABLE MONTHS */}
              <div className="month-quiz-level4-left">
                <h3>Available Months</h3>

                <div className="month-arrange-options month-quiz-level4-options">
                  {availableMonths.map((month) => (
                    <button
                      key={month}
                      type="button"
                      draggable={!completed}
                      disabled={completed}
                      onClick={() => addMonth(month)}
                      onDragStart={(event) => {
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData(
                          "text/plain",
                          month
                        );
                      }}
                    >
                      {month}
                    </button>
                  ))}
                </div>
              </div>

              {/* RIGHT COLUMN - SELECTED MONTHS */}
              <div className="month-quiz-level4-right">
                <h3>Selected Months</h3>

                <div
                  className="month-arrange-answer month-quiz-level4-answer"
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={handleMonthDrop}
                >
                  {selectedMonths.length === 0 ? (
                    <span className="month-quiz-level4-placeholder">
                      Click months on the left.
                    </span>
                  ) : (
                    selectedMonths.map((month, index) => (
                      <button
                        type="button"
                        key={month}
                        onClick={() => removeMonth(month)}
                        disabled={completed}
                        title="Click to remove this month"
                      >
                        {index + 1}. {month} ×
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* RESET ARRANGEMENT */}
            <button
              type="button"
              className="month-quiz-secondary"
              onClick={resetArrangement}
              disabled={completed}
            >
              Reset Arrangement
            </button>
          </>
        )}

        {/* NEXT BUTTON: LEVELS 1, 2 AND 4 */}
        {level !== "3" && (
          <button
            className="month-quiz-primary"
            disabled={
              time === 0 ||
              (level === "4"
                ? selectedMonths.length !== 12
                : selected === null)
            }
            onClick={next}
            type="button"
          >
            ➡ Next
          </button>
        )}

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
