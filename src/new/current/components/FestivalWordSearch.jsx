
import React, { useMemo, useState } from "react";
import "./FestivalWordSearch.css";

// =========================================
// SOUND FILES
// =========================================

const sounds = {
  veryGood: "/sounds/very-good.mp3",
  tryAgain: "/sounds/try-again.mp3",
};

// =========================================
// DIRECTIONS
// Only readable directions are allowed
// =========================================

const DIRECTIONS = [
  [0, 1],   // Left to right
  [1, 0],   // Top to bottom
  [1, 1],   // Diagonal top-left to bottom-right
  [1, -1],  // Diagonal top-right to bottom-left
];

const normalizeWord = (word) =>
  String(word).toUpperCase().replace(/[^A-Z0-9]/g, "");

// =========================================
// SHUFFLE ARRAY
// =========================================

const shuffleArray = (array) => {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
};

// =========================================
// PLAY SOUND
// =========================================

const playSound = (soundPath) => {
  const audio = new Audio(soundPath);

  audio.play().catch((error) => {
    console.warn("Unable to play quiz sound:", error);
  });
};

// =========================================
// GENERATE WORD SEARCH PUZZLE
// =========================================

const generatePuzzle = (answer) => {
  const word = normalizeWord(answer);
  const size = Math.max(10, word.length + 2);

  const grid = Array.from({ length: size }, () =>
    Array(size).fill("")
  );

  let wordCells = [];
  let placed = false;

  for (let attempt = 0; attempt < 1500 && !placed; attempt++) {
    const [rowStep, colStep] =
      DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];

    const startRow = Math.floor(Math.random() * size);
    const startCol = Math.floor(Math.random() * size);

    const endRow = startRow + rowStep * (word.length - 1);
    const endCol = startCol + colStep * (word.length - 1);

    if (
      endRow < 0 ||
      endRow >= size ||
      endCol < 0 ||
      endCol >= size
    ) {
      continue;
    }

    const cells = [];
    let canPlace = true;

    for (let i = 0; i < word.length; i++) {
      const row = startRow + rowStep * i;
      const col = startCol + colStep * i;

      if (grid[row][col] !== "" && grid[row][col] !== word[i]) {
        canPlace = false;
        break;
      }

      cells.push({ row, col });
    }

    if (canPlace) {
      cells.forEach((cell, index) => {
        grid[cell.row][cell.col] = word[index];
      });

      wordCells = cells;
      placed = true;
    }
  }

  // Safe fallback: horizontal placement
  if (!placed) {
    for (let i = 0; i < word.length; i++) {
      grid[0][i] = word[i];
    }

    wordCells = Array.from({ length: word.length }, (_, index) => ({
      row: 0,
      col: index,
    }));
  }

  // Fill remaining cells with random letters
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  const completedGrid = grid.map((row) =>
    row.map((letter) =>
      letter ||
      letters[Math.floor(Math.random() * letters.length)]
    )
  );

  return {
    grid: completedGrid,
    wordCells,
    size,
  };
};

// =========================================
// GET SELECTED CELLS IN A STRAIGHT LINE
// =========================================

const getSelectionCells = (start, end) => {
  if (!start || !end) return [];

  const rowDifference = end.row - start.row;
  const colDifference = end.col - start.col;

  const isStraight =
    rowDifference === 0 ||
    colDifference === 0 ||
    Math.abs(rowDifference) === Math.abs(colDifference);

  if (!isStraight) return [];

  const rowStep = Math.sign(rowDifference);
  const colStep = Math.sign(colDifference);

  const length =
    Math.max(
      Math.abs(rowDifference),
      Math.abs(colDifference)
    ) + 1;

  return Array.from({ length }, (_, index) => ({
    row: start.row + rowStep * index,
    col: start.col + colStep * index,
  }));
};

// =========================================
// MAIN COMPONENT
// =========================================

function FestivalWordSearch({ questions = [], onBack }) {
  const [shuffledQuestions, setShuffledQuestions] = useState(() =>
    shuffleArray(questions)
  );

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [startCell, setStartCell] = useState(null);
  const [endCell, setEndCell] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isFound, setIsFound] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [showResult, setShowResult] = useState(false);

  const question = shuffledQuestions[currentQuestion];

  const puzzle = useMemo(() => {
    if (!question) return null;
    return generatePuzzle(question.answer);
  }, [question]);

  // =========================================
  // NO QUESTIONS AVAILABLE
  // =========================================

  if (!questions.length) {
    return (
      <div className="festivals-quiz-container">
        <div className="quiz-card">
          <h2>No questions available.</h2>

          <button
            className="quiz-back-button"
            onClick={onBack}
            type="button"
          >
            Back to Levels
          </button>
        </div>
      </div>
    );
  }

  const selectionCells = getSelectionCells(startCell, endCell);

  const selectedKeys = new Set(
    selectionCells.map(
      (cell) => `${cell.row}-${cell.col}`
    )
  );

  const correctKeys = new Set(
    (puzzle?.wordCells || []).map(
      (cell) => `${cell.row}-${cell.col}`
    )
  );

  // =========================================
  // START DRAGGING
  // =========================================

  const startDragging = (event, row, col) => {
    if (isFound || showResult) return;

    event.preventDefault();

    setStartCell({ row, col });
    setEndCell({ row, col });
    setIsDragging(true);
    setFeedback("");
  };

  // =========================================
  // MOVE SELECTION
  // =========================================

  const moveSelection = (row, col) => {
    if (!isDragging || isFound) return;

    setEndCell({ row, col });
  };

  // =========================================
  // FINISH SELECTION AND CHECK ANSWER
  // =========================================

  const finishSelection = (row, col) => {
    if (!isDragging || isFound) return;

    const end = { row, col };
    const cells = getSelectionCells(startCell, end);

    setIsDragging(false);
    setEndCell(end);

    // Invalid selection
    if (!cells.length) {
      setFeedback("Select the letters in a straight line!");

      playSound(sounds.tryAgain);

      setStartCell(null);
      setEndCell(null);

      return;
    }

    const selectedWord = cells
      .map((cell) => puzzle.grid[cell.row][cell.col])
      .join("");

    const correctWord = normalizeWord(question.answer);

    // =====================================
    // CORRECT ANSWER
    // Reverse selection is NOT accepted
    // =====================================

    if (selectedWord === correctWord) {
      setIsFound(true);
      setScore((previous) => previous + 1);

      setFeedback("Excellent! You found the correct word!");

      playSound(sounds.veryGood);

      setTimeout(() => {
        if (currentQuestion === shuffledQuestions.length - 1) {
          setShowResult(true);
        } else {
          setCurrentQuestion((previous) => previous + 1);

          setStartCell(null);
          setEndCell(null);

          setIsFound(false);
          setFeedback("");
        }
      }, 1600);
    }

    // =====================================
    // WRONG ANSWER
    // =====================================

    else {
      setFeedback("Try again! Find the correct word.");

      playSound(sounds.tryAgain);

      setTimeout(() => {
        setStartCell(null);
        setEndCell(null);
      }, 500);
    }
  };

  // =========================================
  // CANCEL SELECTION
  // =========================================

  const cancelSelection = () => {
    setIsDragging(false);
    setStartCell(null);
    setEndCell(null);
  };

  // =========================================
  // PLAY AGAIN
  // =========================================

  const handlePlayAgain = () => {
    setShuffledQuestions(shuffleArray(questions));

    setCurrentQuestion(0);
    setScore(0);

    setStartCell(null);
    setEndCell(null);

    setIsDragging(false);
    setIsFound(false);

    setFeedback("");
    setShowResult(false);
  };

  // =========================================
  // RESULT SCREEN
  // =========================================

  if (showResult) {
    const percentage = Math.round(
      (score / shuffledQuestions.length) * 100
    );

    return (
      <div className="festivals-quiz-container">
        <div className="quiz-result-card word-search-result">
          <h1>Word Search Completed!</h1>

          <div className="word-search-result-icon">
            🏆
          </div>

          <h2>Your Score</h2>

          <div className="quiz-final-score">
            {score} / {shuffledQuestions.length}
          </div>

          <p>You found {score} hidden words!</p>

          <p>{percentage}% completed successfully.</p>

          <h3>
            {percentage === 100
              ? "Excellent! You found every word!"
              : "Very good! Keep learning and practicing!"}
          </h3>

          <button
            className="quiz-start-button"
            onClick={handlePlayAgain}
            type="button"
          >
            Play Again
          </button>

          <button
            className="quiz-back-button"
            onClick={onBack}
            type="button"
          >
            ← Choose Level
          </button>
        </div>
      </div>
    );
  }

  // =========================================
  // PROGRESS
  // =========================================

  const progress = Math.round(
    ((currentQuestion + (isFound ? 1 : 0)) /
      shuffledQuestions.length) *
      100
  );

  // =========================================
  // WORD SEARCH QUESTION SCREEN
  // =========================================

  return (
    <div className="festivals-quiz-container">
      <div className="quiz-card word-search-card">

        {/* HEADER */}

        <div className="word-search-header">
          <button
            className="quiz-back-button"
            onClick={onBack}
            type="button"
          >
            ← BACK
          </button>

          <h2>Festivals Quiz - Level 4</h2>
        </div>

        {/* PROGRESS BAR */}

        <div className="quiz-progress-section">
          <div className="quiz-progress-info">
            <span>
              Question {currentQuestion + 1} of{" "}
              {shuffledQuestions.length}
            </span>

            <span>Score: {score}</span>
          </div>

          <div className="word-search-progress">
            <div
              className="word-search-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* QUESTION */}

        <div className="word-search-question">
          <h3>{question.question}</h3>

          <p>
            Find the hidden answer. Drag from the first letter
            to the last letter!
          </p>
        </div>

        {/* ANSWER AREA */}

        <div className="word-search-answer">
          {normalizeWord(question.answer)
            .split("")
            .map((letter, index) => (
              <span key={index}>
                {isFound ? letter : ""}
              </span>
            ))}
        </div>

        {/* WORD SEARCH GRID */}

        <div
          className="word-search-board"
          style={{
            gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`,
          }}
          onPointerCancel={cancelSelection}
          onPointerLeave={() => {
            // Keep the current selection until the pointer is released.
          }}
        >
          {puzzle.grid.map((row, rowIndex) =>
            row.map((letter, colIndex) => {
              const key = `${rowIndex}-${colIndex}`;

              const isSelected = selectedKeys.has(key);

              const isCorrect =
                isFound && correctKeys.has(key);

              return (
                <button
                  key={key}
                  type="button"
                  className={`word-search-cell ${
                    isCorrect
                      ? "correct"
                      : isSelected
                      ? "selected"
                      : ""
                  }`}
                  onPointerDown={(event) =>
                    startDragging(event, rowIndex, colIndex)
                  }
                  onPointerEnter={() =>
                    moveSelection(rowIndex, colIndex)
                  }
                  onPointerUp={() =>
                    finishSelection(rowIndex, colIndex)
                  }
                  onContextMenu={(event) =>
                    event.preventDefault()
                  }
                  disabled={isFound}
                  aria-label={`Row ${rowIndex + 1}, column ${
                    colIndex + 1
                  }, letter ${letter}`}
                >
                  {letter}
                </button>
              );
            })
          )}
        </div>

        {/* FEEDBACK */}

        <div
          className={`word-search-feedback ${
            isFound ? "success" : ""
          }`}
          role="status"
          aria-live="polite"
        >
          {feedback ||
            "Look carefully and drag across the hidden word!"}
        </div>

        {/* SCORE */}

        <div className="word-search-score">
          Words found: {score} / {shuffledQuestions.length}
        </div>

        {/* EXPLANATION */}

        {isFound && (
          <div className="quiz-explanation">
            {question.explanation}
          </div>
        )}

      </div>
    </div>
  );
}

export default FestivalWordSearch;
