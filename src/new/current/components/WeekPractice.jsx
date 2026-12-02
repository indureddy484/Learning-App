
import React, { useState, useRef, useEffect } from "react";
import "./WeekPractice.css";
import WeekPracticeWorksheet from "./WeekPracticeWorksheet";

// DAYS OF THE WEEK
const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// ORDINALS FOR LEVEL 1
const ORDINALS = [
  "first",
  "second",
  "third",
  "fourth",
  "fifth",
  "sixth",
  "seventh",
];

const getOrdinalNumber = (number) => {
  if (number % 100 >= 11 && number % 100 <= 13) {
    return `${number}th`;
  }

  switch (number % 10) {
    case 1:
      return `${number}st`;
    case 2:
      return `${number}nd`;
    case 3:
      return `${number}rd`;
    default:
      return `${number}th`;
  }
};

// SHUFFLE ARRAY
const shuffleArray = (array) => {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

// LEVEL 1: IDENTIFY THE DAY
const makeLevel1Question = (language) => {
  const dayIndex = Math.floor(Math.random() * 7);
  const correctDay = DAYS[dayIndex];

  const questionText =
    language === "en"
      ? `The ${ORDINALS[dayIndex]} day of the week is`
      : `Week lo ${getOrdinalNumber(dayIndex + 1)} day enti?`;

  const wrongOptions = shuffleArray(
    DAYS.filter((_, index) => index !== dayIndex)
  ).slice(0, 3);

  const options = shuffleArray([
    correctDay,
    ...wrongOptions,
  ]);

  return {
    type: 1,
    text: questionText,
    options,
    answer: correctDay,
  };
};

// LEVEL 2: FILL IN THE MISSING DAYS
const makeLevel2Question = () => {
  // Randomly generate 2 or 3 blanks
  const blankCount = Math.random() < 0.5 ? 2 : 3;

  // Keep one visible day at the beginning and end
  const sequenceLength = blankCount + 2;

  const startIndex = Math.floor(Math.random() * 7);

  const sequence = Array.from(
    { length: sequenceLength },
    (_, index) => DAYS[(startIndex + index) % 7]
  );

  // All middle days are answers
  const answers = sequence.slice(1, -1);

  // First and last days remain visible
  const display = sequence.map((day, index) => {
    if (index === 0 || index === sequence.length - 1) {
      return day;
    }

    return "__________";
  });

  // Keep exactly 6 options
  const wrongOptionCount = 6 - blankCount;

  const wrongOptions = shuffleArray(
    DAYS.filter((day) => !answers.includes(day))
  ).slice(0, wrongOptionCount);

  const options = shuffleArray([
    ...answers,
    ...wrongOptions,
  ]);

  return {
    type: 2,
    display,
    blankCount,
    answers,
    options,
  };
};

// LEVEL 3: ARRANGE THE WEEKDAYS
const makeLevel3Question = () => {
  return {
    type: 3,
    days: shuffleArray(DAYS),
    answer: DAYS,
  };
};

// GENERATE QUESTION BASED ON LEVEL AND LANGUAGE
const generateQuestion = (selectedLevel, selectedLanguage) => {
  if (selectedLevel === "1") {
    return makeLevel1Question(selectedLanguage);
  }

  if (selectedLevel === "2") {
    return makeLevel2Question();
  }

  return makeLevel3Question();
};

function WeekPractice({ onBack, onStartQuiz }) {
  // SELECTION STATES
  const [level, setLevel] = useState("1");
  const [language, setLanguage] = useState("en");
  const [practiceStarted, setPracticeStarted] = useState(false);

  // QUESTION STATES
  const [question, setQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);

  // LEVEL 2 STATES
  const [filledAnswers, setFilledAnswers] = useState([]);

  // SCORE AND FEEDBACK
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(0);
  const [questionCount, setQuestionCount] = useState(0);

  // WORKSHEET
  const [showWorksheet, setShowWorksheet] = useState(false);

  // LEVEL 3 STATES
  const [arrangedDays, setArrangedDays] = useState([]);
  const [tapAnswers, setTapAnswers] = useState([]);
  const [draggedDay, setDraggedDay] = useState(null);

  const timerRef = useRef(null);

  // CLEAR TIMER ON UNMOUNT
  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  // SOUND
  const playSound = (sound) => {
    const audio = new Audio(`/sounds/${sound}.mp3`);
    audio.play().catch(() => {});
  };

  // RESET PRACTICE DATA
  const resetPractice = () => {
    clearTimeout(timerRef.current);

    setQuestion(null);
    setSelectedAnswer(null);
    setFilledAnswers([]);
    setFeedback("");

    setScore(0);
    setQuestionCount(0);

    setShowWorksheet(false);

    setArrangedDays([]);
    setTapAnswers([]);
    setDraggedDay(null);
  };

  // CHANGE LEVEL
  const handleLevelChange = (event) => {
    setLevel(event.target.value);
    resetPractice();
  };

  // CHANGE LANGUAGE
  const handleLanguageChange = (value) => {
    setLanguage(value);
    resetPractice();
  };

  // START PRACTICE
  const startPractice = () => {
    clearTimeout(timerRef.current);

    const firstQuestion = generateQuestion(level, language);

    setQuestion(firstQuestion);
    setPracticeStarted(true);

    setQuestionCount(1);
    setScore(0);

    setSelectedAnswer(null);
    setFilledAnswers([]);
    setFeedback("");

    setArrangedDays(
      level === "3" ? [...firstQuestion.days] : []
    );

    setTapAnswers([]);
    setDraggedDay(null);

    setShowWorksheet(false);
  };

  // BACK TO SELECTION SCREEN
  const changeSelection = () => {
    resetPractice();
    setPracticeStarted(false);
  };

  // GENERATE NEXT QUESTION
  const nextQuestion = () => {
    const next = generateQuestion(level, language);

    setQuestion(next);

    setQuestionCount((previous) => previous + 1);

    setSelectedAnswer(null);
    setFilledAnswers([]);
    setFeedback("");

    setArrangedDays(
      level === "3" ? [...next.days] : []
    );

    setTapAnswers([]);
    setDraggedDay(null);
  };

  // CORRECT ANSWER
  const markCorrect = () => {
    setScore((previous) => previous + 1);
    setFeedback("correct");

    playSound("very-good");

    timerRef.current = setTimeout(() => {
      nextQuestion();
    }, 1200);
  };

  // LEVEL 1 ANSWERS
  const handleMultipleChoice = (answer) => {
    if (feedback === "correct" || feedback === "wrong") {
      return;
    }

    clearTimeout(timerRef.current);

    setSelectedAnswer(answer);

    if (answer === question.answer) {
      markCorrect();
    } else {
      setFeedback("wrong");

      playSound("try-again");

      timerRef.current = setTimeout(() => {
        setSelectedAnswer(null);
        setFeedback("");
      }, 900);
    }
  };

  // LEVEL 2: FILL BLANKS ONE BY ONE
  // CHECK ANSWERS ONLY AFTER ALL BLANKS ARE FILLED
  const handleLevel2Answer = (day) => {
    if (
      feedback === "correct" ||
      feedback === "wrong"
    ) {
      return;
    }

    const currentBlankIndex = filledAnswers.length;

    // Stop if all blanks are already filled
    if (currentBlankIndex >= question.blankCount) {
      return;
    }

    // Fill the next blank
    const updatedAnswers = [
      ...filledAnswers,
      day,
    ];

    setFilledAnswers(updatedAnswers);

    // DO NOT CHECK AFTER EACH BLANK
    // CHECK ONLY AFTER ALL BLANKS ARE FILLED
    if (updatedAnswers.length === question.blankCount) {
      const allCorrect = updatedAnswers.every(
        (answer, index) =>
          answer === question.answers[index]
      );

      if (allCorrect) {
        // ALL ANSWERS CORRECT
        setFeedback("correct");

        setScore((previous) => previous + 1);

        playSound("very-good");

        timerRef.current = setTimeout(() => {
          nextQuestion();
        }, 1200);
      } else {
        // AT LEAST ONE ANSWER IS WRONG
        setFeedback("wrong");

        playSound("try-again");

        // RESET ALL BLANKS
        timerRef.current = setTimeout(() => {
          setFilledAnswers([]);
          setFeedback("");
        }, 1000);
      }
    }
  };

  // LEVEL 3: ADD DAY BY CLICKING OR DRAGGING
  const handleTapDay = (day) => {
    if (
      !day ||
      tapAnswers.includes(day) ||
      feedback === "correct" ||
      feedback === "wrong"
    ) {
      return;
    }

    setArrangedDays((previous) =>
      previous.filter((item) => item !== day)
    );

    setTapAnswers((previous) => [
      ...previous,
      day,
    ]);

    setFeedback("");
  };

  // LEVEL 3: REMOVE SELECTED DAY
  const removeTapDay = (day) => {
    if (
      feedback === "correct" ||
      feedback === "wrong"
    ) {
      return;
    }

    setTapAnswers((previous) =>
      previous.filter((item) => item !== day)
    );

    setArrangedDays((previous) =>
      shuffleArray([...previous, day])
    );

    setFeedback("");
  };

  // LEVEL 3: HANDLE DROP INTO ANSWER AREA
  const handleDayDrop = (event) => {
    event.preventDefault();

    if (
      feedback === "correct" ||
      feedback === "wrong"
    ) {
      return;
    }

    const day =
      event.dataTransfer.getData("text/plain") ||
      draggedDay;

    if (day) {
      handleTapDay(day);
    }

    setDraggedDay(null);
  };

  // LEVEL 3: RESET ANSWERS
  const resetArrangement = () => {
    if (
      feedback === "correct" ||
      feedback === "wrong"
    ) {
      return;
    }

    clearTimeout(timerRef.current);

    setArrangedDays(shuffleArray(DAYS));
    setTapAnswers([]);
    setDraggedDay(null);
    setFeedback("");
  };

  // LEVEL 3: CHECK ANSWER
  const submitArrangement = () => {
    if (
      feedback === "correct" ||
      feedback === "wrong"
    ) {
      return;
    }

    if (tapAnswers.length !== 7) {
      setFeedback("incomplete");
      return;
    }

    const isCorrect = tapAnswers.every(
      (day, index) => day === DAYS[index]
    );

    if (isCorrect) {
      markCorrect();
    } else {
      setFeedback("wrong");

      playSound("try-again");

      timerRef.current = setTimeout(() => {
        setArrangedDays(shuffleArray(DAYS));
        setTapAnswers([]);
        setDraggedDay(null);
        setFeedback("");
      }, 1200);
    }
  };

  // SELECTION SCREEN
  if (!practiceStarted) {
    return (
      <main className="week-practice-page">
        <button
          className="week-back-button"
          onClick={onBack}
          type="button"
        >
          ← BACK
        </button>

        <section className="week-language-card">
          <h1>Days of the Week</h1>

          <p>
            Select your level and language to start practicing.
          </p>

          {/* LEVEL DROPDOWN */}
          <div className="week-selection-field">
            <label htmlFor="week-level-select">
              Select Level
            </label>

            <select
              id="week-level-select"
              value={level}
              onChange={handleLevelChange}
              className="week-level-dropdown"
            >
              <option value="1">
                Level 1 - Identify the Day
              </option>

              <option value="2">
                Level 2 - Fill in the Blanks
              </option>

              <option value="3">
                Level 3 - Arrange the Weekdays
              </option>
            </select>
          </div>

          {/* LANGUAGE SELECTION */}
          <div className="week-selection-field">
            <label>Select Language</label>

            <div className="week-language-buttons">
              <button
                type="button"
                className={language === "en" ? "active" : ""}
                onClick={() => handleLanguageChange("en")}
              >
                English
                {language === "en" && " ✓"}
              </button>

              <button
                type="button"
                className={language === "te" ? "active" : ""}
                onClick={() => handleLanguageChange("te")}
              >
                Telugu
                {language === "te" && " ✓"}
              </button>
            </div>
          </div>

          {/* START PRACTICE */}
          <button
            type="button"
            className="week-language-continue week-start-practice"
            onClick={startPractice}
          >
            START PRACTICE →
          </button>
        </section>
      </main>
    );
  }

  // PRACTICE SCREEN
  return (
    <main className="week-practice-page">
      <header className="week-practice-header">
        <button
          className="week-back-button"
          onClick={changeSelection}
          type="button"
        >
          ← CHANGE LEVEL
        </button>

        <h2>Week – Level {level}</h2>

        <div className="week-score">
          Score: {score}
        </div>
      </header>

      {/* QUIZ AND PRINT BUTTONS */}
      <div className="week-practice-quiz-area week-header-actions">
        <button
          className="week-practice-quiz-button"
          type="button"
          onClick={() => onStartQuiz?.(language, level)}
        >
          📝 Take Week Quiz
        </button>

        <button
          className="week-print-open-button"
          type="button"
          onClick={() => setShowWorksheet(true)}
        >
          🖨️ Print Questions
        </button>
      </div>

      {/* QUESTION CARD */}
      <section className="week-question-card">
        <div className="week-question-number">
          Level {level} · Question {questionCount}
        </div>

        {/* LEVEL 1 */}
        {level === "1" && (
          <>
            <h2>{question?.text}</h2>

            <div className="week-options">
              {question?.options.map((day, index) => {
                let optionClass = "week-option";

                if (
                  selectedAnswer === day &&
                  feedback === "correct"
                ) {
                  optionClass += " week-correct";
                }

                if (
                  selectedAnswer === day &&
                  feedback === "wrong"
                ) {
                  optionClass += " week-wrong";
                }

                return (
                  <button
                    key={day}
                    type="button"
                    className={optionClass}
                    onClick={() => handleMultipleChoice(day)}
                    disabled={
                      feedback === "correct" ||
                      feedback === "wrong"
                    }
                  >
                    <span className="week-option-letter">
                      {String.fromCharCode(65 + index)}
                    </span>

                    <span>{day}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* LEVEL 2: STEP-BY-STEP FILL IN THE BLANKS */}
        {level === "2" && (
          <>
            <h2>
              Fill in the missing days:
            </h2>

            <p className="week-level2-instruction">
              Select the correct days to complete the sequence.
            </p>

            {/* SEQUENCE WITH COMMAS */}
            <div className="week-blank-sequence week-level2-sequence">
              {question.display.map((item, index) => {
                const isBlank = item === "__________";

                const blankNumber = isBlank
                  ? question.display
                      .slice(0, index + 1)
                      .filter((value) => value === "__________")
                      .length - 1
                  : -1;

                const filledDay = isBlank
                  ? filledAnswers[blankNumber]
                  : null;

                return (
                  <React.Fragment key={index}>
                    <span
                      className={
                        isBlank
                          ? filledDay
                            ? "week-day-chip week-filled-blank"
                            : "week-blank"
                          : "week-day-chip"
                      }
                    >
                      {isBlank
                        ? filledDay || "__________"
                        : item}
                    </span>

                    {index < question.display.length - 1 && (
                      <span className="week-sequence-comma">
                        ,
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* PROGRESS */}
            <div className="week-level2-progress">
              Filled {filledAnswers.length} of {question.blankCount} blanks
            </div>

            {/* OPTIONS */}
            <div className="week-options week-level2-options">
              {question.options.map((option, index) => {
                const alreadyFilled = filledAnswers.includes(option);

                return (
                  <button
                    key={`${questionCount}-${option}`}
                    type="button"
                    className={
                      alreadyFilled
                        ? "week-option week-option-used"
                        : "week-option"
                    }
                    onClick={() => handleLevel2Answer(option)}
                    disabled={
                      alreadyFilled ||
                      feedback === "correct" ||
                      feedback === "wrong"
                    }
                  >
                    <span className="week-option-letter">
                      {String.fromCharCode(65 + index)}
                    </span>

                    <span>{option}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* LEVEL 3 */}
        {level === "3" && (
          <>
            <h2>
              Arrange the weekdays in the correct order.
            </h2>

            <p className="week-arrange-instruction">
              Click or drag the weekdays into the correct order.
            </p>

            {/* TWO SIDE-BY-SIDE COLUMNS */}
            <div className="week-level3-layout">

              {/* LEFT COLUMN - AVAILABLE WEEKDAYS */}
              <div className="week-level3-left">
                <h3>Available Weekdays</h3>

                <div className="week-tap-options week-level3-options">
                  {arrangedDays.map((day) => (
                    <button
                      type="button"
                      key={day}
                      draggable
                      disabled={
                        feedback === "correct" ||
                        feedback === "wrong"
                      }
                      onClick={() => handleTapDay(day)}
                      onDragStart={(event) => {
                        setDraggedDay(day);

                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/plain", day);
                      }}
                      onDragEnd={() => setDraggedDay(null)}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              {/* RIGHT COLUMN - SELECTED WEEKDAYS */}
              <div className="week-level3-right">
                <h3>Selected Weekdays</h3>

                <div
                  className="week-tap-answer week-level3-answer-area"
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={handleDayDrop}
                >
                  {tapAnswers.length === 0 ? (
                    <span className="week-level3-placeholder">
                      Click weekdays on the left.
                    </span>
                  ) : (
                    tapAnswers.map((day, index) => (
                      <button
                        type="button"
                        key={day}
                        onClick={() => removeTapDay(day)}
                        disabled={
                          feedback === "correct" ||
                          feedback === "wrong"
                        }
                        title="Click to remove this day"
                      >
                        {index + 1}. {day} ×
                      </button>
                    ))
                  )}
                </div>
              </div>

            </div>

            {/* ACTION BUTTONS */}
            <div className="week-arrange-actions">
              <button
                type="button"
                onClick={resetArrangement}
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
                  tapAnswers.length !== 7 ||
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
          <div className="week-feedback week-feedback-correct">
            ✓ Correct answer! Very good!
          </div>
        )}

        {feedback === "wrong" && (
          <div className="week-feedback week-feedback-wrong">
            ✗ Wrong answer! Resetting automatically...
          </div>
        )}

        {feedback === "incomplete" && (
          <div className="week-feedback week-feedback-wrong">
            Please select all seven days first.
          </div>
        )}
      </section>

      {/* PRINT WORKSHEET */}
      {showWorksheet && (
        <WeekPracticeWorksheet
          language={language}
          level={level}
          onClose={() => setShowWorksheet(false)}
        />
      )}
    </main>
  );
}

export default WeekPractice;
