
import React, { useState } from "react";
import "./MonthPracticeWorksheet.css";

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

// LEVEL 3: FILL IN THE BLANKS
const makeLevel3Question = (language) => {
  const blankCount = Math.random() < 0.5 ? 1 : 2;
  const length = blankCount + 2;
  const start = Math.floor(Math.random() * 12);

  const sequence = Array.from(
    { length },
    (_, index) => MONTHS[(start + index) % 12]
  );

  const positions = shuffle(
    Array.from({ length }, (_, index) => index)
  )
    .slice(0, blankCount)
    .sort((a, b) => a - b);

  const answers = positions.map((position) => sequence[position]);
  const answer = answers.join(" / ");

  const display = sequence.map((month, index) =>
    positions.includes(index) ? "____________" : month
  );

  const wrongOptions = [];

  while (wrongOptions.length < 3) {
    const wrong = shuffle(
      MONTHS.filter((month) => !answers.includes(month))
    )
      .slice(0, blankCount)
      .join(" / ");

    if (
      wrong &&
      wrong !== answer &&
      !wrongOptions.includes(wrong)
    ) {
      wrongOptions.push(wrong);
    }
  }

  return {
    type: 3,
    prompt:
      language === "en"
        ? `Fill in the missing month${blankCount > 1 ? "s" : ""}:`
        : `Missing month${blankCount > 1 ? "s" : ""} ni fill cheyyandi:`,
    display,
    options: shuffle([answer, ...wrongOptions]),
    answer,
  };
};

// LEVEL 4: ARRANGE THE MONTHS
const makeLevel4Question = (language) => ({
  type: 4,
  prompt:
    language === "en"
      ? "Arrange the months in the correct order."
      : "Months ni correct order lo arrange cheyyandi.",
  months: shuffle(MONTHS),
  answer: MONTHS,
});

// CREATE QUESTION
function createQuestion(level, language) {
  if (level === "3") {
    return makeLevel3Question(language);
  }

  if (level === "4") {
    return makeLevel4Question(language);
  }

  const idx = Math.floor(Math.random() * 12);
  const month = MONTHS[idx];

  let prompt = "";
  let answer = "";
  let pool = [];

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

    prompt = language === "en" ? type.en : type.te;
    answer = MONTHS[answerIndex];

    pool = MONTHS.filter((_, index) => index !== answerIndex);
  } else {
    const type = Math.random() < 0.5 ? "order" : "days";

    if (type === "order") {
      prompt =
        language === "en"
          ? `${month} is which month of the year?`
          : `${month} year lo enno month?`;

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
  }

  return {
    type: Number(level),
    prompt,
    options: shuffle([
      answer,
      ...shuffle(pool).slice(0, 3),
    ]),
    answer,
  };
}

// GENERATE MULTIPLE QUESTIONS
function generateQuestions(count, level, language) {
  return Array.from(
    { length: count },
    () => createQuestion(level, language)
  );
}

// BUILD PRINTABLE WORKSHEET
function buildWorksheetHtml(questions, level, language) {
  const languageLabel =
    language === "en" ? "English" : "Telugu";

  const levelLabels = {
    "1": "Level 1 - Month Before & After",
    "2": "Level 2 - Month Order & Days",
    "3": "Level 3 - Fill in the Blanks",
    "4": "Level 4 - Arrange the Months",
  };

  const questionHtml = questions
    .map((question, index) => {
      if (question.type === 3) {
        return `
          <article class="question">
            <div class="question-heading">
              <strong>${index + 1}.</strong>
              <span>${escapeHtml(question.prompt)}</span>
            </div>

            <div class="sequence">
              ${question.display
                .map((item) => `
                  <span class="${item === "____________" ? "blank" : "month-chip"}">
                    ${escapeHtml(item)}
                  </span>
                `)
                .join("")}
            </div>

            <div class="options">
              ${question.options
                .map((option, optionIndex) => `
                  <div class="option">
                    <span class="option-letter">
                      ${String.fromCharCode(65 + optionIndex)}.
                    </span>
                    <span>${escapeHtml(option)}</span>
                  </div>
                `)
                .join("")}
            </div>
          </article>
        `;
      }

      if (question.type === 4) {
        return `
          <article class="question arrange-question">
            <div class="question-heading">
              <strong>${index + 1}.</strong>
              <span>${escapeHtml(question.prompt)}</span>
            </div>

            <div class="shuffled-months">
              ${question.months
                .map((month) => `
                  <span>${escapeHtml(month)}</span>
                `)
                .join("")}
            </div>

            <div class="answer-lines">
              ${MONTHS.map((_, monthIndex) => `
                <div class="answer-line">
                  <strong>${monthIndex + 1}.</strong>
                  <span></span>
                </div>
              `).join("")}
            </div>
          </article>
        `;
      }

      return `
        <article class="question">
          <div class="question-heading">
            <strong>${index + 1}.</strong>
            <span>${escapeHtml(question.prompt)}</span>
          </div>

          <div class="options">
            ${question.options
              .map((option, optionIndex) => `
                <div class="option">
                  <span class="option-letter">
                    ${String.fromCharCode(65 + optionIndex)}.
                  </span>
                  <span>${escapeHtml(option)}</span>
                </div>
              `)
              .join("")}
          </div>
        </article>
      `;
    })
    .join("");

  const answerHtml = questions
    .map((question, index) => {
      const answer =
        question.type === 4
          ? question.answer.join(" → ")
          : question.answer;

      return `
        <div class="answer-item">
          <strong>${index + 1}.</strong>
          <span>${escapeHtml(answer)}</span>
        </div>
      `;
    })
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
  align-items: flex-start;
  gap: 10px;
  font-size: 16px;
  line-height: 1.5;
  font-weight: 600;
}

.question-heading strong,
.option-letter {
  color: #3288ca;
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
  font-size: 14px;
  padding: 3px 0;
}

.sequence,
.shuffled-months {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 14px 0 10px 30px;
}

.month-chip,
.blank,
.shuffled-months span {
  border: 1px solid #cbd9e8;
  border-radius: 6px;
  padding: 7px 9px;
  font-size: 13px;
}

.blank {
  min-width: 90px;
  text-align: center;
  border-bottom: 2px solid #3288ca;
}

.answer-lines {
  margin: 12px 0 0 30px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px 18px;
}

.answer-line {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.answer-line strong {
  color: #3288ca;
}

.answer-line span {
  flex: 1;
  border-bottom: 1px solid #7c8da5;
  height: 20px;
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
  font-size: 14px;
  display: flex;
  gap: 12px;
  overflow-wrap: anywhere;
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
    <button onclick="window.print()">
      Print / Save as PDF
    </button>
  </div>

  <section class="page">
    <h1>MONTH PRACTICE</h1>

    <p class="subtitle">
      ${escapeHtml(levelLabels[level])}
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
        <div className="month-worksheet-icon">🖨️</div>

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
