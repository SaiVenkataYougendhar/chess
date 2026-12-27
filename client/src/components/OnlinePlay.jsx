import { useState, useCallback, useEffect, useRef } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import { io } from 'socket.io-client';

export default function OnlinePlay({ boardStyle }) {
  const [game, setGame] = useState(new Chess());
  const [roomId, setRoomId] = useState('');
  const [password, setPassword] = useState('');
  const [connected, setConnected] = useState(false);
  const [playerColor, setPlayerColor] = useState(null); // 'w' or 'b'
  const [statusMsg, setStatusMsg] = useState('Create or Join a Room');
  const [errorMsg, setErrorMsg] = useState('');
  const [gameStarted, setGameStarted] = useState(false);

  const socketRef = useRef(null);

  useEffect(() => {
    // Connect to the backend once on mount
    socketRef.current = io();

    socketRef.current.on('roomCreated', (id) => {
      setRoomId(id);
      setConnected(true);
      setPlayerColor('w');
      setStatusMsg(`Room ${id} created. Waiting for opponent...`);
      setErrorMsg('');
    });

    socketRef.current.on('joinedRoom', ({ roomId, color }) => {
      setRoomId(roomId);
      setConnected(true);
      setPlayerColor(color);
      setStatusMsg(color === 'w' ? 'Joined as White. Waiting for opponent...' : 'Joined as Black. Game Starting!');
      setErrorMsg('');
    });

    socketRef.current.on('gameStart', () => {
      setGameStarted(true);
      setStatusMsg('Game Started!');
    });

    socketRef.current.on('reset', () => {
       setGame(new Chess());
    });

    socketRef.current.on('playerDisconnected', () => {
      setStatusMsg('Opponent disconnected.');
      setGameStarted(false);
    });

    socketRef.current.on('error', (msg) => {
      setErrorMsg(msg);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, []);

  // Use a stable ref for handling incoming moves
  const gameRef = useRef(game);
  useEffect(() => {
    gameRef.current = game;
  }, [game]);

  useEffect(() => {
    if (!socketRef.current) return;

    const handleMove = (move) => {
      const gameCopy = new Chess(gameRef.current.fen());
      try {
        gameCopy.move(move);
        setGame(gameCopy);
      } catch(e) {
        console.error("Invalid move received", e);
      }
    };

    socketRef.current.off('move'); // Remove previous if any
    socketRef.current.on('move', handleMove);
  }, []);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!roomId || !password) {
      setErrorMsg('Please enter Room ID and Password');
      return;
    }
    socketRef.current.emit('createRoom', { roomId, password });
  };

  const handleJoin = (e) => {
    e.preventDefault();
    if (!roomId || !password) {
      setErrorMsg('Please enter Room ID and Password');
      return;
    }
    socketRef.current.emit('joinRoom', { roomId, password });
  };

  const onDrop = useCallback((sourceSquare, targetSquare) => {
    if (!gameStarted) return false;
    if (game.turn() !== playerColor) return false; // Not your turn

    try {
      const move = game.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: 'q',
      });

      if (move === null) return false;

      setGame(new Chess(game.fen()));
      socketRef.current.emit('move', { roomId, move: move.san });
      return true;
    } catch (e) {
      return false;
    }
  }, [game, playerColor, gameStarted, roomId]);

  const resetGame = () => {
    if(!gameStarted) return;
    socketRef.current.emit('reset', { roomId });
    setGame(new Chess());
  };

  let gameStateText = '';
  if (gameStarted) {
    if (game.isGameOver()) {
      if (game.isCheckmate()) gameStateText = 'Checkmate!';
      else if (game.isDraw()) gameStateText = 'Draw!';
      else gameStateText = 'Game Over';
    } else {
      gameStateText = `${game.turn() === 'w' ? 'White' : 'Black'}'s Turn`;
    }
  }

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="bg-white/90 backdrop-blur-sm p-8 rounded-2xl shadow-2xl max-w-md w-full">
          <h2 className="text-3xl font-bold text-center mb-6 text-gray-800">Play Online</h2>

          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Room ID</label>
              <input
                type="text"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Enter a Room ID"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Enter Password"
              />
            </div>

            {errorMsg && <p className="text-red-500 text-sm font-medium">{errorMsg}</p>}

            <div className="flex gap-4 pt-4">
              <button
                onClick={handleCreate}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-xl shadow transition-colors"
              >
                Create Room
              </button>
              <button
                onClick={handleJoin}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow transition-colors"
              >
                Join Room
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 pt-20">
      <div className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-2xl max-w-2xl w-full">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Room: {roomId}</h2>
          <p className="text-lg mt-1 font-medium text-gray-600">{statusMsg}</p>
          {gameStarted && <p className="text-xl mt-2 font-bold text-blue-600">{gameStateText}</p>}
          <p className="text-sm mt-1 text-gray-500">You are playing as: <b>{playerColor === 'w' ? 'White' : 'Black'}</b></p>
        </div>

        <div className="w-full max-w-[500px] mx-auto aspect-square opacity-100 transition-opacity duration-300" style={{ opacity: gameStarted ? 1 : 0.5 }}>
          <Chessboard
            position={game.fen()}
            onPieceDrop={onDrop}
            boardOrientation={playerColor === 'b' ? 'black' : 'white'}
            {...boardStyle}
            animationDuration={200}
          />
        </div>

        {gameStarted && (
           <div className="mt-8 flex justify-center">
              <button
                onClick={resetGame}
                className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-6 rounded-lg shadow transition-colors"
              >
                Restart Game Request
              </button>
            </div>
        )}
      </div>
    </div>
  );
}
