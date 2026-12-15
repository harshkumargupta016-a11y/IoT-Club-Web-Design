import "../styles/PressStartButton.css";

export default function PressStartButton({
  isPressed,
  onClick,
  buttonStyle,
  fontSize,
  bracketSize,
}) {
  return (
    <button
      type="button"
      className={`press-start-btn ${isPressed ? "is-pressed" : ""}`}
      style={buttonStyle}
      onClick={onClick}
      aria-label="Press Start"
    >
      <span
        className="pixel-bracket"
        style={{ fontSize: `${bracketSize}px` }}
        aria-hidden="true"
      >
        [
      </span>
      <span
        className="press-start-btn__label"
        style={{ fontSize: `${fontSize}px` }}
      >
        PRESS START
      </span>
      <span
        className="pixel-bracket"
        style={{ fontSize: `${bracketSize}px` }}
        aria-hidden="true"
      >
        ]
      </span>
    </button>
  );
}
