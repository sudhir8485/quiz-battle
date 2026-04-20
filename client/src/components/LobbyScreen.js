import { useState } from 'react';

export default function LobbyScreen({ rooms, onCreateRoom, onJoinRoom, error, clearError, connected }) {
  const [tab, setTab] = useState('join'); // join | create
  const [playerName, setPlayerName] = useState('');
  const [roomName, setRoomName] = useState('');
  const [roomCode, setRoomCode] = useState('');

  function handleCreate(e) {
    e.preventDefault();
    if (!playerName.trim()) return;
    onCreateRoom(playerName.trim(), roomName.trim());
  }

  function handleJoinCode(e) {
    e.preventDefault();
    if (!playerName.trim() || !roomCode.trim()) return;
    onJoinRoom(roomCode.trim().toUpperCase(), playerName.trim());
  }

  function handleJoinRoom(roomId) {
    if (!playerName.trim()) return alert('Enter your name first!');
    onJoinRoom(roomId, playerName.trim());
  }

  return (
    <div className="lobby-screen">
      <header className="lobby-header">
        <div className="logo">
          <span className="logo-icon">⚡</span>
          <h1>QUIZ BATTLE ARENA</h1>
        </div>
        <p className="tagline">Real-time multiplayer quiz showdown</p>
        <div className={`conn-badge ${connected ? 'online' : 'offline'}`}>
          <span className="conn-dot" />
          {connected ? 'Connected' : 'Connecting...'}
        </div>
      </header>

      {error && (
        <div className="error-banner" onClick={clearError}>
          ⚠️ {error} <span className="close-x">✕</span>
        </div>
      )}

      <div className="lobby-body">
        {/* Left: Create / Join form */}
        <div className="lobby-form-panel">
          <div className="name-field">
            <label>YOUR NAME</label>
            <input
              type="text"
              placeholder="Enter your battle name..."
              value={playerName}
              onChange={e => setPlayerName(e.target.value)}
              maxLength={20}
            />
          </div>

          <div className="tab-switcher">
            <button className={tab === 'join' ? 'active' : ''} onClick={() => setTab('join')}>Join Room</button>
            <button className={tab === 'create' ? 'active' : ''} onClick={() => setTab('create')}>Create Room</button>
          </div>

          {tab === 'join' ? (
            <form className="form-card" onSubmit={handleJoinCode}>
              <label>ROOM CODE</label>
              <input
                type="text"
                placeholder="e.g. ABC123"
                value={roomCode}
                onChange={e => setRoomCode(e.target.value.toUpperCase())}
                maxLength={8}
              />
              <button type="submit" className="btn-primary" disabled={!connected}>
                ⚡ JOIN BATTLE
              </button>
            </form>
          ) : (
            <form className="form-card" onSubmit={handleCreate}>
              <label>ROOM NAME (optional)</label>
              <input
                type="text"
                placeholder="My Epic Quiz Room"
                value={roomName}
                onChange={e => setRoomName(e.target.value)}
                maxLength={30}
              />
              <button type="submit" className="btn-primary" disabled={!connected}>
                🏟️ CREATE ROOM
              </button>
            </form>
          )}
        </div>

        {/* Right: Public rooms */}
        <div className="rooms-panel">
          <h2 className="rooms-title">OPEN ROOMS <span className="room-count">{rooms.length}</span></h2>
          {rooms.length === 0 ? (
            <div className="no-rooms">
              <div className="no-rooms-icon">🎮</div>
              <p>No rooms open. Create one!</p>
            </div>
          ) : (
            <div className="rooms-list">
              {rooms.map(room => (
                <div key={room.id} className="room-card" onClick={() => handleJoinRoom(room.id)}>
                  <div className="room-card-left">
                    <div className="room-card-name">{room.name}</div>
                    <div className="room-card-code">#{room.id}</div>
                  </div>
                  <div className="room-card-right">
                    <div className="player-count">
                      👥 {room.playerCount}/{room.maxPlayers}
                    </div>
                    <button className="btn-join-small">JOIN</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
