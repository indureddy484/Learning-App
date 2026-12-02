
import React, { useEffect, useRef, useState } from "react";
import "./MonthPractice.css";
import MonthPracticeWorksheet from "./MonthPracticeWorksheet";

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

const DAYS_IN_MONTH = [
  31, 28, 31, 30, 31, 30,
  31, 31, 30, 31, 30, 31,
];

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

const shuffle = (arr) => {
  const result = [...arr];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

// LEVEL 1: MONTH BEFORE AND AFTER
const makeLevel1Question = (language) => {
  const idx = Math.floor(Math.random() * 12);
  const month = MONTHS[idx];

  const types = [
    {
      offset: 1,
      en: `If this month is ${month}, what will next month be?`,
      te: `Okkavela present month ${month} ayithe, next month emiti?`,
    },
    {
      offset: -1,
      en: `If this month is ${month}, what was last month?`,
      te: `Okkavela present month ${month} ayithe, last month emiti?`,
    },
    {
      offset: 1,
      en: `If last month was ${month}, what is the present month?`,
      te: `Okkavela last month ${month} ayithe, present month emiti?`,
    },
    {
      offset: 1,
      en: `If next month is ${month}, what is the present month?`,
      te: `Okkavela next month ${month} ayithe, present month emiti?`,
    },
    {
      offset: 2,
      en: `If last month was ${month}, what will next month be?`,
      te: `Okkavela last month ${month} ayithe, next month emiti?`,
    },
    {
      offset: -2,
      en: `If next month is ${month}, what was last month?`,
      te: `Okkavela next month ${month} ayithe, last month emiti?`,
    },
  ];

  const type = types[Math.floor(Math.random() * types.length)];
  const answerIndex = (idx + type.offset + 12) % 12;
  const answer = MONTHS[answerIndex];

  const wrongOptions = shuffle(
    MONTHS.filter((_, index) => index !== answerIndex)
  ).slice(0, 3);

  return {
    type: 1,
    prompt: language === "en" ? type.en : type.te,
    answer,
    options: shuffle([answer, ...wrongOptions]),
  };
};

// LEVEL 2: MONTH ORDER AND NUMBER OF DAYS
const makeLevel2Question = (language) => {
  const idx = Math.floor(Math.random() * 12);
  const month = MONTHS[idx];

  const type = Math.random() < 0.5 ? "order" : "days";

  let prompt;
  let answer;
  let pool;

  if (type === "order") {
    prompt =
      language === "en"
        ? `${month} is which month of the year?`
        : `Year lo ${month}enno month?`;

    answer = getMonthOrdinal(idx + 1);

    pool = Array.from(
      { length: 12 },
      (_, index) => getMonthOrdinal(index + 1)
    ).filter((value) => value !== answer);
  } else {
    prompt =
      language === "en"
        ? `How many days are there in ${month}?`
        : `${month} month lo enni days untayi?`;

    answer = String(DAYS_IN_MONTH[idx]);

    pool = ["28", "29", "30", "31"].filter(
      (value) => value !== answer
    );
  }

  return {
    type: 2,
    prompt,
    answer,
    options: shuffle([
      answer,
      ...shuffle(pool).slice(0, 3),
    ]),
  };
};

// LEVEL 3: FILL IN THE MISSING MONTHS
const makeLevel3Question = (language) => {
  // Generate either 2 or 3 blanks
  const blankCount = Math.random() < 0.5 ? 2 : 3;
  const sequenceLength = blankCount + 2;

  const startIndex = Math.floor(Math.random() * 12);

  const sequence = Array.from(
    { length: sequenceLength },
    (_, index) => MONTHS[(startIndex + index) % 12]
  );

  // First and last months remain visible.
  // All middle months become blanks.
  const answers = sequence.slice(1, -1);

  const display = sequence.map((month, index) =>
    index === 0 || index === sequence.length - 1
      ? month
      : "____________"
  );

  // Six individual options
  const wrongOptions = shuffle(
    MONTHS.filter((month) => !answers.includes(month))
  ).slice(0, 6 - blankCount);

  return {
    type: 3,
    prompt:
      language === "en"
        ? "Fill in the missing months:"
        : "Missing months ni fill cheyyandi:",
    display,
    blankCount,
    answers,
    options: shuffle([...answers, ...wrongOptions]),
  };
};

// LEVEL 4: ARRANGE THE MONTHS
const makeLevel4Question = (language) => ({
  type: 4,
  prompt:
    language === "en"
      ? "Arrange all 12 months in the correct order."
      : "12 months ni correct order lo arrange cheyyandi.",
  months: shuffle(MONTHS),
  answer: MONTHS,
});

// GENERATE QUESTION
const makeQuestion = (level, language) => {
  switch (level) {
    case "1":
      return makeLevel1Question(language);
    case "2":
      return makeLevel2Question(language);
    case "3":
      return makeLevel3Question(language);
    case "4":
      return makeLevel4Question(language);
    default:
      return makeLevel1Question(language);
  }
};

function MonthPractice({
  onBack,
  onStartQuiz,
  initialLevel = "1",
  initialLanguage = "en",
}) {
  const [level, setLevel] = useState(initialLevel);
  const [language, setLanguage] = useState(initialLanguage);

  const [started, setStarted] = useState(false);
  const [question, setQuestion] = useState(null);

  const [selected, setSelected] = useState(null);
  const [filledMonths, setFilledMonths] = useState([]);
  const [feedback, setFeedback] = useState("");

  const [score, setScore] = useState(0);
  const [count, setCount] = useState(0);

  const [showWorksheet, setShowWorksheet] = useState(false);

  // LEVEL 4 STATES
  const [arrangedMonths, setArrangedMonths] = useState([]);
  const [availableMonths, setAvailableMonths] = useState([]);
  const [draggedMonth, setDraggedMonth] = useState(null);

  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const playSound = (name) => {
    const audio = new Audio(`/sounds/${name}.mp3`);
    audio.play().catch(() => {});
  };

  // RESET LEVEL 4
  const resetArrangement = () => {
    if (!question) return;

    clearTimeout(timerRef.current);

    setArrangedMonths([]);
    setAvailableMonths(shuffle(question.months));
    setDraggedMonth(null);
    setFeedback("");
  };

  // START PRACTICE
  const begin = () => {
    clearTimeout(timerRef.current);

    const firstQuestion = makeQuestion(level, language);

    setQuestion(firstQuestion);
    setSelected(null);
    setFilledMonths([]);
    setFeedback("");

    setScore(0);
    setCount(1);

    setArrangedMonths([]);
    setAvailableMonths(
      level === "4" ? [...firstQuestion.months] : []
    );

    setDraggedMonth(null);
    setStarted(true);
  };

  // NEXT QUESTION
  const next = () => {
    const nextQuestion = makeQuestion(level, language);

    setQuestion(nextQuestion);
    setSelected(null);
    setFilledMonths([]);
    setFeedback("");

    setCount((previous) => previous + 1);

    setArrangedMonths([]);
    setAvailableMonths(
      level === "4" ? [...nextQuestion.months] : []
    );

    setDraggedMonth(null);
  };

  // CORRECT ANSWER FOR LEVELS 1, 2 AND 4
  const markCorrect = () => {
    setScore((previous) => previous + 1);
    setFeedback("correct");

    playSound("very-good");

    timerRef.current = setTimeout(() => {
      next();
    }, 1200);
  };

  // LEVEL 1 AND LEVEL 2 ANSWERS
  const answerQuestion = (value) => {
    if (
      feedback === "correct" ||
      feedback === "wrong"
    ) {
      return;
    }

    clearTimeout(timerRef.current);

    setSelected(value);

    if (value === question.answer) {
      markCorrect();
    } else {
      setFeedback("wrong");
      playSound("try-again");

      timerRef.current = setTimeout(() => {
        setSelected(null);
        setFeedback("");
      }, 900);
    }
  };

  // LEVEL 3: FILL MONTHS ONE BY ONE
  // CHECK ONLY AFTER ALL BLANKS ARE FILLED
  const handleLevel3Answer = (month) => {
    if (
      feedback === "correct" ||
      feedback === "wrong" ||
      filledMonths.includes(month) ||
      filledMonths.length >= question.blankCount
    ) {
      return;
    }

    const updatedAnswers = [...filledMonths, month];

    setFilledMonths(updatedAnswers);

    // Do not check until every blank is filled
    if (updatedAnswers.length === question.blankCount) {
      const allCorrect = updatedAnswers.every(
        (answer, index) =>
          answer === question.answers[index]
      );

      if (allCorrect) {
        setFeedback("correct");
        setScore((previous) => previous + 1);

        playSound("very-good");

        timerRef.current = setTimeout(() => {
          next();
        }, 1200);
      } else {
        setFeedback("wrong");
        playSound("try-again");

        timerRef.current = setTimeout(() => {
          setFilledMonths([]);
          setFeedback("");
        }, 1000);
      }
    }
  };

  // LEVEL 4: ADD MONTH TO RIGHT COLUMN
  const addMonth = (month) => {
    if (
      !month ||
      feedback === "correct" ||
      feedback === "wrong" ||
      arrangedMonths.includes(month) ||
      !availableMonths.includes(month)
    ) {
      return;
    }

    setAvailableMonths((previous) =>
      previous.filter((item) => item !== month)
    );

    setArrangedMonths((previous) => [
      ...previous,
      month,
    ]);

    setDraggedMonth(null);
    setFeedback("");
  };

  // LEVEL 4: REMOVE MONTH FROM RIGHT COLUMN
  const removeMonth = (month) => {
    if (
      feedback === "correct" ||
      feedback === "wrong"
    ) {
      return;
    }

    setArrangedMonths((previous) =>
      previous.filter((item) => item !== month)
    );

    setAvailableMonths((previous) =>
      shuffle([...previous, month])
    );

    setFeedback("");
  };

  // LEVEL 4: DRAG MONTH INTO RIGHT COLUMN
  const handleMonthDrop = (event) => {
    event.preventDefault();

    if (
      feedback === "correct" ||
      feedback === "wrong"
    ) {
      return;
    }

    const month =
      event.dataTransfer.getData("text/plain") ||
      draggedMonth;

    if (month) {
      addMonth(month);
    }

    setDraggedMonth(null);
  };

  // LEVEL 4: RESET ARRANGEMENT
  const resetMonthArrangement = () => {
    if (
      feedback === "correct" ||
      feedback === "wrong"
    ) {
      return;
    }

    resetArrangement();
  };

  // LEVEL 4: CHECK ORDER
  const submitArrangement = () => {
    if (
      feedback === "correct" ||
      feedback === "wrong"
    ) {
      return;
    }

    if (arrangedMonths.length !== 12) {
      setFeedback("incomplete");
      return;
    }

    const isCorrect = arrangedMonths.every(
      (month, index) => month === MONTHS[index]
    );

    if (isCorrect) {
      markCorrect();
    } else {
      setFeedback("wrong");
      playSound("try-again");

      timerRef.current = setTimeout(() => {
        setArrangedMonths([]);
        setAvailableMonths(shuffle(question.months));
        setDraggedMonth(null);
        setFeedback("");
      }, 1200);
    }
  };

  // BACK TO SETUP
  const backToSetup = () => {
    clearTimeout(timerRef.current);

    setStarted(false);
    setQuestion(null);
    setSelected(null);
    setFilledMonths([]);
    setFeedback("");

    setScore(0);
    setCount(0);

    setArrangedMonths([]);
    setAvailableMonths([]);
    setDraggedMonth(null);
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
                onChange={(event) => setLevel(event.target.value)}
              >
                <option value="1">
                  Level 1 – Month Before & After
                </option>

                <option value="2">
                  Level 2 – Month Order & Days
                </option>

                <option value="3">
                  Level 3 – Fill in the Blanks
                </option>

                <option value="4">
                  Level 4 – Arrange the Months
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

      {/* QUIZ BUTTON */}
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
          Level {level} · Question {count}
        </div>

        <h2>{question?.prompt}</h2>

        {/* LEVEL 1 AND LEVEL 2 */}
        {(level === "1" || level === "2") && (
          <div className="month-options">
            {question?.options.map((option, index) => (
              <button
                key={`${count}-${option}`}
                type="button"
                className={`month-option ${
                  selected === option && feedback === "correct"
                    ? "month-correct"
                    : ""
                } ${
                  selected === option && feedback === "wrong"
                    ? "month-wrong"
                    : ""
                }`}
                onClick={() => answerQuestion(option)}
                disabled={
                  feedback === "correct" ||
                  feedback === "wrong"
                }
              >
                <span className="month-option-letter">
                  {String.fromCharCode(65 + index)}
                </span>

                <span>{option}</span>
              </button>
            ))}
          </div>
        )}

        {/* LEVEL 3: STEP-BY-STEP FILL IN THE BLANKS */}
        {level === "3" && (
          <>
            <div className="month-level3-sequence">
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
                            ? "month-day-chip month-level3-filled"
                            : "month-blank"
                          : "month-day-chip"
                      }
                    >
                      {isBlank
                        ? filledMonth || "____________"
                        : item}
                    </span>

                    {index < question.display.length - 1 && (
                      <span className="month-level3-comma">
                        ,
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            <p className="month-level3-progress">
              Filled {filledMonths.length} of {question.blankCount} blanks
            </p>

            <div className="month-options month-level3-options">
              {question.options.map((option, index) => {
                const alreadyUsed = filledMonths.includes(option);

                return (
                  <button
                    key={`${count}-${option}`}
                    type="button"
                    className={`month-option ${
                      alreadyUsed ? "month-option-used" : ""
                    }`}
                    onClick={() => handleLevel3Answer(option)}
                    disabled={
                      alreadyUsed ||
                      feedback === "correct" ||
                      feedback === "wrong"
                    }
                  >
                    <span className="month-option-letter">
                      {String.fromCharCode(65 + index)}
                    </span>

                    <span>{option}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* LEVEL 4: TWO-COLUMN MONTH ARRANGEMENT */}
        {level === "4" && (
          <>
            <p className="month-arrange-instruction">
              Click or drag the months into the correct order.
            </p>

            <div className="month-level4-layout">
              {/* LEFT COLUMN - AVAILABLE MONTHS */}
              <div className="month-level4-left">
                <h3>Available Months</h3>

                <div className="month-arrange-options month-level4-options">
                  {availableMonths.map((month) => (
                    <button
                      key={month}
                      type="button"
                      draggable
                      disabled={
                        feedback === "correct" ||
                        feedback === "wrong"
                      }
                      onClick={() => addMonth(month)}
                      onDragStart={(event) => {
                        setDraggedMonth(month);

                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData(
                          "text/plain",
                          month
                        );
                      }}
                      onDragEnd={() => setDraggedMonth(null)}
                    >
                      {month}
                    </button>
                  ))}
                </div>
              </div>

              {/* RIGHT COLUMN - SELECTED MONTHS */}
              <div className="month-level4-right">
                <h3>Selected Months</h3>

                <div
                  className="month-arrange-answer month-level4-answer"
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={handleMonthDrop}
                >
                  {arrangedMonths.length === 0 ? (
                    <span className="month-level4-placeholder">
                      Click months on the left.
                    </span>
                  ) : (
                    arrangedMonths.map((month, index) => (
                      <button
                        type="button"
                        key={month}
                        onClick={() => removeMonth(month)}
                        disabled={
                          feedback === "correct" ||
                          feedback === "wrong"
                        }
                        title="Click to remove this month"
                      >
                        {index + 1}. {month} ×
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="month-arrange-actions">
              <button
                type="button"
                onClick={resetMonthArrangement}
                disabled={
                  feedback === "correct" ||
                  feedback === "wrong"
                }
              >
                Reset
              </button>

              <button
                type="button"
                onClick={submitArrangement}
                disabled={
                  arrangedMonths.length !== 12 ||
                  feedback === "correct" ||
                  feedback === "wrong"
                }
              >
                ✓ Check Order
              </button>
            </div>
          </>
        )}

        {/* FEEDBACK */}
        {feedback === "correct" && (
          <div className="month-feedback month-feedback-correct">
            ✓ Correct answer! Very good!
          </div>
        )}

        {feedback === "wrong" && (
          <div className="month-feedback month-feedback-wrong">
            ✗ Wrong answer! Resetting automatically...
          </div>
        )}

        {feedback === "incomplete" && (
          <div className="month-feedback month-feedback-wrong">
            Please select all 12 months first.
          </div>
        )}
      </section>
    </main>
  );
}

export default MonthPractice;
