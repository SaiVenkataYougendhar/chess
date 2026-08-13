import { useState, useCallback, useEffect, useRef } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';

const difficulties = {
  beginner: { level: 1, time: 200 },
  intermediate: { level: 5, time: 500 },
  difficult: { level: 10, time: 1000 },
  hell: { level: 20, time: 2000 }
};

export default function ComputerPlay({ boardStyle }) {
  const [game, setGame] = useState(new Chess());
  const [difficulty, setDifficulty] = useState('beginner');
  const [playerColor, setPlayerColor] = useState('w');
  const engine = useRef(null);

  useEffect(() => {
    // Only instantiate worker once on mount
    engine.current = new Worker('/stockfish.js');
    engine.current.postMessage('uci');

    return () => {
      engine.current.terminate();
    };
  }, []);

  // Separate effect to handle incoming messages using a ref to the latest game state
  const gameRef = useRef(game);
  useEffect(() => {
    gameRef.current = game;
  }, [game]);

  useEffect(() => {
    if (!engine.current) return;

    engine.current.onmessage = (event) => {
      const line = event.data;
      if (line.startsWith('bestmove')) {
        const move = line.split(' ')[1];
        if (move && move !== '(none)') {
          const newGame = new Chess(gameRef.current.fen());
          try {
            newGame.move({
              from: move.substring(0, 2),
              to: move.substring(2, 4),
              promotion: move.length > 4 ? move.substring(4, 5) : undefined,
            });
            setGame(newGame);
          } catch(e) {
            console.error("Engine move error", e);
          }
        }
      }
    };
  }, []);

  useEffect(() => {
    // Make engine move if it's black's turn and player is white
    // or if it's white's turn and player is black
    if (!game.isGameOver()) {
      if (game.turn() !== playerColor[0]) {
        const diffParams = difficulties[difficulty];
        engine.current.postMessage(`setoption name Skill Level value ${diffParams.level}`);
        engine.current.postMessage(`position fen ${game.fen()}`);
        engine.current.postMessage(`go movetime ${diffParams.time}`);
      }
    }
  }, [game, difficulty, playerColor]);

  const onDrop = useCallback((sourceSquare, targetSquare) => {
    if (game.turn() !== playerColor[0]) return false; // Not player's turn

    try {
      const move = game.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: 'q',
      });

      if (move === null) return false;

      setGame(new Chess(game.fen()));
      return true;
    } catch (e) {
      return false;
    }
  }, [game, playerColor]);

  const resetGame = () => {
    setGame(new Chess());
  };

  let gameStatus = '';
  if (game.isGameOver()) {
    if (game.isCheckmate()) gameStatus = 'Checkmate!';
    else if (game.isDraw()) gameStatus = 'Draw!';
    else gameStatus = 'Game Over';
  } else {
    gameStatus = `${game.turn() === 'w' ? 'White' : 'Black'}'s Turn`;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 pt-20">
      <div className="bg-white/90 backdrop-blur-sm p-6 rounded-2xl shadow-2xl max-w-2xl w-full">
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-gray-800">Play vs Computer</h2>
          <p className="text-xl mt-2 font-semibold text-blue-600">{gameStatus}</p>
        </div>

        <div className="flex flex-col md:flex-row gap-6 mb-6 justify-center items-center">
          <div className="flex items-center gap-2">
            <label className="font-semibold text-gray-700">Difficulty:</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="border rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none"
              disabled={game.history().length > 0}
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="difficult">Difficult</option>
              <option value="hell">Hell</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="font-semibold text-gray-700">Play as:</label>
            <select
              value={playerColor}
              onChange={(e) => setPlayerColor(e.target.value)}
              className="border rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none"
              disabled={game.history().length > 0}
            >
              <option value="w">White</option>
              <option value="b">Black</option>
            </select>
          </div>
        </div>

        <div className="w-full max-w-[500px] mx-auto aspect-square">
          <Chessboard
            position={game.fen()}
            onPieceDrop={onDrop}
            boardOrientation={playerColor === 'w' ? 'white' : 'black'}
            {...boardStyle}
            animationDuration={200}
          />
        </div>

        <div className="mt-8 flex justify-center">
          <button
            onClick={resetGame}
            className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-6 rounded-lg shadow transition-colors"
          >
            Restart Game
          </button>
        </div>
      </div>
    </div>
  );
}
