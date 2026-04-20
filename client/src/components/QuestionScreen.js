const OPTION_COLORS = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12'];
const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export default function QuestionScreen({ question, selectedAnswer, questionResult, onSubmit, timeLeft, answeredCount, playerName, socketId }) {
  if (!question) return null;

  const isAnswered = selectedAnswer !== null;
  const isRevealed = questionResult !== null;
  const myResult = questionResult?.results?.[socketId];
  const progress = (timeLeft / question.timeLimit) * 100;
  const isLastSeconds = timeLeft <= 5;

  return (
    <div className="question-screen">
      {/* Top bar */}
      <div className="question-topbar">
        <div className="q-progress-info">
          <span className="q-counter">Question {question.index + 1} of {question.total}</span>
          <span className="q-category">{question.category}</span>
        </div>
        <div className="answer-progress">
          {answeredCount.answered}/{answeredCount.total} answered
        </div>
        <div className={`timer-circle ${isLastSeconds && !isAnswered ? 'urgent' : ''}`}>
          {isRevealed ? '✓' : timeLeft}
        </div>
      </div>

      {/* Timer bar */}
      <div className="timer-bar-wrap">
        <div
          className={`timer-bar ${isLastSeconds ? 'urgent' : ''}`}
          style={{ width: `${isRevealed ? 0 : progress}%` }}
        />
      </div>

      {/* Question text */}
      <div className="question-card">
        <div className="question-points">+{question.points} pts</div>
        <h2 className="question-text">{question.question}</h2>
      </div>

      {/* Result banner */}
      {isRevealed && myResult && (
        <div className={`result-banner ${myResult.correct ? 'correct' : 'wrong'}`}>
          {myResult.correct ? (
            <>✅ Correct! +{myResult.earned} pts {myResult.streak > 1 ? `🔥 ${myResult.streak}x streak!` : ''}</>
          ) : (
            <>❌ Wrong! The answer was: <strong>{question.options[questionResult.correctAnswer]}</strong></>
          )}
        </div>
      )}

      {/* Answer options */}
      <div className="options-grid">
        {question.options.map((opt, i) => {
          let cls = 'option-btn';
          if (isRevealed) {
            if (i === questionResult.correctAnswer) cls += ' correct';
            else if (i === selectedAnswer) cls += ' wrong';
            else cls += ' dim';
          } else if (selectedAnswer === i) {
            cls += ' selected';
          }

          return (
            <button
              key={i}
              className={cls}
              onClick={() => !isAnswered && onSubmit(i)}
              disabled={isAnswered || isRevealed}
            >
              <span className="option-label" style={{ background: OPTION_COLORS[i] }}>
                {OPTION_LABELS[i]}
              </span>
              <span className="option-text">{opt}</span>
            </button>
          );
        })}
      </div>

      {/* Waiting indicator */}
      {isAnswered && !isRevealed && (
        <div className="waiting-others">
          <div className="dots-loader"><span/><span/><span/></div>
          Waiting for others...
        </div>
      )}
    </div>
  );
}
