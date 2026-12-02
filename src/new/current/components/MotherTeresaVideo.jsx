
import React, { useState, useEffect } from "react";
import "./MotherTeresaVideo.css";

function MotherTeresaVideo({ onBack }) {
  const words = [
    "Video",
    "kind",
    "sari",
    "borders",
    "lanes",
    "dustbin",
    "creatures",
    "shivered",
    "gentle",
    "helpless",
    "hope",
  ];

  // Mother Teresa video files
  const videoFiles = {
    Video: "/videos/mother-teresa/video.mp4",
    kind: "/videos/mother-teresa/kind.mp4",
    sari: "/videos/mother-teresa/sari.mp4",
    borders: "/videos/mother-teresa/borders.mp4",
    lanes: "/videos/mother-teresa/lanes.mp4",
    dustbin: "/videos/mother-teresa/dustbin.mp4",
    creatures: "/videos/mother-teresa/creatures.mp4",
    shivered: "/videos/mother-teresa/shivered.mp4",
    gentle: "/videos/mother-teresa/gentle.mp4",
    helpless: "/videos/mother-teresa/helpless.mp4",
    hope: "/videos/mother-teresa/hope.mp4",
  };

  const [selectedWord, setSelectedWord] = useState("Video");

  const [isVideoLoading, setIsVideoLoading] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const selectedVideo = videoFiles[selectedWord];

  // Reset video states whenever another word is selected
  useEffect(() => {
    setIsVideoLoading(Boolean(selectedVideo));
    setVideoReady(false);
    setVideoError(false);
  }, [selectedWord, selectedVideo]);

  const handleVideoReady = () => {
    setIsVideoLoading(false);
    setVideoReady(true);
    setVideoError(false);
  };

  const handleVideoError = () => {
    setIsVideoLoading(false);
    setVideoReady(false);
    setVideoError(true);
  };

  return (
    <div className="mother-teresa-story-layout">

      {/* TOP HEADER */}
      <div className="mother-teresa-story-header">
        <button
          className="mother-teresa-story-back"
          onClick={onBack}
          type="button"
        >
          ← BACK
        </button>

        <h1>Mother Teresa</h1>
      </div>

      {/* MAIN CONTENT */}
      <div className="mother-teresa-story-main">

        {/* LEFT SIDEBAR */}
        <div className="mother-teresa-story-sidebar">
          <h2>Story Words</h2>

          <div className="mother-teresa-word-list">
            {words.map((word, index) => (
              <button
                key={word}
                className={`mother-teresa-word-button ${
                  selectedWord === word ? "active" : ""
                }`}
                onClick={() => setSelectedWord(word)}
                type="button"
              >
                <span className="mother-teresa-word-number">
                  {index + 1}.
                </span>

                <span>{word}</span>
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT VIDEO AREA */}
        <div className="mother-teresa-video-area">
          <h2>{selectedWord}</h2>

          <div className="mother-teresa-video-placeholder">

            {/* VIDEO AVAILABLE */}
            {selectedVideo ? (
              <>
                {/* LOADING SPINNER */}
                {isVideoLoading && !videoError && (
                  <div className="mother-teresa-loading-overlay">
                    <div className="mother-teresa-loading-spinner"></div>
                  </div>
                )}

                {/* VIDEO PLAYER */}
                {!videoError && (
                  <video
                    className="mother-teresa-video-player"
                    controls
                    muted
                    preload="auto"
                    autoPlay={false}
                    key={selectedVideo}
                    onLoadedData={handleVideoReady}
                    onCanPlay={handleVideoReady}
                    onError={handleVideoError}
                  >
                    <source
                      src={selectedVideo}
                      type="video/mp4"
                    />

                    Your browser does not support video playback.
                  </video>
                )}

                {/* ERROR MESSAGE */}
                {videoError && (
                  <p className="mother-teresa-error-text">
                    Unable to load video. Please check the video file.
                  </p>
                )}
              </>
            ) : (
              <>
                <div className="mother-teresa-video-icon">▶</div>
                <p>Video will be added here</p>
              </>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}

export default MotherTeresaVideo;
