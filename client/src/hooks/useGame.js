import { useState, useEffect, useCallback, useRef } from 'react';
import { useSocket } from '../context/SocketContext';

export function useGame() {
  const { socket } = useSocket();
  const [phase, setPhase] = useState('lobby'); // lobby | waiting | countdown | playing | result | gameover
  const [playerName, setPlayerName] = useState('');
  const [roomId, setRoomId] = useState(null);
  const [isHost, setIsHost] = useState(false);
  const [roomData, setRoomData] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [question, setQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [questionResult, setQuestionResult] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [finalLeaderboard, setFinalLeaderboard] = useState([]);
  const [winner, setWinner] = useState(null);
  const [countdown, setCountdown] = useState(null);
  const [answeredCount, setAnsweredCount] = useState({ answered: 0, total: 0 });
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef(null);

  const clearError = useCallback(() => setError(null), []);

  // Countdown timer for questions
  const startTimer = useCallback((seconds) => {
    clearInterval(timerRef.current);
    setTimeLeft(seconds);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timerRef.current); return 0; }
        return prev - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    if (!socket) return;

    socket.on('roomsList', (list) => setRooms(list));

    socket.on('roomCreated', ({ roomId }) => {
      setRoomId(roomId);
      setIsHost(true);
    });

    socket.on('roomJoined', ({ roomId }) => {
      setRoomId(roomId);
    });

    socket.on('roomState', ({ room }) => {
      setRoomData(room);
      if (phase === 'lobby') setPhase('waiting');
    });

    socket.on('playerJoined', () => {});
    socket.on('playerLeft', () => {});

    socket.on('hostChanged', ({ newHost }) => {
      if (socket.id === newHost) setIsHost(true);
    });

    socket.on('gameCountdown', ({ countdown }) => {
      setPhase('countdown');
      setCountdown(countdown);
    });

    socket.on('gameStarted', () => {
      setPhase('playing');
      setCountdown(null);
      setSelectedAnswer(null);
      setQuestionResult(null);
    });

    socket.on('newQuestion', (q) => {
      setQuestion(q);
      setSelectedAnswer(null);
      setQuestionResult(null);
      setAnsweredCount({ answered: 0, total: 0 });
      setPhase('playing');
      startTimer(q.timeLimit);
    });

    socket.on('answerReceived', () => {});

    socket.on('playerAnswered', ({ answeredCount, totalCount }) => {
      setAnsweredCount({ answered: answeredCount, total: totalCount });
    });

    socket.on('questionResult', ({ correctAnswer, results, leaderboard }) => {
      clearInterval(timerRef.current);
      setQuestionResult({ correctAnswer, results });
      setLeaderboard(leaderboard);
      setPhase('result');
    });

    socket.on('gameOver', ({ leaderboard, winner }) => {
      clearInterval(timerRef.current);
      setFinalLeaderboard(leaderboard);
      setWinner(winner);
      setPhase('gameover');
    });

    socket.on('error', ({ message }) => {
      setError(message);
    });

    return () => {
      socket.off('roomsList');
      socket.off('roomCreated');
      socket.off('roomJoined');
      socket.off('roomState');
      socket.off('playerJoined');
      socket.off('playerLeft');
      socket.off('hostChanged');
      socket.off('gameCountdown');
      socket.off('gameStarted');
      socket.off('newQuestion');
      socket.off('answerReceived');
      socket.off('playerAnswered');
      socket.off('questionResult');
      socket.off('gameOver');
      socket.off('error');
    };
  }, [socket, phase, startTimer]);

  const createRoom = useCallback((name, roomName) => {
    if (!socket) return;
    setPlayerName(name);
    socket.emit('createRoom', { playerName: name, roomName });
  }, [socket]);

  const joinRoom = useCallback((rid, name) => {
    if (!socket) return;
    setPlayerName(name);
    socket.emit('joinRoom', { roomId: rid, playerName: name });
  }, [socket]);

  const startGame = useCallback(() => {
    if (!socket || !roomId) return;
    socket.emit('startGame', { roomId });
  }, [socket, roomId]);

  const submitAnswer = useCallback((answerIndex) => {
    if (!socket || !roomId || selectedAnswer !== null) return;
    setSelectedAnswer(answerIndex);
    socket.emit('submitAnswer', { roomId, answerIndex });
  }, [socket, roomId, selectedAnswer]);

  const leaveRoom = useCallback(() => {
    if (!socket || !roomId) return;
    socket.emit('leaveRoom', { roomId });
    setPhase('lobby');
    setRoomId(null);
    setIsHost(false);
    setRoomData(null);
    setQuestion(null);
    setQuestionResult(null);
    setSelectedAnswer(null);
    setCountdown(null);
    clearInterval(timerRef.current);
  }, [socket, roomId]);

  return {
    phase, playerName, roomId, isHost, roomData, rooms,
    question, selectedAnswer, questionResult, leaderboard,
    finalLeaderboard, winner, countdown, answeredCount,
    error, timeLeft, clearError,
    createRoom, joinRoom, startGame, submitAnswer, leaveRoom,
    socketId: socket?.id
  };
}
