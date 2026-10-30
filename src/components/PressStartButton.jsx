import "../styles/PressStartButton.css";

export default function PressStartButton({ isPressed, onClick, buttonStyle, bracketSize }) {
  return (
    <button
      type="button"
      className={`press-start-btn ${isPressed ? "is-pressed" : ""}`}
      style={buttonStyle}
      onClick={onClick}
      aria-label="Press Start"
      tabIndex={0}
    >
      <span
        className="pixel-bracket"
        style={{ fontSize: `${bracketSize}px` }}
        aria-hidden="true"
      >
        [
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
