
import React from "react";
import "./MotherTeresaLessonMenu.css";

function MotherTeresaLessonMenu({ onVideo, onQuiz, onBack }) {
  return (
    <div className="mother-teresa-menu">
      <button
        className="top-back-button"
        onClick={onBack}
        type="button"
      >
        ← BACK
      </button>

      <h1>Mother Teresa</h1>
      <p className="mother-teresa-subtitle">
        Choose an activity
      </p>

      <div className="mother-teresa-options">
        <button
          className="mother-teresa-option video-option"
          onClick={onVideo}
          type="button"
        >
          <div className="mother-teresa-icon">🎬</div>
          <span>Videos</span>
        </button>

        <button
          className="mother-teresa-option quiz-option"
          onClick={onQuiz}
          type="button"
        >
          <div className="mother-teresa-icon">📝</div>
          <span>Quiz</span>
        </button>
      </div>
    </div>
  );
}

export default MotherTeresaLessonMenu;
