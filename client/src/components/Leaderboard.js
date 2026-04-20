const MEDALS = ['🥇', '🥈', '🥉'];
const AVATAR_COLORS = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22', '#e91e63'];

export default function Leaderboard({ players, socketId, title = 'LEADERBOARD', compact = false }) {
  if (!players?.length) return null;

  return (
    <div className={`leaderboard ${compact ? 'compact' : ''}`}>
      {title && <h3 className="leaderboard-title">{title}</h3>}
      <div className="leaderboard-list">
        {players.map((p, i) => (
          <div
            key={p.id}
            className={`lb-row ${p.id === socketId ? 'me' : ''} ${i === 0 ? 'top' : ''}`}
          >
            <div className="lb-rank">
              {i < 3 ? MEDALS[i] : <span className="rank-num">{i + 1}</span>}
            </div>
            <div className="lb-avatar" style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length] }}>
              {p.name[0].toUpperCase()}
            </div>
            <div className="lb-name">
              {p.name}
              {p.id === socketId && <span className="you-tag"> (you)</span>}
              {p.streak > 1 && <span className="streak-tag">🔥{p.streak}</span>}
            </div>
            <div className="lb-score">{p.score.toLocaleString()}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
