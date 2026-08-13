import { useState } from 'react';
import LocalPlay from './components/LocalPlay';
import ComputerPlay from './components/ComputerPlay';
import OnlinePlay from './components/OnlinePlay';
import { Settings, Users, Monitor, Globe, ChevronLeft } from 'lucide-react';
import './index.css';

function App() {
  const [mode, setMode] = useState(null); // 'local', 'computer', 'online'

  // Theming state
  const [bgTheme, setBgTheme] = useState('bg-wood'); // 'bg-wood', 'bg-plastic', 'bg-glass'
  const [boardStyle, setBoardStyle] = useState('wood'); // 'wood', 'plastic', 'glass'

  const customBoardStyles = {
    wood: {
      customDarkSquareStyle: { backgroundColor: '#b58863' },
      customLightSquareStyle: { backgroundColor: '#f0d9b5' },
    },
    plastic: {
      customDarkSquareStyle: { backgroundColor: '#779556' },
      customLightSquareStyle: { backgroundColor: '#ebecd0' },
    },
    glass: {
      customDarkSquareStyle: { backgroundColor: 'rgba(0, 0, 0, 0.3)' },
      customLightSquareStyle: { backgroundColor: 'rgba(255, 255, 255, 0.4)' },
    }
  };

  const renderMainMenu = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="bg-white/90 backdrop-blur-sm p-8 rounded-2xl shadow-2xl max-w-md w-full">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">Play Chess</h1>

        <div className="space-y-4">
          <button
            onClick={() => setMode('local')}
            className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white py-4 px-6 rounded-xl text-lg transition-all transform hover:scale-105"
          >
            <Users size={24} /> Pass & Play (Local)
          </button>

          <button
            onClick={() => setMode('computer')}
            className="w-full flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white py-4 px-6 rounded-xl text-lg transition-all transform hover:scale-105"
          >
            <Monitor size={24} /> Play vs Computer
          </button>

          <button
            onClick={() => setMode('online')}
            className="w-full flex items-center justify-center gap-3 bg-purple-600 hover:bg-purple-700 text-white py-4 px-6 rounded-xl text-lg transition-all transform hover:scale-105"
          >
            <Globe size={24} /> Play Online with Friends
          </button>
        </div>

        <div className="mt-10 border-t pt-6">
          <h2 className="flex items-center gap-2 text-xl font-semibold mb-4 text-gray-700">
            <Settings size={20} /> Settings (No Login Required)
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Environment Background</label>
              <select
                className="w-full p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                value={bgTheme}
                onChange={(e) => setBgTheme(e.target.value)}
              >
                <option value="bg-wood">Wood Texture</option>
                <option value="bg-plastic">Plastic Minimalist</option>
                <option value="bg-glass">Glass Gradient</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Board & Piece Material</label>
              <select
                className="w-full p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                value={boardStyle}
                onChange={(e) => setBoardStyle(e.target.value)}
              >
                <option value="wood">Classic Wood</option>
                <option value="plastic">Tournament Plastic</option>
                <option value="glass">Frosted Glass</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen transition-all duration-500 ${bgTheme}`}>
      {mode ? (
        <div className="absolute top-4 left-4 z-50">
          <button
            onClick={() => setMode(null)}
            className="flex items-center gap-2 bg-white/80 hover:bg-white text-gray-800 px-4 py-2 rounded-lg shadow-md transition-colors font-medium"
          >
            <ChevronLeft size={20} /> Back to Menu
          </button>
        </div>
      ) : null}

      {!mode && renderMainMenu()}
      {mode === 'local' && <LocalPlay boardStyle={customBoardStyles[boardStyle]} />}
      {mode === 'computer' && <ComputerPlay boardStyle={customBoardStyles[boardStyle]} />}
      {mode === 'online' && <OnlinePlay boardStyle={customBoardStyles[boardStyle]} />}
    </div>
  );
}

export default App;
