import { useState, useCallback } from 'react';
import { Chess } from 'chess.js';
import { Chessboard } from 'react-chessboard';

export default function LocalPlay({ boardStyle }) {
  const [game, setGame] = useState(new Chess());

  const onDrop = useCallback((sourceSquare, targetSquare) => {
    try {
      const move = game.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: 'q', // always promote to queen for simplicity
      });

      if (move === null) return false;

      // Create a new instance so React re-renders
      setGame(new Chess(game.fen()));
      return true;
    } catch (e) {
      return false;
    }
  }, [game]);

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
          <h2 className="text-3xl font-bold text-gray-800">Pass & Play</h2>
          <p className="text-xl mt-2 font-semibold text-blue-600">{gameStatus}</p>
        </div>

        <div className="w-full max-w-[500px] mx-auto aspect-square">
          <Chessboard
            position={game.fen()}
            onPieceDrop={onDrop}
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
