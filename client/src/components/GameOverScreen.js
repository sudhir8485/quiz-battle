import Leaderboard from './Leaderboard';

export default function GameOverScreen({ finalLeaderboard, winner, socketId, onPlayAgain }) {
  const myRank = finalLeaderboard.findIndex(p => p.id === socketId) + 1;
  const myScore = finalLeaderboard.find(p => p.id === socketId)?.score || 0;
  const iWon = winner?.id === socketId;

  return (
    <div className="gameover-screen">
      <div className="gameover-hero">
        <div className="winner-announcement">
          {iWon ? (
            <>
              <div className="winner-crown">👑</div>
              <h1 className="winner-title">YOU WIN!</h1>
              <p className="winner-sub">Congratulations, Champion!</p>
            </>
          ) : (
            <>
              <div className="winner-crown">🏆</div>
              <h1 className="winner-title">{winner?.name} WINS!</h1>
              <p className="winner-sub">You finished #{myRank}</p>
            </>
          )}
          <div className="my-score-badge">
            Your Score: <strong>{myScore.toLocaleString()}</strong>
          </div>
        </div>

        <div className="confetti-burst">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="confetti-piece" style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              background: ['#e74c3c','#3498db','#2ecc71','#f39c12','#9b59b6'][i % 5]
            }} />
          ))}
        </div>
      </div>

      <Leaderboard players={finalLeaderboard} socketId={socketId} title="FINAL STANDINGS" />

      <div className="gameover-actions">
        <button className="btn-primary" onClick={onPlayAgain}>
          🔄 PLAY AGAIN
        </button>
      </div>
    </div>
  );
}
