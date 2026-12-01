
import React, { useState, useRef, useEffect } from "react";
import "./WeekPractice.css";
import WeekPracticeWorksheet from "./WeekPracticeWorksheet";

const days = [
  { en: "Sunday", te: "Adivaram" },
  { en: "Monday", te: "Somavaram" },
  { en: "Tuesday", te: "Mangalavaram" },
  { en: "Wednesday", te: "Budhavaram" },
  { en: "Thursday", te: "Guruvaram" },
  { en: "Friday", te: "Sukravaram" },
  { en: "Saturday", te: "Sanivaram" },
];

const ordinals = [
  "first", "second", "third", "fourth",
  "fifth", "sixth", "seventh",
];

const teluguOrdinals = [
  "modati", "rendo", "moodo", "nalugo",
  "aidho", "aaro", "yedho",
];

function shuffleArray(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function WeekPractice({ onBack, onStartQuiz }) {
  const [language, setLanguage] = useState(null);
  const [question, setQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(0);
  const [questionCount, setQuestionCount] = useState(0);
  const [showWorksheet, setShowWorksheet] = useState(false);

  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const playSound = (sound) => {
    const audio = new Audio(`/sounds/${sound}.mp3`);
    audio.play().catch(() => {});
  };

  const generateQuestion = (lang) => {
    const dayIndex = Math.floor(Math.random() * 7);
    const correctDay = days[dayIndex];

    const questionText =
      lang === "en"
        ? `The ${ordinals[dayIndex]} day of the week is`
        : `Vaaram lo ${teluguOrdinals[dayIndex]} roju`;

    const wrongOptions = shuffleArray(
      days.filter((_, index) => index !== dayIndex)
    ).slice(0, 3);

    const options = shuffleArray([
      correctDay,
      ...wrongOptions,
    ]);

    return {
      text: questionText,
      options,
      answer: correctDay[lang],
    };
  };

  const startPractice = (lang) => {
    clearTimeout(timerRef.current);

    setLanguage(lang);
    setScore(0);
    setQuestionCount(1);
    setSelectedAnswer(null);
    setFeedback("");
    setQuestion(generateQuestion(lang));
  };

  const nextQuestion = () => {
    setQuestion(generateQuestion(language));
    setSelectedAnswer(null);
    setFeedback("");
    setQuestionCount((previous) => previous + 1);
  };

  const handleAnswer = (answer) => {
    if (feedback === "correct") return;

    clearTimeout(timerRef.current);

    if (answer === question.answer) {
      setSelectedAnswer(answer);
      setScore((previous) => previous + 1);
      setFeedback("correct");

      playSound("very-good");

      timerRef.current = setTimeout(() => {
        nextQuestion();
      }, 1100);
    } else {
      setSelectedAnswer(null);
      setFeedback("wrong");

      playSound("try-again");

      timerRef.current = setTimeout(() => {
        setFeedback("");
      }, 900);
    }
  };

  const changeLanguage = () => {
    clearTimeout(timerRef.current);

    setLanguage(null);
    setQuestion(null);
    setSelectedAnswer(null);
    setFeedback("");
    setScore(0);
    setQuestionCount(0);
    setShowWorksheet(false);
  };

  // LANGUAGE SELECTION
  if (!language) {
    return (
      <div className="week-practice-page">
        <button
          className="week-back-button"
          onClick={onBack}
          type="button"
        >
          ← BACK
        </button>

        <div className="week-language-card">
          <h1>Days of the Week</h1>
          <p>Choose your language to start practicing.</p>

          <div className="week-language-buttons">
            <button
              type="button"
              onClick={() => startPractice("en")}
            >
              English
            </button>

            <button
              type="button"
              onClick={() => startPractice("te")}
            >
              Telugu
            </button>
          </div>
        </div>
      </div>
    );
  }

  // PRACTICE SCREEN
  return (
    <div className="week-practice-page">
      <div className="week-practice-header">
        <button
          className="week-back-button"
          type="button"
          onClick={changeLanguage}
        >
          ← BACK
        </button>

        <h2>Days of the Week</h2>

        <div className="week-score">
          Score: {score}
        </div>
      </div>

      {/* QUIZ AND PRINT BUTTONS */}
      <div className="week-practice-quiz-area week-header-actions">
        <button
          className="week-practice-quiz-button"
          type="button"
          onClick={() => onStartQuiz?.(language)}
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

      <div className="week-question-card">
        <div className="week-question-number">
          Question {questionCount}
        </div>

        <h2>{question.text}?</h2>

        <div className="week-options">
          {question.options.map((day, index) => {
            const option = day[language];
            const isSelected = selectedAnswer === option;

            let optionClass = "week-option";

            if (isSelected && feedback === "correct") {
              optionClass += " week-correct";
            }

            return (
              <button
                key={day.en}
                type="button"
                className={optionClass}
                onClick={() => handleAnswer(option)}
                disabled={feedback === "correct"}
              >
                <span className="week-option-letter">
                  {String.fromCharCode(65 + index)}
                </span>

                <span>{option}</span>
              </button>
            );
          })}
        </div>

        {feedback === "correct" && (
          <div className="week-feedback week-feedback-correct">
            ✓ Correct answer! Very good!
          </div>
        )}

        {feedback === "wrong" && (
          <div className="week-feedback week-feedback-wrong">
            ✗ Wrong answer! Try again.
          </div>
        )}
      </div>

      {/* PRINT WORKSHEET */}
      {showWorksheet && (
        <WeekPracticeWorksheet
          language={language}
          onClose={() => setShowWorksheet(false)}
        />
      )}
    </div>
  );
}

export default WeekPractice;
