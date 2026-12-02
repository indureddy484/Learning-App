
import React, { useState } from "react";
import "./WeekPracticeWorksheet.css";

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
  if (number % 100 >= 11 && number % 100 <= 13) {
    return `${number}th`;
  }

  if (number % 10 === 1) return `${number}st`;
  if (number % 10 === 2) return `${number}nd`;
  if (number % 10 === 3) return `${number}rd`;

  return `${number}th`;
};

// LEVEL 1
const makeLevel1Question = (language) => {
  const index = Math.floor(Math.random() * 7);
  const answer = DAYS[index];

  const question = language === "en"
    ? `The ${ORDINALS[index]} day of the week is`
    : `Week lo ${ordinalNumber(index + 1)} day enti?`;

  const options = shuffle([
    answer,
    ...shuffle(DAYS.filter((day) => day !== answer)).slice(0, 3),
  ]);

  return { type: 1, question, options, answer };
};

// LEVEL 2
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
  )
    .slice(0, blankCount)
    .sort((a, b) => a - b);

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
    type: 2,
    display,
    answer,
    options: shuffle([answer, ...wrongOptions]),
  };
};

// LEVEL 3
const makeLevel3Question = () => ({
  type: 3,
  shuffledDays: shuffle(DAYS),
  answer: DAYS,
});

// GENERATE QUESTIONS
const generateQuestions = (count, level, language) => {
  return Array.from({ length: count }, () => {
    if (level === "2") return makeLevel2Question();
    if (level === "3") return makeLevel3Question();

    return makeLevel1Question(language);
  });
};

// ESCAPE HTML
const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// BUILD WORKSHEET HTML
const buildWorksheetHtml = (questions, level, language) => {
  const languageLabel = language === "en" ? "English" : "Telugu";

  const levelNames = {
    "1": "Identify the Day",
    "2": "Fill in the Blanks",
    "3": "Arrange the Weekdays",
  };

  const questionHtml = questions.map((question, index) => {
    let content = "";

    // LEVEL 1
    if (question.type === 1) {
      content = `
        <div class="question-text">
          ${escapeHtml(question.question)}
        </div>

        <div class="options">
          ${question.options.map((option, optionIndex) => `
            <div class="option">
              <strong>${String.fromCharCode(65 + optionIndex)}.</strong>
              <span>${escapeHtml(option)}</span>
            </div>
          `).join("")}
        </div>
      `;
    }

    // LEVEL 2
    if (question.type === 2) {
      content = `
        <div class="question-text">
          Fill in the missing day(s):
        </div>

        <div class="sequence">
          ${question.display.map((item) => `
            <span class="${item === "__________" ? "blank" : "day"}">
              ${escapeHtml(item)}
            </span>
          `).join("")}
        </div>

        <div class="options">
          ${question.options.map((option, optionIndex) => `
            <div class="option">
              <strong>${String.fromCharCode(65 + optionIndex)}.</strong>
              <span>${escapeHtml(option)}</span>
            </div>
          `).join("")}
        </div>
      `;
    }

    // LEVEL 3
    if (question.type === 3) {
      content = `
        <div class="question-text">
          Arrange these weekdays in the correct order.
        </div>

        <div class="shuffled-days">
          ${question.shuffledDays.map((day) => `
            <span>${escapeHtml(day)}</span>
          `).join("")}
        </div>

        <div class="answer-lines">
          ${DAYS.map((_, position) => `
            <div class="answer-line">
              <strong>${position + 1}.</strong>
              <span>________________________________</span>
            </div>
          `).join("")}
        </div>
      `;
    }

    return `
      <article class="question">
        <div class="question-heading">
          <strong>Q${index + 1}.</strong>
          <div>${content}</div>
        </div>
      </article>
    `;
  }).join("");

  // ANSWER KEY
  const answerHtml = questions.map((question, index) => {
    let answer = "";

    if (question.type === 1) {
      answer = question.answer;
    } else if (question.type === 2) {
      answer = question.answer;
    } else {
      answer = question.answer.join(" → ");
    }

    return `
      <div class="answer-item">
        <strong>${index + 1}.</strong>
        <span>${escapeHtml(answer)}</span>
      </div>
    `;
  }).join("");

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

  .student-info,
  .worksheet-info {
    display: flex;
    justify-content: space-between;
    gap: 15px;
    font-size: 14px;
    margin-bottom: 20px;
  }

  .worksheet-info {
    border-top: 1px solid #b6c7da;
    border-bottom: 1px solid #b6c7da;
    padding: 11px 0;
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
    gap: 10px;
    font-size: 16px;
    line-height: 1.5;
  }

  .question-heading > strong {
    color: #3288ca;
    min-width: 28px;
  }

  .question-text {
    font-weight: 600;
    margin-bottom: 10px;
  }

  /* LEVEL 1 AND LEVEL 2 OPTIONS */
  .options {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px 15px;
    margin: 10px 0 0 5px;
  }

  .option {
    display: flex;
    gap: 7px;
    font-size: 15px;
  }

  .option strong {
    color: #3288ca;
  }

  /* LEVEL 2 SEQUENCE */
  .sequence {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin: 12px 0;
  }

  .sequence span {
    padding: 7px 9px;
    border-radius: 6px;
    font-size: 14px;
  }

  .sequence .day {
    background: #edf5fc;
    border: 1px solid #cbdced;
  }

  .sequence .blank {
    min-width: 90px;
    text-align: center;
    border-bottom: 2px solid #3288ca;
    border-radius: 0;
  }

  /* =====================================
     LEVEL 3 - COLUMN-WISE WEEKDAYS
  ===================================== */

  .shuffled-days {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: repeat(4, auto);
    grid-auto-flow: column;
    gap: 10px 18px;
    margin: 12px 0 15px;
  }

  .shuffled-days span {
    background: #edf5fc;
    border: 1px solid #cbdced;
    border-radius: 6px;
    padding: 9px 10px;
    font-size: 14px;
    text-align: center;
  }

  /* ANSWER LINES - COLUMN-WISE */
  .answer-lines {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: repeat(4, auto);
    grid-auto-flow: column;
    gap: 14px 20px;
    margin-top: 15px;
  }

  .answer-line {
    display: flex;
    gap: 8px;
    align-items: center;
    min-height: 32px;
  }

  .answer-line strong {
    color: #3288ca;
    min-width: 20px;
  }

  /* ANSWER KEY */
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
    font-size: 15px;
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
  }
</style>
</head>

<body>
  <div class="toolbar">
    <button onclick="window.print()">Print / Save as PDF</button>
  </div>

  <section class="page">
    <h1>WEEK PRACTICE</h1>

    <p class="subtitle">
      Level ${level} - ${escapeHtml(levelNames[level])}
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
      Week Practice - Level ${level}
    </p>

    <div class="answer-grid">
      ${answerHtml}
    </div>
  </section>
</body>
</html>`;
};

// MAIN COMPONENT
function WeekPracticeWorksheet({ language, level = "1", onClose }) {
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

    const questions = generateQuestions(count, level, language);
    const html = buildWorksheetHtml(questions, level, language);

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
        if (event.target === event.currentTarget) onClose();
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
          Level {level} | Language: {language === "en" ? "English" : "Telugu"}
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
