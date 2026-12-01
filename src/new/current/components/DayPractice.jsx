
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

const getDayIndex = (index) => (index + 7) % 7;

const shuffleArray = (array) => {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
};

const createQuestion = (language, previousQuestionId = null) => {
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

  // Options are always displayed in English.
  const correctAnswer = DAYS[answerIndex].english;

  const wrongAnswers = DAYS
    .filter((_, index) => index !== answerIndex)
    .map((day) => day.english);

  const options = shuffleArray([
    correctAnswer,
    ...shuffleArray(wrongAnswers).slice(0, 3),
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

function DayPractice({ onBack }) {
  const [language, setLanguage] = useState(null);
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

  const startPractice = (selectedLanguage) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setLanguage(selectedLanguage);
    setQuestion(createQuestion(selectedLanguage));
    setQuestionNumber(1);
    setScore(0);
    setFeedback("");
    setSelectedOption(null);
    setIsAdvancing(false);
    setShowQuiz(false);
    setShowWorksheet(false);
  };

  const moveToNextQuestion = () => {
    setQuestion((previousQuestion) =>
      createQuestion(language, previousQuestion?.id)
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

  const changeLanguage = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setLanguage(null);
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

  // Open the separate timed quiz component.
  if (showQuiz && language) {
    return (
      <QuizDay
        language={language}
        onBack={() => setShowQuiz(false)}
      />
    );
  }

  return (
    <div className="day-practice-page">
      <header className="day-practice-header">
        <button
          className="day-back-button"
          onClick={onBack}
          type="button"
        >
          ← BACK
        </button>

        <div className="day-heading">
          <span className="day-eyebrow">CALENDAR PRACTICE</span>
          <h1>Day Practice</h1>
          <p>Think carefully and choose the correct answer.</p>
        </div>

        {language && (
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

      {/* LANGUAGE BUTTONS */}
      <div className="day-language-wrapper">
        <div className="day-language-buttons">
          <button
            type="button"
            className={`day-language-button ${
              language === "english" ? "active" : ""
            }`}
            onClick={() => startPractice("english")}
          >
            English
          </button>

          <button
            type="button"
            className={`day-language-button ${
              language === "telugu" ? "active" : ""
            }`}
            onClick={() => startPractice("telugu")}
          >
            Telugu
          </button>
        </div>
      </div>

      {!language && (
        <div className="day-practice-card day-language-card">
          <div className="day-card-top">
            <span>Welcome to Day Practice</span>
          </div>

          <div className="day-question-box">
            <h2>Choose Your Language</h2>
            <p>Select English or Telugu to start practising.</p>
          </div>
        </div>
      )}

      {language && question && (
        <main className="day-practice-card">
          <div className="day-card-top">
            <span>Practice Question {questionNumber}</span>
            <span className="day-score">Score: {score}</span>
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

          <button
            className="day-exit-button"
            type="button"
            onClick={changeLanguage}
            disabled={isAdvancing}
          >
            Change Language
          </button>
        </main>
      )}

      {showWorksheet && language && (
        <DayPracticeWorksheet
          language={language}
          onClose={() => setShowWorksheet(false)}
        />
      )}
    </div>
  );
}

export default DayPractice;
