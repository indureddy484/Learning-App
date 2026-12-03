import React, { useMemo, useState } from "react";
import "./MoneyLevel4.css";

// Product images: src/assets/money-items
const moneyItemContext = require.context(
  "../../../assets/money-items",
  false,
  /\.(png|jpe?g|webp|avif|gif|bmp|svg|tif|tiff|ico)$/i
);

// Currency notes and coins
const denominations = [
  { value: 50, type: "note", label: "₹50 Note", image: "/money-notes/50-rupee-note.png" },
  { value: 20, type: "note", label: "₹20 Note", image: "/money-notes/20-rupee-note.png" },
  { value: 10, type: "note", label: "₹10 Note", image: "/money-notes/ten-rupee-note.png" },
  { value: 5, type: "coin", label: "₹5 Coin", image: "/money-coins/five-rupee-coin.png" },
  { value: 2, type: "coin", label: "₹2 Coin", image: "/money-coins/two-rupee-coin.png" },
  { value: 1, type: "coin", label: "₹1 Coin", image: "/money-coins/one-rupee-coin.png" },
];

const sounds = {
  veryGood: "/sounds/very-good.mp3",
  tryAgain: "/sounds/try-again.mp3",
};

// Read price and serial number from filenames such as 80_01.png
const moneyItems = moneyItemContext
  .keys()
  .map((filePath) => {
    const fileName = filePath.split("/").pop();
    const name = fileName.replace(/\.[^.]+$/, "");
    const match = name.match(/^(\d+)_(\d+)$/);

    if (!match) return null;

    return {
      id: name,
      price: Number(match[1]),
      serial: Number(match[2]),
      image: moneyItemContext(filePath),
      name: `Item ₹${match[1]}`,
    };
  })
  .filter(Boolean)
  .sort((a, b) => a.price - b.price || a.serial - b.serial);

function generateAllCombinations(target) {
  const results = [];

  function generate(index, remaining, current) {
    if (remaining === 0) {
      results.push([...current]);
      return;
    }

    if (index >= denominations.length) return;

    const value = denominations[index].value;
    const maxCount = Math.floor(remaining / value);

    for (let count = maxCount; count >= 0; count--) {
      const next = [...current];

      for (let i = 0; i < count; i++) {
        next.push(value);
      }

      generate(index + 1, remaining - count * value, next);
    }
  }

  generate(0, target, []);
  return results;
}

function shuffleArray(items) {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

// Build wallet from up to three randomly selected combinations,
// then add extra currency.
function generateWalletForTarget(target) {
  const allCombinations = generateAllCombinations(target);
  const selectedCombinations = shuffleArray(allCombinations).slice(0, 3);

  const wallet = {
    50: 0,
    20: 0,
    10: 0,
    5: 0,
    2: 0,
    1: 0,
  };

  selectedCombinations.forEach((combination) => {
    combination.forEach((value) => {
      wallet[value] += 1;
    });
  });

  const extraPieces = Math.floor(Math.random() * 3) + 2;
  const extraValues = [50, 20, 10, 5, 2, 1];

  for (let i = 0; i < extraPieces; i++) {
    const value =
      extraValues[Math.floor(Math.random() * extraValues.length)];
    wallet[value] += 1;
  }

  return { wallet, selectedCombinations };
}

function getCombinationKey(values) {
  return [...values].sort((a, b) => b - a).join("-");
}

function formatCombination(values) {
  return values.map((value) => `₹${value}`).join(" + ");
}

function MoneyLevel4({ onBack }) {
  const [selectedItem, setSelectedItem] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [selectedCombinations, setSelectedCombinations] = useState([]);
  const [currentMoney, setCurrentMoney] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [showMissedCombinations, setShowMissedCombinations] = useState(false);
  const [draggedValue, setDraggedValue] = useState(null);
  const [imageErrors, setImageErrors] = useState({});
  const [showAllCombinations, setShowAllCombinations] = useState(false);

  const target = selectedItem?.price || 0;

  const currentTotal = currentMoney.reduce(
    (sum, value) => sum + value,
    0
  );

  const trayCounts = useMemo(() => {
    const counts = {
      50: 0,
      20: 0,
      10: 0,
      5: 0,
      2: 0,
      1: 0,
    };

    currentMoney.forEach((value) => {
      counts[value] += 1;
    });

    return counts;
  }, [currentMoney]);

  const goalCount = selectedCombinations.length;

  const recordedCorrectKeys = useMemo(
    () =>
      new Set(
        attempts
          .filter((attempt) => attempt.isCorrect)
          .map((attempt) => attempt.key)
      ),
    [attempts]
  );

  const foundCount = recordedCorrectKeys.size;
  const remainingCount = Math.max(0, goalCount - foundCount);
  const isActivityComplete = foundCount >= goalCount && goalCount > 0;

  const playSound = (soundPath) => {
    const audio = new Audio(soundPath);

    audio.play().catch((error) => {
      console.log("Audio playback error:", error);
    });

    return audio;
  };

  const chooseAnotherItem = () => {
    setSelectedItem(null);
    setWallet(null);
    setSelectedCombinations([]);
    setCurrentMoney([]);
    setAttempts([]);
    setShowAnalysis(false);
    setShowMissedCombinations(false);
    setDraggedValue(null);
    setShowAllCombinations(false);
  };

  const startShopping = (item) => {
    const {
      wallet: newWallet,
      selectedCombinations: newCombinations,
    } = generateWalletForTarget(item.price);

    setSelectedItem(item);
    setWallet(newWallet);
    setSelectedCombinations(newCombinations);
    setCurrentMoney([]);
    setAttempts([]);
    setShowAnalysis(false);
    setShowMissedCombinations(false);
    setDraggedValue(null);
    setShowAllCombinations(false);
  };

  const addMoney = (value) => {
    if (!wallet) return;

    const availableCount = wallet[value] || 0;
    const alreadyInTray = trayCounts[value] || 0;

    if (alreadyInTray >= availableCount) return;

    setCurrentMoney((previous) => [...previous, value]);
    setShowAnalysis(false);
    setShowMissedCombinations(false);
  };

  const removeMoney = (index) => {
    setCurrentMoney((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const resetCurrentCombination = () => {
    setCurrentMoney([]);
  };

  const saveCombination = () => {
    if (currentMoney.length === 0) return;

    const key = getCombinationKey(currentMoney);
    const isCorrect = currentTotal === target;

    const isDuplicate = attempts.some(
      (attempt) => attempt.isCorrect && attempt.key === key
    );

    if (!isCorrect || isDuplicate) {
      playSound(sounds.tryAgain);
      setCurrentMoney([]);
      setShowAnalysis(false);

      if (isDuplicate) {
        alert("You have already saved this combination. Try another way!");
      }

      return;
    }

    const newAttempt = {
      id: Date.now() + Math.random(),
      values: [...currentMoney],
      total: currentTotal,
      key,
      isCorrect: true,
      isPossible: true,
      isDuplicate: false,
    };

    setAttempts((previous) => [...previous, newAttempt]);

    // Permanently consume the physical notes and coins used.
    setWallet((previous) => {
      const updated = { ...previous };

      currentMoney.forEach((value) => {
        updated[value] = Math.max(0, (updated[value] || 0) - 1);
      });

      return updated;
    });

    const newFoundCount = foundCount + 1;

    setCurrentMoney([]);
    setShowAnalysis(false);
    setShowMissedCombinations(false);

    if (newFoundCount >= goalCount) {
      const audio = playSound(sounds.veryGood);

      const returnToShop = () => {
        chooseAnotherItem();
      };

      audio.addEventListener("ended", returnToShop, { once: true });

      audio.addEventListener(
        "error",
        () => {
          setTimeout(returnToShop, 1500);
        },
        { once: true }
      );
    }
  };

  const submitActivity = () => {
    setCurrentMoney([]);
    setShowAnalysis(true);
    setShowMissedCombinations(false);
  };

  const tryAgain = () => {
    setCurrentMoney([]);
    setShowAnalysis(false);
    setShowMissedCombinations(false);
  };

  const handleDragStart = (event, value) => {
    if ((trayCounts[value] || 0) >= (wallet?.[value] || 0)) {
      event.preventDefault();
      return;
    }

    setDraggedValue(value);
    event.dataTransfer.setData("moneyValue", String(value));
    event.dataTransfer.effectAllowed = "copy";
  };

  const handleDrop = (event) => {
    event.preventDefault();

    const value = Number(
      event.dataTransfer.getData("moneyValue") || draggedValue
    );

    if (denominations.some((item) => item.value === value)) {
      addMoney(value);
    }

    setDraggedValue(null);
  };

  const handleImageError = (id) => {
    setImageErrors((previous) => ({
      ...previous,
      [id]: true,
    }));
  };

  // ==========================================
  // SCREEN 1: HAPPY MART SUPERMARKET
  // ==========================================

  if (!selectedItem) {
    return (
      <div className="money4-container money4-store-page">
        <button
          type="button"
          className="money4-store-back-button"
          onClick={onBack}
        >
          ← Back to Money Levels
        </button>

        <div className="money4-store-header">
          <div className="money4-store-logo">🛒</div>
          <div>
            <h1>Happy Mart Supermarket</h1>
            <p>
              Pick your favourite item and head to the billing counter!
            </p>
          </div>
        </div>

        <div className="money4-store-sign">
          <span>🏪</span>
          <div>
            <h2>Shop Your Favourite Items</h2>
            <p>Choose an item to start shopping</p>
          </div>
        </div>

        {moneyItems.length === 0 ? (
          <div className="money4-empty">
            <h3>No product images found!</h3>
            <p>
              Check your src/assets/money-items folder and filenames.
            </p>
            <p>Use filenames such as 80_01.png or 100_02.jpg.</p>
          </div>
        ) : (
          <div className="money4-shelf">
            <div className="money4-item-grid">
              {moneyItems.map((item) => (
                <button
                  type="button"
                  className="money4-item-card"
                  key={item.id}
                  onClick={() => startShopping(item)}
                >
                  <div className="money4-product-display">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="money4-product-image"
                    />
                  </div>

                  <span className="money4-item-select">
                    🛒 Add to Basket
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // SCREEN 2: CHECKOUT / CASHIER COUNTER
  // ==========================================

  return (
    <div className="money4-container money4-checkout-page">
      <div className="money4-checkout-header">
        <button
          type="button"
          className="money4-back-to-shop"
          onClick={chooseAnotherItem}
        >
          ← Shop
        </button>

        <div className="money4-checkout-brand">
          <span>🛒</span>
          <div>
            <h1>Happy Mart</h1>
            <p>Billing Counter</p>
          </div>
        </div>

        <span className="money4-checkout-icon">🧾</span>
      </div>

      <main className="money4-activity">
        <div className="money4-workspace">
          {/* WALLET */}
          <section className="money4-wallet">
            <div className="money4-wallet-product">
              <div className="money4-wallet-product-image">
                <img src={selectedItem.image} alt={selectedItem.name} />
              </div>

              <div className="money4-wallet-product-info">
                <span>YOUR PURCHASE</span>
                <h3>Selected Item</h3>
                <strong>₹{target}</strong>
              </div>
            </div>

            <div className="money4-panel-heading">
              <span className="money4-panel-icon">👛</span>
              <div>
                <h3>Your Wallet</h3>
                <p>Choose your available money</p>
              </div>
            </div>

            <div className="money4-wallet-scroll">
              <div className="money4-money-grid">
                {denominations.map((item) => {
                  const available = wallet[item.value] || 0;
                  const used = trayCounts[item.value] || 0;
                  const remaining = available - used;

                  return Array.from(
                    { length: remaining },
                    (_, pieceIndex) => (
                      <button
                        type="button"
                        key={`${item.value}-${pieceIndex}`}
                        className={`money4-money-button ${
                          item.type === "note"
                            ? "money4-note-button"
                            : "money4-coin-button"
                        }`}
                        onClick={() => addMoney(item.value)}
                        draggable
                        onDragStart={(event) =>
                          handleDragStart(event, item.value)
                        }
                        title={`Add one ${item.label}`}
                        aria-label={`One ${item.label}`}
                      >
                        {imageErrors[item.image] ? (
                          <span className="money4-image-fallback">
                            ₹{item.value}
                          </span>
                        ) : (
                          <img
                            src={item.image}
                            alt={item.label}
                            onError={() => handleImageError(item.image)}
                          />
                        )}

                        <span>{item.label}</span>
                      </button>
                    )
                  );
                })}
              </div>
            </div>

            <div className="money4-wallet-progress">
              <strong>{foundCount} / {goalCount}</strong>
              <span>Combinations found</span>
            </div>
          </section>

          {/* CASHIER PAYMENT COUNTER */}
          <section
            className="money4-payment"
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleDrop}
          >
            <div className="money4-panel-heading">
              <span className="money4-panel-icon">🧾</span>
              <div>
                <h3>Cashier Counter</h3>
                <p>Place your money here</p>
              </div>
            </div>

            {/* PAYMENT TRAY */}
            <div className="money4-payment-box">
              {currentMoney.length === 0 ? (
                <div className="money4-drop-message">
                  <span>💵</span>
                  <h3>Payment Tray</h3>
                  <p>Place your notes and coins here</p>
                  <small>Click or drag money from your wallet</small>
                </div>
              ) : (
                <div className="money4-selected-money">
                  {currentMoney.map((value, index) => {
                    const money = denominations.find(
                      (item) => item.value === value
                    );

                    return (
                      <button
                        type="button"
                        className={`money4-selected-token ${
                          money.type === "note"
                            ? "money4-selected-note"
                            : "money4-selected-coin"
                        }`}
                        key={`${index}-${value}`}
                        onClick={() => removeMoney(index)}
                        title="Click to return this money to your wallet"
                      >
                        <img
                          src={money.image}
                          alt={money.label}
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                        <span>₹{value}</span>
                        <small>✕ Remove</small>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="money4-total">
              <span>Amount Placed</span>
              <strong>₹{currentTotal}</strong>
            </div>

            <div className="money4-payment-actions">
              <button
                type="button"
                className="money4-reset-button"
                onClick={resetCurrentCombination}
              >
                ↺ Clear Tray
              </button>

              <button
                type="button"
                className="money4-save-button"
                onClick={saveCombination}
                disabled={currentMoney.length === 0}
              >
                ✓ Save Combination
              </button>
            </div>

            {/* SAVED COMBINATIONS PREVIEW */}
            <div className="money4-saved-preview">
              <div className="money4-section-heading">
                <h3>Saved Combinations</h3>
                <button
                  type="button"
                  onClick={() => setShowAllCombinations(true)}
                >
                  View All ⛶
                </button>
              </div>

              {attempts.length === 0 ? (
                <p className="money4-no-attempts">
                  Saved combinations will appear here.
                </p>
              ) : (
                <div className="money4-saved-preview-list">
                  {attempts.slice(-2).map((attempt) => (
                    <div
                      className="money4-saved-preview-item"
                      key={attempt.id}
                    >
                      <span>{attempt.isCorrect ? "✓" : "✕"}</span>
                      <strong>
                        {formatCombination(attempt.values)}
                      </strong>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="money4-submit-button"
                onClick={submitActivity}
              >
                Submit & Check Progress
              </button>
            </div>
          </section>
        </div>

        {/* FULL-SCREEN SAVED COMBINATIONS */}
        {showAllCombinations && (
          <div className="money4-combinations-overlay">
            <div className="money4-combinations-modal">
              <div className="money4-combinations-header">
                <h2>Saved Combinations</h2>
                <button
                  type="button"
                  onClick={() => setShowAllCombinations(false)}
                >
                  ← Back
                </button>
              </div>

              {attempts.length === 0 ? (
                <p className="money4-no-attempts">
                  No combinations saved yet.
                </p>
              ) : (
                <div className="money4-full-combination-list">
                  {attempts.map((attempt, index) => (
                    <div
                      className="money4-full-combination"
                      key={attempt.id}
                    >
                      <span>{index + 1}</span>
                      <div>
                        <strong>
                          {formatCombination(attempt.values)}
                        </strong>
                        <small>
                          Total: ₹{attempt.total} / Target: ₹{target}
                        </small>
                      </div>
                      <b>{attempt.isCorrect ? "✓" : "✕"}</b>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* PROGRESS ANALYSIS */}
        {showAnalysis && (
          <section className="money4-analysis">
            <div className="money4-analysis-heading">
              <span>📊</span>
              <div>
                <h2>Your Shopping Progress</h2>
                <p>
                  Let's see how many different ways you have discovered!
                </p>
              </div>
            </div>

            <div className="money4-progress-bar">
              <div
                className="money4-progress-fill"
                style={{
                  width: `${
                    goalCount === 0
                      ? 0
                      : Math.min(100, (foundCount / goalCount) * 100)
                  }%`,
                }}
              />
            </div>

            <div className="money4-analysis-stats">
              <div className="money4-stat-card">
                <span>Goal</span>
                <strong>{goalCount}</strong>
              </div>

              <div className="money4-stat-card">
                <span>Found</span>
                <strong>{foundCount}</strong>
              </div>

              <div className="money4-stat-card">
                <span>Still to Find</span>
                <strong>{remainingCount}</strong>
              </div>

              <div className="money4-stat-card">
                <span>Incorrect Attempts</span>
                <strong>
                  {
                    attempts.filter(
                      (attempt) => !attempt.isCorrect
                    ).length
                  }
                </strong>
              </div>
            </div>

            {isActivityComplete ? (
              <div className="money4-success-message">
                <span>🏆</span>
                <h3>
                  Amazing! You found {goalCount} different ways!
                </h3>
                <p>You are a smart shopper!</p>

                <button
                  type="button"
                  className="money4-try-again-button"
                  onClick={chooseAnotherItem}
                >
                  🛍️ Shop Another Item
                </button>
              </div>
            ) : (
              <div className="money4-try-message">
                <span>🌟</span>
                <h3>Great effort! Keep going!</h3>
                <p>
                  Find {remainingCount} more different combination(s).
                </p>

                <button
                  type="button"
                  className="money4-try-again-button"
                  onClick={tryAgain}
                >
                  🔄 Continue Shopping
                </button>
              </div>
            )}

            <div className="money4-analysis-extra">
              <span>Incorrect attempts: </span>
              <strong>
                {
                  attempts.filter(
                    (attempt) => !attempt.isCorrect
                  ).length
                }
              </strong>

              <span className="money4-extra-divider">|</span>

              <span>Duplicate attempts: </span>
              <strong>
                {
                  attempts.filter(
                    (attempt) => attempt.isDuplicate
                  ).length
                }
              </strong>
            </div>
          </section>
        )}

        <div className="money4-bottom-actions">
          <button
            type="button"
            className="money4-back-button"
            onClick={onBack}
          >
            ← Back to Money Levels
          </button>
        </div>
      </main>
    </div>
  );
}

export default MoneyLevel4;