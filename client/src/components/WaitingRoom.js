export default function WaitingRoom({ roomData, roomId, isHost, playerName, onStart, onLeave, socketId }) {
  const players = roomData?.players || [];
  const canStart = isHost && players.length >= 1;

  return (
    <div className="waiting-room">
      <div className="waiting-header">
        <button className="btn-back" onClick={onLeave}>← Leave</button>
        <div className="room-info">
          <h2>{roomData?.name || 'Room'}</h2>
          <div className="room-code-badge">
            CODE: <strong>{roomId}</strong>
            <button className="copy-btn" onClick={() => navigator.clipboard.writeText(roomId)}>📋</button>
          </div>
        </div>
      </div>

      <div className="waiting-body">
        <div className="players-grid-wrap">
          <h3 className="section-label">PLAYERS <span>{players.length}/{roomData?.maxPlayers || 8}</span></h3>
          <div className="players-grid">
            {players.map((p, i) => (
              <div key={p.id} className={`player-slot filled ${p.id === socketId ? 'me' : ''}`}>
                <div className="player-avatar" style={{ background: avatarColor(i) }}>
                  {p.name[0].toUpperCase()}
                </div>
                <div className="player-slot-name">{p.name}</div>
                {p.id === roomData?.host && <div className="host-badge">HOST</div>}
                {p.id === socketId && <div className="you-badge">YOU</div>}
              </div>
            ))}
            {Array.from({ length: Math.max(0, (roomData?.maxPlayers || 8) - players.length) }).map((_, i) => (
              <div key={`empty-${i}`} className="player-slot empty">
                <div className="player-avatar empty-avatar">?</div>
                <div className="player-slot-name">Waiting...</div>
              </div>
            ))}
          </div>
        </div>

        <div className="waiting-sidebar">
          <div className="game-info-card">
            <h3>GAME INFO</h3>
            <div className="info-row"><span>Questions</span><strong>10</strong></div>
            <div className="info-row"><span>Time per Q</span><strong>15s</strong></div>
            <div className="info-row"><span>Max Players</span><strong>8</strong></div>
            <div className="info-row"><span>Points</span><strong>100–200</strong></div>
          </div>

          <div className="rules-card">
            <h3>⚡ HOW TO PLAY</h3>
            <ul>
              <li>Answer faster for bonus points</li>
              <li>Build streaks for multipliers</li>
              <li>All players see questions simultaneously</li>
              <li>Highest score wins!</li>
            </ul>
          </div>

          {isHost ? (
            <button
              className={`btn-start ${canStart ? '' : 'disabled'}`}
              onClick={onStart}
              disabled={!canStart}
            >
              {canStart ? '🚀 START BATTLE' : 'Need 1+ player'}
            </button>
          ) : (
            <div className="waiting-for-host">
              <div className="pulse-dot" />
              Waiting for host to start...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function avatarColor(i) {
  const colors = [
    '#e74c3c', '#3498db', '#2ecc71', '#f39c12',
    '#9b59b6', '#1abc9c', '#e67e22', '#e91e63'
  ];
  return colors[i % colors.length];
}
