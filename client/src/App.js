import { useGame } from './hooks/useGame';
import { useSocket } from './context/SocketContext';
import LobbyScreen from './components/LobbyScreen';
import WaitingRoom from './components/WaitingRoom';
import QuestionScreen from './components/QuestionScreen';
import Leaderboard from './components/Leaderboard';
import GameOverScreen from './components/GameOverScreen';
import './App.css';

function App() {
  const { connected } = useSocket();
  const game = useGame();

  const handlePlayAgain = () => {
    game.leaveRoom();
  };

  return (
    <div className="app">
      {game.phase === 'lobby' && (
        <LobbyScreen
          rooms={game.rooms}
          onCreateRoom={game.createRoom}
          onJoinRoom={game.joinRoom}
          error={game.error}
          clearError={game.clearError}
          connected={connected}
        />
      )}

      {game.phase === 'waiting' && (
        <WaitingRoom
          roomData={game.roomData}
          roomId={game.roomId}
          isHost={game.isHost}
          playerName={game.playerName}
          socketId={game.socketId}
          onStart={game.startGame}
          onLeave={game.leaveRoom}
        />
      )}

      {game.phase === 'countdown' && (
        <div className="countdown-screen">
          <div className="countdown-inner">
            <p>GET READY...</p>
            <div className="countdown-number">{game.countdown}</div>
          </div>
        </div>
      )}

      {(game.phase === 'playing' || game.phase === 'result') && (
        <div className="game-layout">
          <div className="game-main">
            <QuestionScreen
              question={game.question}
              selectedAnswer={game.selectedAnswer}
              questionResult={game.questionResult}
              onSubmit={game.submitAnswer}
              timeLeft={game.timeLeft}
              answeredCount={game.answeredCount}
              socketId={game.socketId}
            />
          </div>
          <div className="game-sidebar">
            <Leaderboard
              players={game.leaderboard}
              socketId={game.socketId}
              compact={true}
            />
          </div>
        </div>
      )}

      {game.phase === 'gameover' && (
        <GameOverScreen
          finalLeaderboard={game.finalLeaderboard}
          winner={game.winner}
          socketId={game.socketId}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  );
}

export default App;
