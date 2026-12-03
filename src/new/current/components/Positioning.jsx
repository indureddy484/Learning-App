
import React, { useState } from "react";
import "./Positioning.css";

const sounds = {
  veryGood: "/sounds/very-good.mp3",
  tryAgain: "/sounds/try-again.mp3",
};

// Automatically load all images from src/assets/positioning.
const imageContext = require.context(
  "../../../assets/positioning",
  false,
  /\.(png|jpe?g|webp)$/i
);

const allImages = imageContext.keys().map((path) => ({
  id: path,
  src: imageContext(path),
}));

const shuffleArray = (array) => {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
};

const getOrdinal = (number) => {
  if (number === 1) return "1st";
  if (number === 2) return "2nd";
  if (number === 3) return "3rd";
  return `${number}th`;
};

// Generate a random question.
const generateQuestion = () => {
  if (allImages.length < 8) return null;

  const count = Math.random() < 0.5 ? 4 : 5;
  const objects = shuffleArray(allImages).slice(0, count);

  const direction = Math.random() < 0.5 ? "left" : "right";
  const position = Math.floor(Math.random() * count) + 1;

  const correctIndex =
    direction === "left"
      ? position - 1
      : count - position;

  const correctImage = objects[correctIndex];

  // Three options from outside the displayed sequence.
  const otherImages = allImages.filter(
    (image) => !objects.some((object) => object.id === image.id)
  );

  const distractors = shuffleArray(otherImages).slice(0, 3);

  const options = shuffleArray([
    correctImage,
    ...distractors,
  ]);

  return {
    objects,
    direction,
    position,
    correctImage,
    options,
  };
};

function Positioning({ onBack }) {
  const [question, setQuestion] = useState(generateQuestion);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [answerStatus, setAnswerStatus] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Play feedback audio and run the callback when it finishes.
  const playSound = (soundPath, callback) => {
    const audio = new Audio(soundPath);

    let completed = false;

    const finish = () => {
      if (completed) return;
      completed = true;
      callback();
    };

    audio.addEventListener("ended", finish, { once: true });
    audio.addEventListener("error", finish, { once: true });

    audio.play().catch(() => {
      finish();
    });
  };

  const handleAnswer = (image) => {
    if (isProcessing || !question) return;

    setIsProcessing(true);
    setSelectedAnswer(image.id);

    if (image.id === question.correctImage.id) {
      setFeedback("Correct! Well done!");
      setAnswerStatus("correct");

      playSound(sounds.veryGood, () => {
        setQuestion(generateQuestion());
        setSelectedAnswer(null);
        setFeedback("");
        setAnswerStatus("");
        setIsProcessing(false);
      });
    } else {
      setFeedback("Try Again!");
      setAnswerStatus("wrong");

      playSound(sounds.tryAgain, () => {
        // Reset the selection so another option can be chosen.
        setSelectedAnswer(null);
        setFeedback("");
        setAnswerStatus("");
        setIsProcessing(false);
      });
    }
  };

  if (allImages.length < 8) {
    return (
      <div className="positioning-page">
        <button
          type="button"
          className="positioning-back-button"
          onClick={onBack}
        >
          ← BACK
        </button>

        <div className="positioning-error">
          Please add at least 8 images to the positioning folder.
        </div>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div className="positioning-page">
      {/* HEADER */}
      <header className="positioning-header">
        <button
          type="button"
          className="positioning-back-button"
          onClick={onBack}
        >
          ← BACK
        </button>

        <div className="positioning-heading">
          <span>MENTAL MATH</span>
          <h1>Positioning Practice</h1>
        </div>
      </header>

      {/* QUESTION CARD */}
      <main className="positioning-card">
        <div className="positioning-card-top">
          <span>Practice Question</span>
        </div>

        {/* QUESTION */}
        <div className="positioning-question">
          <h2>
            Which object is{" "}
            <strong>{getOrdinal(question.position)}</strong>{" "}
            from the{" "}
            <strong>{question.direction}</strong>?
          </h2>
        </div>

        {/* OBJECTS */}
        <div
          className={`positioning-object-row count-${question.objects.length}`}
        >
          {question.objects.map((image, index) => (
            <div
              className="positioning-object"
              key={image.id}
            >
              <img
                src={image.src}
                alt={`Object ${index + 1}`}
              />
            </div>
          ))}
        </div>

        {/* INSTRUCTION */}
        <p className="positioning-instruction">
          Select the correct answer.
        </p>

        {/* FOUR OPTIONS */}
        <div className="positioning-options">
          {question.options.map((image, index) => {
            const isSelected = selectedAnswer === image.id;
            const isCorrectOption =
              image.id === question.correctImage.id;

            let optionClass = "";

            if (isSelected && answerStatus === "correct") {
              optionClass = "option-correct";
            } else if (isSelected && answerStatus === "wrong") {
              optionClass = "option-wrong";
            }

            return (
              <button
                type="button"
                key={image.id}
                className={`positioning-option ${optionClass}`}
                onClick={() => handleAnswer(image)}
                disabled={isProcessing}
                aria-label={`Option ${String.fromCharCode(65 + index)}`}
              >
                <span className="positioning-option-letter">
                  {String.fromCharCode(65 + index)}
                </span>

                <img
                  src={image.src}
                  alt={`Option ${String.fromCharCode(65 + index)}`}
                />

                {answerStatus === "correct" && isCorrectOption && (
                  <span className="positioning-correct-mark">
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* FEEDBACK */}
        {feedback && (
          <div
            className={`positioning-feedback ${answerStatus}`}
            role="status"
          >
            {feedback}
          </div>
        )}

        {/* EXIT */}
        <button
          type="button"
          className="positioning-exit-button"
          onClick={onBack}
          disabled={isProcessing}
        >
          Exit Practice
        </button>
      </main>
    </div>
  );
}

export default Positioning;
