import { Link } from 'react-router';
import { Home } from 'lucide-react';

export function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="text-center">
        <div className="inline-block mb-8">
          <div className="w-32 h-32 stone-texture border-8 border-[#424242] pixel-shadow-lg mx-auto mb-6 flex items-center justify-center text-6xl">
            ❌
          </div>
        </div>
        
        <h1 className="text-7xl md:text-9xl text-[#2E2E2E] mb-6 pixel-text-shadow" style={{ fontFamily: "'Press Start 2P', cursive" }}>
          404
        </h1>
        
        <h2 className="text-2xl md:text-3xl text-[#3E2723] mb-4" style={{ fontFamily: "'Press Start 2P', cursive", lineHeight: '1.6' }}>
          Page Not Found
        </h2>
        
        <p className="text-xl text-[#5D4037] mb-8" style={{ fontFamily: "'VT323', monospace" }}>
          This block doesn't exist in our world!
        </p>
        
        <Link to="/">
          <button className="bg-[#4CAF50] border-8 border-[#2E7D32] px-8 py-4 text-white pixel-shadow hover:bg-[#66BB6A] hover:scale-105 transition-all" style={{ fontFamily: "'Press Start 2P', cursive" }}>
            <Home className="w-5 h-5 inline mr-3" />
            Go Home
          </button>
        </Link>
      </div>
    </div>
  );
}
