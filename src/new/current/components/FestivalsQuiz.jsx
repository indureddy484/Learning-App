
import React, { useEffect, useRef, useState } from "react";
import "./FestivalsQuiz.css";
import FestivalPictureQuiz from "./FestivalPictureQuiz";
import FestivalWordSearch from "./FestivalWordSearch";
import FestivalsPracticeQuestions from "./FestivalsPracticeQuestions";

const VERY_GOOD_SOUND = "/sounds/very-good.mp3";
const TRY_AGAIN_SOUND = "/sounds/try-again.mp3";

// =========================================
// SHUFFLE FUNCTION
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
// LEVEL 1 - MULTIPLE CHOICE QUESTIONS
// =========================================

export const questions = [
  {
    question: "Manam crackers emi festival roju kaalustam?",
    options: ["Holi", "Diwali", "Christmas", "Eid"],
    answer: "Diwali",
    explanation: "Diwali festival roju chala mandi crackers kaalustaru.",
  },
  {
    question: "December 25th roju manam emi festival celebrate chesukuntam?",
    options: ["Christmas", "Holi", "Eid", "Diwali"],
    answer: "Christmas",
    explanation: "December 25th roju manam Christmas celebrate chesukuntam.",
  },
  {
    question: "Manam colours ee festival roju aadukuntam?",
    options: ["Diwali", "Holi", "Christmas", "Eid"],
    answer: "Holi",
    explanation: "Holi festival roju manam colours tho aadukuntam.",
  },
  {
    question: "August 15th roju manam emi special day celebrate chesukuntam?",
    options: [
      "Republic Day",
      "Independence Day",
      "Teachers' Day",
      "Children's Day",
    ],
    answer: "Independence Day",
    explanation: "August 15th roju manam Independence Day celebrate chesukuntam.",
  },
  {
    question: "January 26th roju emi day celebrate chesukuntam?",
    options: [
      "Gandhi Jayanthi",
      "Independence Day",
      "Republic Day",
      "Teachers' Day",
    ],
    answer: "Republic Day",
    explanation: "January 26th roju manam Republic Day celebrate chesukuntam.",
  },
  {
    question: "Teachers ki thanks cheppadaniki emi day celebrate chestam?",
    options: [
      "Children's Day",
      "Teachers' Day",
      "Sports Day",
      "Annual Day",
    ],
    answer: "Teachers' Day",
    explanation: "Teachers ki respect and thanks cheppadaniki Teachers' Day celebrate chestam.",
  },
  {
    question: "November 14th roju emi special day celebrate chestam?",
    options: [
      "Teachers' Day",
      "Republic Day",
      "Children's Day",
      "Independence Day",
    ],
    answer: "Children's Day",
    explanation: "November 14th roju Children's Day celebrate chestam.",
  },
  {
    question: "October 2nd roju evari birthday ni gurthu chesukuntam?",
    options: [
      "Jawaharlal Nehru",
      "Mahatma Gandhi",
      "Dr. B. R. Ambedkar",
      "Subhas Chandra Bose",
    ],
    answer: "Mahatma Gandhi",
    explanation: "October 2nd roju Mahatma Gandhi birthday ni Gandhi Jayanthi ga celebrate chestam.",
  },
  {
    question: "Muslim friends celebrate chesukune important festival edi?",
    options: ["Diwali", "Christmas", "Eid", "Holi"],
    answer: "Eid",
    explanation: "Eid Muslim community ki mukhyamaina festival.",
  },
  {
    question: "Guru Nanak Dev Ji ni gurthu chesukune festival edi?",
    options: [
      "Christmas",
      "Guru Nanak Jayanthi",
      "Holi",
      "Diwali",
    ],
    answer: "Guru Nanak Jayanthi",
    explanation: "Guru Nanak Dev Ji birth anniversary ni Guru Nanak Jayanthi ga celebrate chestaru.",
  },
  {
    question: "Manam puttina roju ni emani pilustam?",
    options: ["Wedding Day", "Birthday", "Annual Day", "Sports Day"],
    answer: "Birthday",
    explanation: "Manam puttina roju ni Birthday ani pilustam.",
  },
  {
    question: "Pelli jariginappudu celebrate chesukune occasion edi?",
    options: [
      "Birthday",
      "Naming Ceremony",
      "Wedding",
      "Sports Day",
    ],
    answer: "Wedding",
    explanation: "Marriage jariginappudu family and friends kalisi Wedding celebrate chestaru.",
  },
  {
    question: "Baby ki peru pette function ni emani pilustaru?",
    options: [
      "Annual Day",
      "Naming Ceremony",
      "Birthday",
      "Wedding",
    ],
    answer: "Naming Ceremony",
    explanation: "Baby ki peru pette function ni Naming Ceremony ani pilustaru.",
  },
  {
    question: "School lo students performances unde special event edi?",
    options: [
      "Annual Day",
      "Eid",
      "Republic Day",
      "Birthday",
    ],
    answer: "Annual Day",
    explanation: "School students dances, songs and other performances Annual Day lo chestaru.",
  },
  {
    question: "School lo games and competitions unde event edi?",
    options: [
      "Teachers' Day",
      "Sports Day",
      "Christmas",
      "Naming Ceremony",
    ],
    answer: "Sports Day",
    explanation: "Students games and sports competitions lo participate chese event Sports Day.",
  },
  {
    question: "India ki Independence e year lo vachindi?",
    options: ["1945", "1947", "1950", "1952"],
    answer: "1947",
    explanation: "India 1947 lo British rule nundi independence pondindi.",
  },
  {
    question: "Christmas appudu decorate chese tree edi?",
    options: [
      "Mango Tree",
      "Neem Tree",
      "Christmas Tree",
      "Banana Tree",
    ],
    answer: "Christmas Tree",
    explanation: "Christmas appudu Christmas Tree ni lights and decorations tho decorate chestaru.",
  },
  {
    question: "Teachers Day roju manam evariki respect and thanks cheptam?",
    options: ["Doctors", "Teachers", "Farmers", "Players"],
    answer: "Teachers",
    explanation: "Teachers manaki knowledge and guidance istaru. Anduke vallaki thanks cheptam.",
  },

  // Identify the occasion from the date.

  {
    question: "______ Day is celebrated on 26th January?",
    options: [
      "Independence Day",
      "Republic Day",
      "Teachers' Day",
      "Children's Day",
    ],
    answer: "Republic Day",
    explanation: "Republic Day is celebrated on 26th January.",
  },
  {
    question: "______ Day is celebrated on 15th August?",
    options: [
      "Republic Day",
      "Independence Day",
      "Gandhi Jayanthi",
      "Children's Day",
    ],
    answer: "Independence Day",
    explanation: "Independence Day is celebrated on 15th August.",
  },
  {
    question: "______ Day is celebrated on 5th September?",
    options: [
      "Children's Day",
      "Republic Day",
      "Teachers' Day",
      "Independence Day",
    ],
    answer: "Teachers' Day",
    explanation: "Teachers' Day is celebrated on 5th September.",
  },
  {
    question: "______ is celebrated on 2nd October?",
    options: [
      "Republic Day",
      "Gandhi Jayanthi",
      "Children's Day",
      "Teachers' Day",
    ],
    answer: "Gandhi Jayanthi",
    explanation: "Gandhi Jayanthi is celebrated on 2nd October.",
  },
  {
    question: "______ Day is celebrated on 14th November?",
    options: [
      "Teachers' Day",
      "Children's Day",
      "Republic Day",
      "Independence Day",
    ],
    answer: "Children's Day",
    explanation: "Children's Day is celebrated on 14th November.",
  },
  {
    question: "______ is celebrated on 25th December?",
    options: ["Holi", "Eid", "Christmas", "Diwali"],
    answer: "Christmas",
    explanation: "Christmas is celebrated on 25th December.",
  },

  // Identify the date from the occasion.

  {
    question: "Republic Day is celebrated on which date?",
    options: [
      "15th August",
      "26th January",
      "5th September",
      "2nd October",
    ],
    answer: "26th January",
    explanation: "Republic Day is celebrated on 26th January.",
  },
  {
    question: "Independence Day is celebrated on which date?",
    options: [
      "26th January",
      "14th November",
      "15th August",
      "25th December",
    ],
    answer: "15th August",
    explanation: "Independence Day is celebrated on 15th August.",
  },
  {
    question: "Teachers' Day is celebrated on which date?",
    options: [
      "5th September",
      "2nd October",
      "15th August",
      "14th November",
    ],
    answer: "5th September",
    explanation: "Teachers' Day is celebrated on 5th September.",
  },
  {
    question: "Gandhi Jayanthi is celebrated on which date?",
    options: [
      "26th January",
      "2nd October",
      "5th September",
      "25th December",
    ],
    answer: "2nd October",
    explanation: "Gandhi Jayanthi is celebrated on 2nd October.",
  },
  {
    question: "Children's Day is celebrated on which date?",
    options: [
      "15th August",
      "5th September",
      "14th November",
      "25th December",
    ],
    answer: "14th November",
    explanation: "Children's Day is celebrated on 14th November.",
  },
  {
    question: "Christmas is celebrated on which date?",
    options: [
      "2nd October",
      "25th December",
      "26th January",
      "15th August",
    ],
    answer: "25th December",
    explanation: "Christmas is celebrated on 25th December.",
  },
  {
    question: "Gandhi Jayanthi is the birthday of whom?",
    options: [
      "Jawaharlal Nehru",
      "Mahatma Gandhi",
      "Dr. B. R. Ambedkar",
      "Subhas Chandra Bose",
    ],
    answer: "Mahatma Gandhi",
    explanation: "Gandhi Jayanthi marks the birthday of Mahatma Gandhi.",
  },
  {
    question: "Mahatma Gandhi's birthday is celebrated on which date?",
    options: [
      "15th August",
      "26th January",
      "2nd October",
      "14th November",
    ],
    answer: "2nd October",
    explanation: "Mahatma Gandhi's birthday is celebrated on 2nd October as Gandhi Jayanthi.",
  },
];

export const festivalQuestions = questions;

// =========================================
// LEVEL 2 - MATCH THE DATE
// =========================================

const dateMatchingItems = [
  {
    id: "republic",
    date: "January 26",
    festival: "Republic Day",
  },
  {
    id: "independence",
    date: "August 15",
    festival: "Independence Day",
  },
  {
    id: "teachers",
    date: "September 5",
    festival: "Teachers' Day",
  },
  {
    id: "gandhi",
    date: "October 2",
    festival: "Gandhi Jayanthi",
  },
  {
    id: "children",
    date: "November 14",
    festival: "Children's Day",
  },
  {
    id: "christmas",
    date: "December 25",
    festival: "Christmas",
  },
];

// =========================================
// LEVEL 3 - PICTURE IDENTIFICATION QUESTIONS
// Kept in sync with FestivalPictureQuiz's prepared question set.
// =========================================

const pictureQuestions = [
  { id: "birthday", name: "Birthday", image: "/images/festivals/family/birthdays", options: ["Birthday", "Wedding", "Naming Ceremony", "Annual Day"] },
  { id: "wedding", name: "Wedding", image: "/images/festivals/family/weddings", options: ["Sports Day", "Wedding", "Birthday", "Christmas"] },
  { id: "naming", name: "Naming Ceremony", image: "/images/festivals/family/naming-ceremony", options: ["Eid", "Annual Day", "Naming Ceremony", "Holi"] },
  { id: "annual", name: "Annual Day", image: "/images/festivals/school/annual-day", options: ["Annual Day", "Republic Day", "Teachers' Day", "Birthday"] },
  { id: "teachers", name: "Teachers' Day", image: "/images/festivals/school/teachers-day", options: ["Children's Day", "Teachers' Day", "Sports Day", "Independence Day"] },
  { id: "sports", name: "Sports Day", image: "/images/festivals/school/sports-day", options: ["Christmas", "Sports Day", "Annual Day", "Eid"] },
  { id: "children", name: "Children's Day", image: "/images/festivals/school/childrens-day", options: ["Republic Day", "Birthday", "Children's Day", "Teachers' Day"] },
  { id: "independence", name: "Independence Day", image: "/images/festivals/national/independence-day", options: ["Gandhi Jayanthi", "Independence Day", "Republic Day", "Holi"] },
  { id: "republic", name: "Republic Day", image: "/images/festivals/national/republic-day", options: ["Republic Day", "Christmas", "Independence Day", "Children's Day"] },
  { id: "gandhi", name: "Gandhi Jayanthi", image: "/images/festivals/national/gandhi-jayanthi", options: ["Teachers' Day", "Eid", "Gandhi Jayanthi", "Republic Day"] },
  { id: "diwali", name: "Diwali", image: "/images/festivals/religious/diwali", options: ["Holi", "Diwali", "Christmas", "Eid"] },
  { id: "holi", name: "Holi", image: "/images/festivals/religious/holi", options: ["Christmas", "Eid", "Holi", "Diwali"] },
  { id: "eid", name: "Eid", image: "/images/festivals/religious/eid", options: ["Eid", "Guru Nanak Jayanthi", "Diwali", "Holi"] },
  { id: "christmas", name: "Christmas", image: "/images/festivals/religious/christmas", options: ["Birthday", "Christmas", "Eid", "Diwali"] },
  { id: "guru-nanak", name: "Guru Nanak Jayanthi", image: "/images/festivals/religious/guru-nanak-jayanthi", options: ["Gandhi Jayanthi", "Holi", "Guru Nanak Jayanthi", "Christmas"] },
];

const normalizeWordForPrint = (value = "") =>
  String(value).toUpperCase().replace(/[^A-Z0-9]/g, "");

const makePrintableWordGrid = (answer) => {
  const word = normalizeWordForPrint(answer);
  const size = Math.max(10, word.length + 2);
  const directions = [
    [0, 1], [1, 0], [1, 1], [-1, 1],
    [0, -1], [-1, 0], [-1, -1], [1, -1],
  ];
  const grid = Array.from({ length: size }, () => Array(size).fill(""));
  let placed = false;

  const canPlace = (row, col, dr, dc) => {
    for (let i = 0; i < word.length; i += 1) {
      const r = row + dr * i;
      const c = col + dc * i;
      if (r < 0 || c < 0 || r >= size || c >= size) return false;
      if (grid[r][c] && grid[r][c] !== word[i]) return false;
    }
    return true;
  };

  for (let attempt = 0; attempt < 500 && !placed; attempt += 1) {
    const [dr, dc] = directions[Math.floor(Math.random() * directions.length)];
    const row = Math.floor(Math.random() * size);
    const col = Math.floor(Math.random() * size);
    if (canPlace(row, col, dr, dc)) {
      for (let i = 0; i < word.length; i += 1) {
        grid[row + dr * i][col + dc * i] = word[i];
      }
      placed = true;
    }
  }

  // Guaranteed fallback, matching the interactive quiz's fallback behavior.
  if (!placed) {
    const row = Math.floor(size / 2);
    for (let i = 0; i < word.length; i += 1) grid[row][i] = word[i];
  }

  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return grid.map((line) =>
    line.map((letter) => letter || letters[Math.floor(Math.random() * letters.length)])
  );
};

// =========================================
// MAIN COMPONENT
// =========================================

function FestivalsQuiz({ onBack }) {
  const [selectedLevel, setSelectedLevel] = useState(null);


  // LEVEL 1 STATES
  const [started, setStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [shuffledQuestions, setShuffledQuestions] = useState(() =>
    shuffleArray(questions)
  );

  // LEVEL 2 STATES
  const [selectedDate, setSelectedDate] = useState(null);
  const [matchedDates, setMatchedDates] = useState([]);
  const [shuffledFestivals, setShuffledFestivals] = useState([]);
  const [draggedFestivalId, setDraggedFestivalId] = useState(null);
  const [matchFeedback, setMatchFeedback] = useState("");
  const [matchScore, setMatchScore] = useState(0);
  const [showMatchResult, setShowMatchResult] = useState(false);
  const [isMatchAdvancing, setIsMatchAdvancing] = useState(false);

  const advanceTimer = useRef(null);

  const question = shuffledQuestions[currentQuestion];

  // =========================================
  // SOUND FUNCTION
  // =========================================

  const playSound = (soundPath) => {
    const audio = new Audio(soundPath);

    audio.play().catch((error) => {
      console.warn("Unable to play quiz sound:", error);
    });
  };

  // =========================================
  // LEVEL SELECTION
  // =========================================

  const startLevel1 = () => {
    setSelectedLevel(1);

    // Shuffle every time Level 1 is opened.
    setShuffledQuestions(shuffleArray(questions));

    setStarted(false);
    setCurrentQuestion(0);
    setScore(0);
    setFeedback("");
    setIsAdvancing(false);
    setShowResult(false);
  };

  const startLevel2 = () => {
    setSelectedLevel(2);
    setSelectedDate(null);
    setMatchedDates([]);
    setMatchScore(0);
    setMatchFeedback("");
    setShuffledFestivals(shuffleArray(dateMatchingItems));
    setDraggedFestivalId(null);
    setShowMatchResult(false);
    setIsMatchAdvancing(false);
  };

  const backToLevels = () => {
    if (advanceTimer.current) {
      clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }

    setSelectedLevel(null);
    setStarted(false);
    setShowResult(false);
    setShowMatchResult(false);
    setIsAdvancing(false);
    setIsMatchAdvancing(false);
  };

  // =========================================
  // LEVEL 1 FUNCTIONS
  // =========================================

  const moveToNextQuestion = () => {
    if (currentQuestion === shuffledQuestions.length - 1) {
      setShowResult(true);
      setIsAdvancing(false);
      return;
    }

    setCurrentQuestion((previous) => previous + 1);
    setFeedback("");
    setIsAdvancing(false);
  };

  const handleAnswer = (selectedOption) => {
    if (isAdvancing || showResult) return;

    if (selectedOption === question.answer) {
      playSound(VERY_GOOD_SOUND);

      setScore((previous) => previous + 1);
      setFeedback("Very good! Correct answer!");
      setIsAdvancing(true);

      advanceTimer.current = setTimeout(() => {
        moveToNextQuestion();
      }, 1200);
    } else {
      playSound(TRY_AGAIN_SOUND);
      setFeedback("Try again! Vere option select cheyyi.");
    }
  };

  const handlePlayAgain = () => {
    if (advanceTimer.current) {
      clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }

    // Shuffle again for every new attempt.
    setShuffledQuestions(shuffleArray(questions));

    setCurrentQuestion(0);
    setScore(0);
    setFeedback("");
    setIsAdvancing(false);
    setShowResult(false);
    setStarted(true);
  };

  // =========================================
  // LEVEL 2 - DATE MATCHING FUNCTIONS
  // =========================================

  const updateFestivalArrangement = (festivalId, targetDateId) => {
    if (isMatchAdvancing || showMatchResult) return;

    const sourceIndex = shuffledFestivals.findIndex(
      (festival) => festival.id === festivalId
    );

    const targetIndex = dateMatchingItems.findIndex(
      (date) => date.id === targetDateId
    );

    if (sourceIndex < 0 || targetIndex < 0) return;

    const updatedOrder = [...shuffledFestivals];
    const [chosenFestival] = updatedOrder.splice(sourceIndex, 1);

    updatedOrder.splice(targetIndex, 0, chosenFestival);

    setShuffledFestivals(updatedOrder);

    const correctIds = dateMatchingItems
      .filter((date, index) => updatedOrder[index]?.id === date.id)
      .map((date) => date.id);

    const newlyCorrect = correctIds.length > matchedDates.length;

    setMatchedDates(correctIds);
    setMatchScore(correctIds.length);
    setSelectedDate(null);

    if (updatedOrder[targetIndex]?.id === targetDateId) {
      playSound(VERY_GOOD_SOUND);
      setMatchFeedback("Very good! Correct arrangement!");
    } else {
      playSound(TRY_AGAIN_SOUND);
      setMatchFeedback(
        "Keep trying! Arrange the festival beside its correct date."
      );
    }

    if (correctIds.length === dateMatchingItems.length) {
      setIsMatchAdvancing(true);

      advanceTimer.current = setTimeout(() => {
        setShowMatchResult(true);
        setIsMatchAdvancing(false);
      }, 1200);
    } else if (!newlyCorrect && correctIds.length < matchedDates.length) {
      setMatchFeedback(
        "Keep trying! Arrange the festival beside its correct date."
      );
    }
  };

  const handleDateClick = (item) => {
    if (isMatchAdvancing || showMatchResult) return;

    setSelectedDate((previous) =>
      previous?.id === item.id ? null : item
    );

    setMatchFeedback("");
  };

  const handleFestivalClick = (item) => {
    if (isMatchAdvancing || showMatchResult) return;

    if (!selectedDate) {
      setMatchFeedback(
        "First select a date, then select a festival name."
      );
      return;
    }

    updateFestivalArrangement(item.id, selectedDate.id);
  };

  const handleFestivalDragStart = (event, item) => {
    if (isMatchAdvancing || showMatchResult) {
      event.preventDefault();
      return;
    }

    setDraggedFestivalId(item.id);
    event.dataTransfer.setData("text/plain", item.id);
    event.dataTransfer.effectAllowed = "move";
  };

  const handleDateDragOver = (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  const handleDateDrop = (event, dateItem) => {
    event.preventDefault();

    const festivalId =
      event.dataTransfer.getData("text/plain") || draggedFestivalId;

    if (!festivalId) return;

    updateFestivalArrangement(festivalId, dateItem.id);
    setDraggedFestivalId(null);
  };

  const handleMatchingPlayAgain = () => {
    if (advanceTimer.current) {
      clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }

    setSelectedDate(null);
    setMatchedDates([]);
    setMatchScore(0);
    setMatchFeedback("");
    setShuffledFestivals(shuffleArray(dateMatchingItems));
    setDraggedFestivalId(null);
    setShowMatchResult(false);
    setIsMatchAdvancing(false);
  };

  // =========================================
  // LEVEL SELECTION SCREEN
  // =========================================

  if (!selectedLevel) {
    return (
      <div className="festivals-quiz-container">
        <div className="quiz-level-selection">
          <button
            className="quiz-back-button"
            onClick={onBack}
            type="button"
          >
            ← BACK
          </button>

          <h1>Festivals Quiz</h1>

          <p className="quiz-level-subtitle">
            Choose your level and start learning!
          </p>

          <FestivalsPracticeQuestions
            questionSources={{
              1: questions,
              2: dateMatchingItems,
              3: pictureQuestions,
              4: questions,
            }}
            makePrintableWordGrid={makePrintableWordGrid}
          />

          <div className="quiz-level-cards">
            <button
              className="quiz-level-card level-one-card"
              onClick={startLevel1}
              type="button"
            >
              <span className="quiz-level-number">LEVEL 1</span>
              <span className="quiz-level-icon">📝</span>
              <span className="quiz-level-name">
                Multiple Choice
              </span>
              <span className="quiz-level-description">
                Read the question and select the correct answer.
              </span>
              <span className="quiz-level-start">
                Start Level 1 →
              </span>
            </button>

            <button
              className="quiz-level-card level-two-card"
              onClick={startLevel2}
              type="button"
            >
              <span className="quiz-level-number">LEVEL 2</span>
              <span className="quiz-level-icon">📅</span>
              <span className="quiz-level-name">
                Match the Following
              </span>
              <span className="quiz-level-description">
                Match each date with its correct festival or special day.
              </span>
              <span className="quiz-level-start">
                Start Level 2 →
              </span>
            </button>

            {/* LEVEL 3 CARD */}
            <button
              className="quiz-level-card level-three-card"
              // onClick={() => setSelectedLevel(3)}
              type="button"
            >
              <span className="quiz-level-number">LEVEL 3</span>
              <span className="quiz-level-icon">🖼️</span>
              <span className="quiz-level-name">
                Identify the Festival
              </span>
              <span className="quiz-level-description">
                Look at the picture and identify the correct festival.
              </span>
              <span className="quiz-level-start">
                Start Level 3 →
              </span>
            </button>

            {/* LEVEL 4 CARD */}
            <button
              className="quiz-level-card level-four-card"
              onClick={() => setSelectedLevel(4)}
              type="button"
            >
              <span className="quiz-level-number">LEVEL 4</span>
              <span className="quiz-level-icon">🔎</span>
              <span className="quiz-level-name">Word Search</span>
              <span className="quiz-level-description">
                Find the hidden festival words by dragging across the letters.
              </span>
              <span className="quiz-level-start">Start Level 4 →</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================
  // LEVEL 1 INTRO SCREEN
  // =========================================

  if (selectedLevel === 1 && !started) {
    return (
      <div className="festivals-quiz-container">
        <div className="quiz-intro-card">
          <button
            className="quiz-back-button"
            onClick={backToLevels}
            type="button"
          >
            ← BACK TO LEVELS
          </button>

          <h1>Festivals Quiz</h1>
          <h2>Level 1 - Multiple Choice</h2>

          <p>
            Festivals gurinchi questions answer cheyyandi.
            Correct answer select chese varaku try cheyyandi!
          </p>

          <p>Total Questions: {questions.length}</p>

          <button
            className="quiz-start-button"
            onClick={() => setStarted(true)}
            type="button"
          >
            Start Level 1
          </button>
        </div>
      </div>
    );
  }

  // =========================================
  // LEVEL 1 RESULT SCREEN
  // =========================================

  if (selectedLevel === 1 && showResult) {
    const percentage = Math.round(
      (score / shuffledQuestions.length) * 100
    );

    return (
      <div className="festivals-quiz-container">
        <div className="quiz-result-card">
          <h1>Level 1 Completed!</h1>
          <h2>Your Score</h2>

          <div className="quiz-final-score">
            {score} / {shuffledQuestions.length}
          </div>

          <p>You got {percentage}% correct answers.</p>

          <h3>
            {percentage === 100
              ? "Excellent! Chala baaga chesavu!"
              : percentage >= 70
              ? "Very good! Keep learning!"
              : percentage >= 40
              ? "Good try! Inka practice cheyyi!"
              : "Keep practicing! You can do it!"}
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
            onClick={backToLevels}
            type="button"
          >
            ← Choose Level
          </button>
        </div>
      </div>
    );
  }

  // =========================================
  // LEVEL 1 QUESTION SCREEN
  // =========================================

  if (selectedLevel === 1 && started) {
    return (
      <div className="festivals-quiz-container">
        <div className="quiz-card">
          <div className="quiz-top-bar">
            <button
              className="quiz-back-button"
              onClick={backToLevels}
              type="button"
            >
              ← BACK
            </button>

            <h2>Festivals Quiz - Level 1</h2>
          </div>

          <div className="quiz-progress-section">
            <div className="quiz-progress-info">
              <span>
                Question {currentQuestion + 1} of {shuffledQuestions.length}
              </span>
              <span>Score: {score}</span>
            </div>

            <div className="quiz-progress-bar">
              <div
                className="quiz-progress-fill"
                style={{
                  width: `${
                    ((currentQuestion + 1) / shuffledQuestions.length) * 100
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="quiz-question-section">
            <h2>{question.question}</h2>
            <p className="quiz-instruction">
              Correct answer select cheyyandi!
            </p>
          </div>

          <div className="quiz-options-grid">
            {question.options.map((option, index) => (
              <button
                key={`${currentQuestion}-${option}`}
                className="quiz-option-button"
                onClick={() => handleAnswer(option)}
                type="button"
                disabled={isAdvancing}
              >
                <span className="quiz-option-letter">
                  {String.fromCharCode(65 + index)}.
                </span>
                <span>{option}</span>
              </button>
            ))}
          </div>

          {feedback && (
            <div
              className={`quiz-feedback ${
                isAdvancing ? "correct-feedback" : "wrong-feedback"
              }`}
              role="status"
              aria-live="polite"
            >
              {feedback}
            </div>
          )}

          {isAdvancing && (
            <div className="quiz-explanation">
              {question.explanation}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================
  // LEVEL 2 RESULT SCREEN
  // =========================================

  if (selectedLevel === 2 && showMatchResult) {
    const percentage = Math.round(
      (matchScore / dateMatchingItems.length) * 100
    );

    return (
      <div className="festivals-quiz-container">
        <div className="quiz-result-card">
          <h1>Level 2 - Date Matching Completed!</h1>
          <h2>Your Score</h2>

          <div className="quiz-final-score">
            {matchScore} / {dateMatchingItems.length}
          </div>

          <p>
            You matched {matchScore} out of 6 dates correctly.
          </p>

          <h3>
            {percentage === 100
              ? "Excellent! All dates matched correctly!"
              : "Very good! Keep practicing!"}
          </h3>

          <p>
            Picture matching will be added in the next part.
          </p>

          <button
            className="quiz-start-button"
            onClick={handleMatchingPlayAgain}
            type="button"
          >
            Play Again
          </button>

          <button
            className="quiz-back-button"
            onClick={backToLevels}
            type="button"
          >
            ← Choose Level
          </button>
        </div>
      </div>
    );
  }

  // =========================================
  // LEVEL 2 - DATE MATCHING
  // =========================================

  if (selectedLevel === 2) {
    const progress = Math.round(
      (matchedDates.length / dateMatchingItems.length) * 100
    );

    return (
      <div className="festivals-quiz-container">
        <div className="quiz-card matching-quiz-card">
          <style>{`
            .date-arrange-board {
              display: grid;
              grid-template-columns: minmax(145px, 0.9fr) minmax(190px, 1.2fr);
              gap: 14px;
              margin-top: 18px;
            }

            .date-arrange-column {
              display: flex;
              flex-direction: column;
              gap: 10px;
              min-width: 0;
            }

            .date-arrange-heading {
              min-height: 38px;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: 800;
              color: #49356f;
            }

            .date-arrange-date,
            .date-arrange-festival {
              min-height: 58px;
              width: 100%;
              box-sizing: border-box;
              border: 2px solid #d8d3ee;
              border-radius: 12px;
              padding: 10px 12px;
              display: flex;
              align-items: center;
              gap: 9px;
              background: #fff;
              color: #30264b;
              font: inherit;
              text-align: left;
            }

            .date-arrange-date {
              cursor: pointer;
              font-weight: 700;
            }

            .date-arrange-date.is-selected {
              border-color: #7654c8;
              background: #f1ecff;
              box-shadow: 0 0 0 2px rgba(118,84,200,.12);
            }

            .date-arrange-festival {
              justify-content: space-between;
              background: #f5f1ff;
              border-color: #c9bce9;
              cursor: grab;
              font-weight: 650;
            }

            .date-arrange-festival:active {
              cursor: grabbing;
            }

            .date-arrange-festival.is-correct,
            .date-arrange-date.is-correct {
              border-color: #35a66a;
              background: #eaf8ef;
              color: #17643a;
            }

            .date-arrange-festival.is-dragging {
              opacity: .45;
            }

            .date-arrange-festival .drag-handle {
              color: #806bb0;
              font-size: 20px;
              line-height: 1;
            }

            .date-arrange-help {
              margin: 10px 0;
              color: #625b70;
            }

            @media (max-width: 560px) {
              .date-arrange-board {
                grid-template-columns: minmax(110px, .85fr) minmax(155px, 1.15fr);
                gap: 8px;
              }

              .date-arrange-date,
              .date-arrange-festival {
                min-height: 54px;
                padding: 8px;
                font-size: 13px;
              }
            }
          `}</style>

          <div className="quiz-top-bar">
            <button
              className="quiz-back-button"
              onClick={backToLevels}
              type="button"
            >
              ← BACK
            </button>

            <h2>Festivals Quiz - Level 2</h2>
          </div>

          <div className="matching-round-heading">
            <h2>Arrange the Festivals by Date</h2>
            <p>
              Dates are on the left. Arrange the festival names on the
              right in the correct order.
            </p>
          </div>

          <div className="quiz-progress-section">
            <div className="quiz-progress-info">
              <span>
                Correctly arranged: {matchedDates.length} / {dateMatchingItems.length}
              </span>
              <span>Score: {matchScore}</span>
            </div>

            <div className="quiz-progress-bar">
              <div
                className="quiz-progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <p className="date-arrange-help">
            <strong>How to play:</strong> Drag a festival name up or down
            on the right to place it beside the correct date. You can also
            select a date on the left and click a festival on the right.
          </p>

          <div className="date-arrange-board">
            <div className="date-arrange-column">
              <div className="date-arrange-heading">Dates</div>

              {dateMatchingItems.map((item, index) => {
                const isSelected = selectedDate?.id === item.id;
                const isCorrect = matchedDates.includes(item.id);

                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`date-arrange-date ${
                      isSelected ? "is-selected" : ""
                    } ${isCorrect ? "is-correct" : ""}`}
                    onClick={() => handleDateClick(item)}
                    disabled={isMatchAdvancing || showMatchResult}
                    aria-pressed={isSelected}
                  >
                    <span>{index + 1}.</span>
                    <span>{item.date}</span>
                    {isCorrect && <span aria-label="correct">✓</span>}
                  </button>
                );
              })}
            </div>

            <div className="date-arrange-column">
              <div className="date-arrange-heading">
                Festival Names — Drag to Arrange
              </div>

              {shuffledFestivals.map((item, index) => {
                const isCorrect =
                  dateMatchingItems[index]?.id === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`date-arrange-festival ${
                      isCorrect ? "is-correct" : ""
                    } ${
                      draggedFestivalId === item.id ? "is-dragging" : ""
                    }`}
                    draggable={!isMatchAdvancing && !showMatchResult}
                    onDragStart={(event) =>
                      handleFestivalDragStart(event, item)
                    }
                    onDragOver={handleDateDragOver}
                    onDrop={(event) =>
                      handleDateDrop(event, dateMatchingItems[index])
                    }
                    onClick={() => handleFestivalClick(item)}
                    disabled={isMatchAdvancing || showMatchResult}
                    aria-label={`Move ${item.festival} to its matching date`}
                  >
                    <span>
                      {String.fromCharCode(65 + index)}. {item.festival}
                    </span>

                    <span className="drag-handle" aria-hidden="true">
                      ⠿
                    </span>

                    {isCorrect && (
                      <span aria-label="correct">✓</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {matchFeedback && (
            <div
              className={`quiz-feedback ${
                matchFeedback.startsWith("Very good")
                  ? "correct-feedback"
                  : "wrong-feedback"
              }`}
              role="status"
              aria-live="polite"
            >
              {matchFeedback}
            </div>
          )}

          {isMatchAdvancing && (
            <div className="quiz-explanation">
              Excellent! All festivals are in the correct date order!
            </div>
          )}

          <div className="matching-total-score">
            Total Correct Positions: {matchScore} / 6
          </div>
        </div>
      </div>
    );
  }

  // =========================================
  // LEVEL 3 - SEPARATE COMPONENT
  // =========================================

  if (selectedLevel === 3) {
    return <FestivalPictureQuiz onBack={backToLevels} />;
  }

  // =========================================
  // LEVEL 4 - WORD SEARCH
  // =========================================

  if (selectedLevel === 4) {
    return (
      <FestivalWordSearch
        questions={questions}
        onBack={backToLevels}
      />
    );
  }

  return null;
}

export default FestivalsQuiz;
