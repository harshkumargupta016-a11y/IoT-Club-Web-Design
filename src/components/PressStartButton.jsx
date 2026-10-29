export default function PressStartButton({ style, bracketSize, onClick, isPressed }) {
  return (
    <button
      type="button"
      className={`press-start-btn ${isPressed ? "is-pressed" : ""}`}
      style={style}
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
