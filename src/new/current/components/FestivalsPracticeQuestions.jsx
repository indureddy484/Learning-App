import React, { useState } from "react";
import "./FestivalsPracticeQuestions.css";

const shuffle = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const optionLetters = ["A", "B", "C", "D", "E", "F"];

function buildLevelOne(questions) {
  return `
    <h2 class="festival-print-section-title">Level 1 - Multiple Choice</h2>
    <p class="festival-print-instruction">Circle the correct answer.</p>
    <ol class="festival-print-mcq-list">
      ${questions.map((item, index) => `
        <li class="festival-print-mcq-question">
          <p class="festival-print-question-text">${escapeHtml(item.question)}</p>
          <div class="festival-print-options">
            ${(item.options || []).map((option, optionIndex) => `
              <span>(${optionLetters[optionIndex] || optionIndex + 1}) ${escapeHtml(option)}</span>
            `).join("")}
          </div>
        </li>
      `).join("")}
    </ol>`;
}

function buildLevelTwo(items) {
  const choices = shuffle(items);
  return `
    <h2 class="festival-print-section-title">Level 2 - Match the Following</h2>
    <p class="festival-print-instruction">Write the correct festival name beside each date.</p>
    <div class="festival-print-match-grid">
      <section class="festival-print-match-card"><h3>Column A - Dates</h3><ol>
        ${items.map((item) => `<li>${escapeHtml(item.date)} <span class="festival-print-blank">______________</span></li>`).join("")}
      </ol></section>
      <section class="festival-print-match-card"><h3>Column B - Festivals</h3><ol type="A">
        ${choices.map((item) => `<li>${escapeHtml(item.festival)}</li>`).join("")}
      </ol></section>
    </div>`;
}

function buildLevelThree(items) {
  return `
    <h2 class="festival-print-section-title">Level 3 - Identify the Festival</h2>
    <p class="festival-print-instruction">Look at each picture and circle the correct answer.</p>
    <div class="festival-print-picture-grid">
      ${items.map((item, index) => `
        <section class="festival-print-picture-card">
          <p><strong>${index + 1}. Identify this occasion:</strong></p>
          <img src="${escapeHtml(item.image)}.jpg" alt="Festival or celebration" onerror="if(!this.dataset.fallback){this.dataset.fallback='1';this.src='${escapeHtml(item.image)}.png';}" />
          <div class="festival-print-picture-options">
            ${(item.options || []).map((option, optionIndex) => `<span>(${optionLetters[optionIndex] || optionIndex + 1}) ${escapeHtml(option)}</span>`).join("")}
          </div>
        </section>`).join("")}
    </div>`;
}

function buildLevelFour(items, makePrintableWordGrid) {
  return `
    <h2 class="festival-print-section-title">Level 4 - Word Search</h2>
    <p class="festival-print-instruction">Read each question carefully. Find and circle the correct answer hidden in the letter grid.</p>
    <div class="festival-print-word-grid-list">
      ${items.map((item, index) => {
        const grid = makePrintableWordGrid(item.answer);
        return `<section class="festival-print-word-card">
          <p class="festival-print-word-question"><strong>${index + 1}. ${escapeHtml(item.question || 'Find the hidden word.')}</strong></p>
          <div class="festival-print-letter-grid" style="grid-template-columns:repeat(${grid.length}, 25px)">
            ${grid.flat().map((letter) => `<span>${escapeHtml(letter)}</span>`).join("")}
          </div>
        </section>`;
      }).join("")}
    </div>`;
}

function buildAnswerKey(level, items) {
  let rows = [];
  if (level === 1) rows = items.map((item) => `${escapeHtml(item.question)} — ${escapeHtml(item.answer)}`);
  if (level === 2) rows = items.map((item) => `${escapeHtml(item.date)} — ${escapeHtml(item.festival)}`);
  if (level === 3) rows = items.map((item, index) => `${index + 1}. ${escapeHtml(item.answer || item.festival || "")}`);
  if (level === 4) rows = items.map((item, index) => `${index + 1}. ${escapeHtml(item.answer || "")}`);
  return `<section class="festival-print-page festival-print-answer-page">
    <h1 class="festival-print-title">ANSWER KEY</h1>
    <p class="festival-print-subtitle">Festivals - Level ${level}</p>
    <ol class="festival-print-answer-list">${rows.map((row) => `<li>${row}</li>`).join("")}</ol>
  </section>`;
}

function copyAppStyles(printWindow) {
  const targetHead = printWindow.document.head;
  document.querySelectorAll('link[rel="stylesheet"]').forEach((link) => {
    const clone = printWindow.document.createElement("link");
    clone.rel = "stylesheet";
    clone.href = link.href;
    targetHead.appendChild(clone);
  });
  document.querySelectorAll("style").forEach((style) => {
    const clone = printWindow.document.createElement("style");
    clone.textContent = style.textContent;
    targetHead.appendChild(clone);
  });
}

function openWorksheet(level, items, makePrintableWordGrid) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return false;

  const body = level === 1
    ? buildLevelOne(items)
    : level === 2
      ? buildLevelTwo(items)
      : level === 3
        ? buildLevelThree(items)
        : buildLevelFour(items, makePrintableWordGrid);

  printWindow.document.open();
  printWindow.document.write(`<!doctype html>
    <html lang="en"><head><meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Festivals Practice Worksheet</title></head>
    <body class="festival-print-body">
      <div class="festival-print-toolbar"><button id="festival-print-action" type="button">Print / Save as PDF</button></div>
      <main class="festival-print-page">
        <h1 class="festival-print-title">FESTIVALS PRACTICE WORKSHEET</h1>
        <p class="festival-print-subtitle">Level ${level} · Learn, Practice and Enjoy</p>
        <div class="festival-print-student-info"><span>Name: ______________________________</span><span>Date: ________________</span></div>
        ${body}
      </main>
      ${buildAnswerKey(level, items)}
    </body></html>`);
  printWindow.document.close();
  copyAppStyles(printWindow);
  const printButton = printWindow.document.getElementById("festival-print-action");
  printButton.addEventListener("click", () => printWindow.print());
  printWindow.focus();
  // Wait for linked CSS and worksheet images before opening the print dialog.
  const waitForAssets = () => {
    const images = Array.from(printWindow.document.images);
    return Promise.all(images.map((image) => image.complete ? Promise.resolve() : new Promise((resolve) => {
      image.onload = resolve;
      image.onerror = resolve;
    })));
  };
  Promise.all([waitForAssets(), new Promise((resolve) => setTimeout(resolve, 500))]).then(() => {
    printWindow.print();
  });
  return true;
}

export default function FestivalsPracticeQuestions({ questionSources, makePrintableWordGrid }) {
  const [isOpen, setIsOpen] = useState(false);
  const [level, setLevel] = useState("1");
  const [count, setCount] = useState("10");
  const [error, setError] = useState("");

  const generateWorksheet = () => {
    const rawCount = count.trim();
    const requestedCount = Number(rawCount);
    if (!/^\d+$/.test(rawCount) || !Number.isSafeInteger(requestedCount) || requestedCount < 1 || requestedCount > 100) {
      setError("Enter a whole number between 1 and 100.");
      return;
    }
    const selectedLevel = Number(level);
    const source = questionSources[selectedLevel] || [];
    const selectedItems = shuffle(source).slice(0, Math.min(requestedCount, source.length));
    if (!selectedItems.length) {
      setError("No prepared questions are available for this level.");
      return;
    }
    const opened = openWorksheet(selectedLevel, selectedItems, makePrintableWordGrid);
    if (!opened) {
      setError("Please allow popups for this website to generate the worksheet.");
      return;
    }
    setError("");
    setIsOpen(false);
  };

  return (
    <div className="festival-practice-component">
      <div className="festival-practice-trigger-wrap">
        <button className="festival-practice-trigger" type="button" onClick={() => { setError(""); setIsOpen(true); }}>
          🖨️ Practice Questions
        </button>
      </div>
      {isOpen && (
        <div className="festival-practice-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsOpen(false); }}>
          <section className="festival-practice-modal" role="dialog" aria-modal="true" aria-labelledby="festival-practice-title">
            <div className="festival-practice-icon">🖨️</div>
            <h2 id="festival-practice-title">Festivals Practice Worksheet</h2>
            <p className="festival-practice-description">Select a quiz level and the number of questions you want to print.</p>
            <label htmlFor="festival-practice-level">Select Level</label>
            <select id="festival-practice-level" value={level} onChange={(event) => { setLevel(event.target.value); setError(""); }}>
              <option value="1">Level 1 - Multiple Choice</option>
              <option value="2">Level 2 - Match the Following</option>
              <option value="3">Level 3 - Identify the Festival</option>
              <option value="4">Level 4 - Word Search</option>
            </select>
            <label htmlFor="festival-practice-count">How many questions do you want?</label>
            <input id="festival-practice-count" type="number" min="1" max="100" step="1" value={count} onChange={(event) => { setCount(event.target.value); setError(""); }} />
            <p className="festival-practice-hint">Enter a number between 1 and 100. If a level has fewer prepared questions, all available questions will be printed.</p>
            {error && <p className="festival-practice-error" role="alert">{error}</p>}
            <div className="festival-practice-actions">
              <button type="button" className="festival-practice-cancel" onClick={() => setIsOpen(false)}>Cancel</button>
              <button type="button" className="festival-practice-generate" onClick={generateWorksheet}>🖨️ Generate Worksheet</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
