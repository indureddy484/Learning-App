
import React, { useState } from "react";
import "./WeekPracticeWorksheet.css";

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
  "first", "second", "third", "fourth",
  "fifth", "sixth", "seventh",
];

const TELUGU_ORDINALS = [
  "modati", "rendo", "moodo", "nalugo",
  "aidho", "aaro", "yedho",
];

const shuffleArray = (array) => {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
};

const generateQuestions = (count, language) => {
  const questions = [];
  let previousDayIndex = -1;

  for (let i = 0; i < count; i++) {
    let dayIndex;

    do {
      dayIndex = Math.floor(Math.random() * DAYS.length);
    } while (DAYS.length > 1 && dayIndex === previousDayIndex);

    previousDayIndex = dayIndex;

    const correctDay = DAYS[dayIndex];

    const question =
      language === "en"
        ? `The ${ORDINALS[dayIndex]} day of the week is`
        : `Vaaram lo ${TELUGU_ORDINALS[dayIndex]} roju`;

    const wrongAnswers = DAYS
      .filter((_, index) => index !== dayIndex)
      .map((day) => day[language]);

    const options = shuffleArray([
      correctDay[language],
      ...shuffleArray(wrongAnswers).slice(0, 3),
    ]);

    questions.push({
      question,
      options,
      correctAnswer: correctDay[language],
    });
  }

  return questions;
};

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const buildWorksheetHtml = (questions, language) => {
  const questionHtml = questions
    .map(
      (question, index) => `
        <article class="question">
          <div class="question-heading">
            <strong>${index + 1}.</strong>
            <span>${escapeHtml(question.question)}?</span>
          </div>

          <div class="options">
            ${question.options
              .map(
                (option, optionIndex) => `
                  <div class="option">
                    <span class="option-letter">
                      ${String.fromCharCode(65 + optionIndex)}.
                    </span>
                    <span>${escapeHtml(option)}</span>
                  </div>
                `
              )
              .join("")}
          </div>
        </article>
      `
    )
    .join("");

  const answerHtml = questions
    .map(
      (question, index) => `
        <div class="answer-item">
          <strong>${index + 1}.</strong>
          <span>${escapeHtml(question.correctAnswer)}</span>
        </div>
      `
    )
    .join("");

  const languageLabel =
    language === "en" ? "English" : "Telugu";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Week Practice Worksheet</title>

<style>
  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    background: #eef3f9;
    color: #263b5c;
    font-family: Arial, sans-serif;
  }

  .toolbar {
    position: sticky;
    top: 0;
    z-index: 10;
    padding: 14px;
    background: white;
    border-bottom: 1px solid #dce5f0;
    text-align: center;
  }

  .toolbar button {
    background: #3288ca;
    color: white;
    border: none;
    padding: 12px 22px;
    border-radius: 8px;
    font-size: 15px;
    font-weight: bold;
    cursor: pointer;
  }

  .page {
    width: 210mm;
    min-height: 297mm;
    margin: 20px auto;
    padding: 15mm;
    background: white;
    box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  }

  h1 {
    margin: 0;
    text-align: center;
    color: #245d91;
    font-size: 27px;
  }

  .subtitle {
    text-align: center;
    color: #71809a;
    font-size: 15px;
    margin: 8px 0 24px;
  }

  .student-info {
    display: flex;
    justify-content: space-between;
    gap: 15px;
    font-size: 15px;
    margin-bottom: 20px;
  }

  .worksheet-info {
    display: flex;
    justify-content: space-between;
    border-top: 1px solid #b6c7da;
    border-bottom: 1px solid #b6c7da;
    padding: 11px 0;
    margin-bottom: 18px;
    font-size: 14px;
  }

  .question {
    border: 1px solid #d9e4f0;
    border-radius: 9px;
    padding: 13px 15px;
    margin-bottom: 12px;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .question-heading {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-size: 17px;
    line-height: 1.5;
    font-weight: 600;
  }

  .question-heading strong {
    color: #3288ca;
    min-width: 20px;
  }

  .options {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px 15px;
    margin: 12px 0 0 30px;
  }

  .option {
    display: flex;
    gap: 7px;
    align-items: center;
    font-size: 15px;
    padding: 3px 0;
  }

  .option-letter {
    color: #3288ca;
    font-weight: bold;
  }

  .answer-key {
    break-before: page;
    page-break-before: always;
  }

  .answer-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px 18px;
    margin-top: 25px;
  }

  .answer-item {
    padding: 12px;
    border-bottom: 1px solid #dce5f0;
    font-size: 16px;
    display: flex;
    gap: 12px;
    break-inside: avoid;
  }

  .answer-item strong {
    color: #3288ca;
  }

  @page {
    size: A4;
    margin: 12mm;
  }

  @media print {
    body {
      background: white;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .toolbar {
      display: none;
    }

    .page {
      width: auto;
      min-height: 0;
      margin: 0;
      padding: 0;
      box-shadow: none;
    }

    .answer-key {
      break-before: page;
      page-break-before: always;
    }
  }

  @media screen and (max-width: 850px) {
    .page {
      width: 100%;
      min-height: 0;
      padding: 20px;
      margin: 10px 0;
    }

    .question-heading {
      font-size: 16px;
    }
  }
</style>
</head>

<body>
  <div class="toolbar">
    <button onclick="window.print()">
      Print / Save as PDF
    </button>
  </div>

  <section class="page">
    <h1>WEEK PRACTICE</h1>
    <p class="subtitle">Choose the correct day of the week</p>

    <div class="student-info">
      <span>Name: __________________________</span>
      <span>Date: ______________</span>
    </div>

    <div class="worksheet-info">
      <span>Language: ${languageLabel}</span>
      <span>Questions: ${questions.length}</span>
    </div>

    ${questionHtml}
  </section>

  <section class="page answer-key">
    <h1>ANSWER KEY</h1>
    <p class="subtitle">Week Practice - ${languageLabel}</p>

    <div class="answer-grid">
      ${answerHtml}
    </div>
  </section>
</body>
</html>`;
};

function WeekPracticeWorksheet({ language, onClose }) {
  const [questionCount, setQuestionCount] = useState("10");
  const [error, setError] = useState("");

  const generateAndPrint = () => {
    const rawCount = questionCount.trim();
    const count = Number(rawCount);

    if (
      !/^[0-9]+$/.test(rawCount) ||
      !Number.isSafeInteger(count) ||
      count < 1 ||
      count > 100
    ) {
      setError("Enter a whole number between 1 and 100.");
      return;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      setError("Please allow popups to print the worksheet.");
      return;
    }

    const questions = generateQuestions(count, language);
    const html = buildWorksheetHtml(questions, language);

    setError("");

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
  };

  return (
    <div
      className="week-worksheet-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="week-worksheet-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="week-worksheet-title"
      >
        <div className="week-worksheet-icon">🖨️</div>

        <h2 id="week-worksheet-title">
          Week Practice Worksheet
        </h2>

        <p className="week-worksheet-description">
          Create a printable worksheet with questions and an answer key.
        </p>

        <div className="week-worksheet-language">
          Language: {language === "en" ? "English" : "Telugu"}
        </div>

        <label htmlFor="week-worksheet-count">
          How many questions do you want?
        </label>

        <input
          id="week-worksheet-count"
          type="number"
          min="1"
          max="100"
          step="1"
          value={questionCount}
          onChange={(event) => {
            setQuestionCount(event.target.value);
            setError("");
          }}
        />

        <p className="week-worksheet-hint">
          Enter a number between 1 and 100.
        </p>

        {error && (
          <p className="week-worksheet-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="button"
          className="week-worksheet-generate"
          onClick={generateAndPrint}
        >
          🖨️ Generate Worksheet
        </button>

        <button
          type="button"
          className="week-worksheet-cancel"
          onClick={onClose}
        >
          Cancel
        </button>
      </section>
    </div>
  );
}

export default WeekPracticeWorksheet;
