
import React, { useEffect, useRef, useState } from "react";
import "./DayPractice.css";
import QuizDay from "./QuizDay";
import DayPracticeWorksheet from "./DayPracticeWorksheet";

const sounds = {
  veryGood: "/sounds/very-good.mp3",
  tryAgain: "/sounds/try-again.mp3",
};

const DAYS = [
  { english: "Monday", telugu: "Somavaram" },
  { english: "Tuesday", telugu: "Mangalavaram" },
  { english: "Wednesday", telugu: "Budhavaram" },
  { english: "Thursday", telugu: "Guruvaram" },
  { english: "Friday", telugu: "Sukravaram" },
  { english: "Saturday", telugu: "Sanivaram" },
  { english: "Sunday", telugu: "Adivaram" },
];

const getDayIndex = (index) => ((index % 7) + 7) % 7;

const shuffleArray = (array) => {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
};

const createOptions = (answer) => {
  const correctAnswer = DAYS[answer].english;
  const wrongAnswers = DAYS
    .filter((day) => day.english !== correctAnswer)
    .map((day) => day.english);

  return shuffleArray([
    correctAnswer,
    ...shuffleArray(wrongAnswers).slice(0, 3),
  ]);
};

// LEVEL 1: EXISTING QUESTIONS
const LEVEL_1_TYPES = [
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

// LEVEL 2: N DAYS BEFORE AND AFTER
const LEVEL_2_TYPES = [
  {
    id: "today-after",
    english: (day, number) =>
      `If today is ${day}, what day will it be after ${number} days?`,
    telugu: (day, number) =>
      `Okkavela ivvala ${day} ayithe, ${number} days tarvatha em day avtadi?`,
    calculate: (index, number) => index + number,
  },
  {
    id: "today-before",
    english: (day, number) =>
      `If today is ${day}, what day was it ${number} days ago?`,
    telugu: (day, number) =>
      `Okkavela ivvala ${day} ayithe, ${number} days mundhu em day vachindhi?`,
    calculate: (index, number) => index - number,
  },
  {
    id: "future-today",
    english: (day, number) =>
      `If it will be ${day} after ${number} days, what day is today?`,
    telugu: (day, number) =>
      `Okkavela ${number} days tarvatha ${day} ayithe, ivvala em day avtadi?`,
    calculate: (index, number) => index - number,
  },
  {
    id: "past-today",
    english: (day, number) =>
      `If it was ${day} ${number} days ago, what day is today?`,
    telugu: (day, number) =>
      `Okkavela ${number} days mundhu ${day} ayithe, ivvala em day avtadi?`,
    calculate: (index, number) => index + number,
  },
];

const createQuestion = (
  level,
  language,
  previousQuestionId = null
) => {
  const questionTypes =
    level === "1" ? LEVEL_1_TYPES : LEVEL_2_TYPES;

  let questionType;

  do {
    questionType =
      questionTypes[
        Math.floor(Math.random() * questionTypes.length)
      ];
  } while (
    questionTypes.length > 1 &&
    questionType.id === previousQuestionId
  );

  let givenDayIndex;
  let answerIndex;
  let questionText;

  if (level === "1") {
    givenDayIndex = Math.floor(Math.random() * 7);

    answerIndex = getDayIndex(
      givenDayIndex + questionType.offset
    );

    questionText =
      language === "english"
        ? questionType.english(DAYS[givenDayIndex].english)
        : questionType.telugu(DAYS[givenDayIndex].english);
  } else {
    // Random number of days: 1 to 10
    const numberOfDays =
      Math.floor(Math.random() * 10) + 1;

    // Random weekday used as the given day
    givenDayIndex = Math.floor(Math.random() * 7);

    answerIndex = getDayIndex(
      questionType.calculate(givenDayIndex, numberOfDays)
    );

    questionText =
      language === "english"
        ? questionType.english(
            DAYS[givenDayIndex].english,
            numberOfDays
          )
        : questionType.telugu(
            DAYS[givenDayIndex].english,
            numberOfDays
          );
  }

  return {
    id: questionType.id,
    question: questionText,
    correctAnswer: DAYS[answerIndex].english,
    options: createOptions(answerIndex),
  };
};

function DayPractice({ onBack }) {
  const [level, setLevel] = useState("1");
  const [language, setLanguage] = useState("english");

  const [started, setStarted] = useState(false);
  const [question, setQuestion] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [score, setScore] = useState(0);

  const [feedback, setFeedback] = useState("");
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAdvancing, setIsAdvancing] = useState(false);

  const [showQuiz, setShowQuiz] = useState(false);
  const [showWorksheet, setShowWorksheet] = useState(false);

  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const playSound = (soundPath) => {
    const audio = new Audio(soundPath);
    audio.play().catch(() => {});
  };

  const startPractice = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setQuestion(createQuestion(level, language));
    setQuestionNumber(1);
    setScore(0);
    setFeedback("");
    setSelectedOption(null);
    setIsAdvancing(false);
    setShowQuiz(false);
    setShowWorksheet(false);
    setStarted(true);
  };

  const moveToNextQuestion = () => {
    setQuestion((previousQuestion) =>
      createQuestion(level, language, previousQuestion?.id)
    );

    setQuestionNumber((previous) => previous + 1);
    setFeedback("");
    setSelectedOption(null);
    setIsAdvancing(false);
    timerRef.current = null;
  };

  const handleAnswer = (answer) => {
    if (isAdvancing || !question) return;

    setSelectedOption(answer);

    if (answer === question.correctAnswer) {
      setFeedback("correct");
      setIsAdvancing(true);
      setScore((previous) => previous + 1);
      playSound(sounds.veryGood);

      timerRef.current = setTimeout(() => {
        moveToNextQuestion();
      }, 1100);
    } else {
      setFeedback("wrong");
      playSound(sounds.tryAgain);
    }
  };

  const backToSetup = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setStarted(false);
    setQuestion(null);
    setQuestionNumber(1);
    setScore(0);
    setFeedback("");
    setSelectedOption(null);
    setIsAdvancing(false);
    setShowQuiz(false);
    setShowWorksheet(false);
  };

  const getOptionClass = (option) => {
    if (feedback === "correct" && option === selectedOption) {
      return "day-option correct-option";
    }

    if (feedback === "wrong" && option === selectedOption) {
      return "day-option wrong-option";
    }

    return "day-option";
  };

  // Existing timed quiz component
  if (showQuiz && started) {
    return (
      <QuizDay
        language={language}
        level={level}
        onBack={() => setShowQuiz(false)}
      />
    );
  }

  return (
    <div className="day-practice-page">
      <header className="day-practice-header">
        <button
          className="day-back-button"
          onClick={started ? backToSetup : onBack}
          type="button"
        >
          {started ? "← CHANGE LEVEL" : "← BACK"}
        </button>

        <div className="day-heading">
          <span className="day-eyebrow">CALENDAR PRACTICE</span>
          <h1>Day Practice</h1>
          <p>
            Think carefully and choose the correct answer.
          </p>
        </div>

        {started && (
          <div className="day-header-actions">
            <button
              className="day-quiz-open-button"
              type="button"
              onClick={() => setShowQuiz(true)}
            >
              📝 Quiz
            </button>

            <button
              className="day-print-open-button"
              type="button"
              onClick={() => setShowWorksheet(true)}
            >
              🖨️ Print Questions
            </button>
          </div>
        )}
      </header>

      {!started && (
        <section className="day-setup-card">
          <div className="day-setup-icon">📅</div>

          <span className="day-setup-eyebrow">
            CALENDAR PRACTICE
          </span>

          <h2>Choose Your Practice</h2>

          <p>
            Select a level and language to begin.
          </p>

          <div className="day-setup-fields">
            <label>
              Select Level

              <select
                value={level}
                onChange={(event) => setLevel(event.target.value)}
              >
                <option value="1">
                  Level 1 – Find the Day
                </option>

                <option value="2">
                  Level 2 – N Days Before &amp; After
                </option>
              </select>
            </label>

            <label>
              Select Language

              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
              >
                <option value="english">English</option>
                <option value="telugu">Telugu</option>
              </select>
            </label>
          </div>

          <div className="day-level-hint">
            {level === "1"
              ? "Practise yesterday, today, tomorrow and related day questions."
              : "Find the day after or before a number of days, including reverse questions."}
          </div>

          <button
            className="day-start-practice-button"
            type="button"
            onClick={startPractice}
          >
            Start Practice
          </button>
        </section>
      )}

      {started && question && (
        <main className="day-practice-card">
          <div className="day-card-top">
            <span>
              Level {level} · Question {questionNumber}
            </span>

            <span className="day-score">
              Score: {score}
            </span>
          </div>

          <div className="day-question-box">
            <h2>{question.question}</h2>
          </div>

          <p className="day-instruction">
            Select the correct answer.
          </p>

          <div className="day-options-grid">
            {question.options.map((option, index) => (
              <button
                key={`${questionNumber}-${option}`}
                type="button"
                className={getOptionClass(option)}
                onClick={() => handleAnswer(option)}
                disabled={isAdvancing}
              >
                <span className="day-option-letter">
                  {String.fromCharCode(65 + index)}
                </span>

                <span className="day-option-text">
                  {option}
                </span>
              </button>
            ))}
          </div>

          <div
            className={`day-feedback ${
              feedback === "correct"
                ? "feedback-correct"
                : feedback === "wrong"
                ? "feedback-wrong"
                : ""
            }`}
            aria-live="polite"
          >
            {feedback === "correct" && (
              <span>✓ Correct answer! Very good!</span>
            )}

            {feedback === "wrong" && (
              <span>✗ Wrong answer! Try again.</span>
            )}
          </div>
        </main>
      )}

      {showWorksheet && started && (
        <DayPracticeWorksheet
          level={level}
          language={language}
          onClose={() => setShowWorksheet(false)}
        />
      )}
    </div>
  );
}

export default DayPractice;
