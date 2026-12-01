
import React, { useState } from "react";
import "./MonthPracticeWorksheet.css";

const MONTHS = [
  { en: "January", te: "January" },
  { en: "February", te: "February" },
  { en: "March", te: "March" },
  { en: "April", te: "April" },
  { en: "May", te: "May" },
  { en: "June", te: "June" },
  { en: "July", te: "July" },
  { en: "August", te: "August" },
  { en: "September", te: "September" },
  { en: "October", te: "October" },
  { en: "November", te: "November" },
  { en: "December", te: "December" },
];

const DAYS_IN_MONTH = [
  31, 28, 31, 30, 31, 30,
  31, 31, 30, 31, 30, 31
];

const shuffle = (arr) => {
  const a = [...arr];

  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }

  return a;
};

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function createQuestion(level, language) {
  const idx = Math.floor(Math.random() * 12);
  const month = MONTHS[idx][language];

  let prompt = "";
  let answer = "";
  let pool = [];

  if (level === "1") {
    const types = [
      {
        offset: 1,
        en: `If this month is ${month}, what will next month be?`,
        te: `Ee month ${month} ayithe, next month emiti?`
      },
      {
        offset: -1,
        en: `If this month is ${month}, what was last month?`,
        te: `Ee month ${month} ayithe, last month emiti?`
      },
      {
        offset: 1,
        en: `If last month was ${month}, what is the present month?`,
        te: `Last month ${month} ayithe, present month emiti?`
      },
      {
        offset: 1,
        en: `If next month is ${month}, what is the present month?`,
        te: `Next month ${month} ayithe, present month emiti?`
      },
      {
        offset: 2,
        en: `If last month was ${month}, what will next month be?`,
        te: `Last month ${month} ayithe, next month emiti?`
      },
      {
        offset: -2,
        en: `If next month is ${month}, what was last month?`,
        te: `Next month ${month} ayithe, last month emiti?`
      }
    ];

    const type = types[Math.floor(Math.random() * types.length)];
    const answerIndex = (idx + type.offset + 12) % 12;

    prompt = language === "en" ? type.en : type.te;
    answer = MONTHS[answerIndex][language];

    pool = MONTHS
      .filter((_, i) => i !== answerIndex)
      .map(m => m[language]);

  } else {
    const type = Math.random() < 0.5 ? "order" : "days";

    if (type === "order") {
      prompt = language === "en"
        ? `${month} is which month of the year?`
        : `${month} samvatsaram lo enava nela?`;

      answer = String(idx + 1);

      pool = Array.from({ length: 12 }, (_, i) => String(i + 1))
        .filter(v => v !== answer);

    } else {
      prompt = language === "en"
        ? `How many days are there in ${month}?`
        : `${month} nelalo enni rojulu untayi?`;

      answer = String(DAYS_IN_MONTH[idx]);
      pool = ["28", "29", "30", "31"].filter(v => v !== answer);
    }
  }

  const options = shuffle([
    answer,
    ...shuffle(pool).slice(0, 3)
  ]);

  return {
    prompt,
    options,
    answer
  };
}

function generateQuestions(count, level, language) {
  return Array.from(
    { length: count },
    () => createQuestion(level, language)
  );
}

function buildWorksheetHtml(questions, level, language) {
  const languageLabel =
    language === "en" ? "English" : "Telugu";

  const levelLabel =
    level === "1"
      ? "Level 1 - Month Before & After"
      : "Level 2 - Month Order & Days";

  const questionHtml = questions
    .map((question, index) => `
      <article class="question">
        <div class="question-heading">
          <strong>${index + 1}.</strong>
          <span>${escapeHtml(question.prompt)}</span>
        </div>

        <div class="options">
          ${question.options.map((option, optionIndex) => `
            <div class="option">
              <span class="option-letter">
                ${String.fromCharCode(65 + optionIndex)}.
              </span>
              <span>${escapeHtml(option)}</span>
            </div>
          `).join("")}
        </div>
      </article>
    `)
    .join("");

  const answerHtml = questions
    .map((question, index) => `
      <div class="answer-item">
        <strong>${index + 1}.</strong>
        <span>${escapeHtml(question.answer)}</span>
      </div>
    `)
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Month Practice Worksheet</title>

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
    gap: 12px;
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
    <h1>MONTH PRACTICE</h1>

    <p class="subtitle">
      ${escapeHtml(levelLabel)}
    </p>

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

    <p class="subtitle">
      Month Practice - ${languageLabel}
    </p>

    <div class="answer-grid">
      ${answerHtml}
    </div>
  </section>
</body>
</html>`;
}

function MonthPracticeWorksheet({ level, language, onClose }) {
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

    const questions = generateQuestions(
      count,
      level,
      language
    );

    const html = buildWorksheetHtml(
      questions,
      level,
      language
    );

    setError("");

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
  };

  return (
    <div
      className="month-worksheet-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="month-worksheet-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="month-worksheet-title"
      >
        <div className="month-worksheet-icon">
          🖨️
        </div>

        <h2 id="month-worksheet-title">
          Month Practice Worksheet
        </h2>

        <p className="month-worksheet-description">
          Create a printable worksheet with questions and an answer key.
        </p>

        <div className="month-worksheet-language">
          Level {level} | Language:{" "}
          {language === "en" ? "English" : "Telugu"}
        </div>

        <label htmlFor="month-worksheet-count">
          How many questions do you want?
        </label>

        <input
          id="month-worksheet-count"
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

        <p className="month-worksheet-hint">
          Enter a number between 1 and 100.
        </p>

        {error && (
          <p className="month-worksheet-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="button"
          className="month-worksheet-generate"
          onClick={generateAndPrint}
        >
          🖨️ Generate Worksheet
        </button>

        <button
          type="button"
          className="month-worksheet-cancel"
          onClick={onClose}
        >
          Cancel
        </button>
      </section>
    </div>
  );
}

export default MonthPracticeWorksheet;
