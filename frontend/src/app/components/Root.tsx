import { Outlet, Link, useLocation } from 'react-router';
import { Code2, BookOpen, Trophy, User, Home, Gamepad2 } from 'lucide-react';

export function Root() {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <div className="min-h-screen grass-texture">
      {/* Minecraft-style navbar */}
      <nav className="wood-texture border-b-8 border-[#5D4037] sticky top-0 z-50 pixel-shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link to="/" className="flex items-center gap-3 pixel-text-shadow">
              <div className="w-12 h-12 bg-[#4CAF50] border-4 border-[#2E7D32] flex items-center justify-center">
                <Code2 className="w-7 h-7 text-white" />
              </div>
              <span className="text-2xl text-white" style={{ fontFamily: "'Press Start 2P', cursive" }}>
                CodeCraft
              </span>
            </Link>

            <div className="flex gap-2">
              <Link
                to="/"
                className={`flex items-center gap-2 px-6 py-3 border-4 transition-all ${
                  isActive('/') && location.pathname === '/'
                    ? 'bg-[#FFB74D] border-[#F57C00] pixel-pressed'
                    : 'bg-[#8BC34A] border-[#558B2F] hover:bg-[#9CCC65] pixel-shadow'
                }`}
              >
                <Home className="w-5 h-5 text-[#2E2E2E]" />
                <span className="text-[#2E2E2E] font-bold" style={{ fontFamily: "'VT323', monospace", fontSize: '20px' }}>
                  Home
                </span>
              </Link>
              
              <Link
                to="/learn"
                className={`flex items-center gap-2 px-6 py-3 border-4 transition-all ${
                  isActive('/learn')
                    ? 'bg-[#FFB74D] border-[#F57C00] pixel-pressed'
                    : 'bg-[#4CAF50] border-[#2E7D32] hover:bg-[#66BB6A] pixel-shadow'
                }`}
              >
                <BookOpen className="w-5 h-5 text-white" />
                <span className="text-white font-bold" style={{ fontFamily: "'VT323', monospace", fontSize: '20px' }}>
                  Learn
                </span>
              </Link>

              <Link
                to="/problems"
                className={`flex items-center gap-2 px-6 py-3 border-4 transition-all ${
                  isActive('/problems')
                    ? 'bg-[#FFB74D] border-[#F57C00] pixel-pressed'
                    : 'bg-[#FF9800] border-[#E65100] hover:bg-[#FFB74D] pixel-shadow'
                }`}
              >
                <Trophy className="w-5 h-5 text-white" />
                <span className="text-white font-bold" style={{ fontFamily: "'VT323', monospace", fontSize: '20px' }}>
                  Problems
                </span>
              </Link>

              <Link
                to="/minecode"
                className={`flex items-center gap-2 px-6 py-3 border-4 transition-all ${
                  isActive('/minecode')
                    ? 'bg-[#FFB74D] border-[#F57C00] pixel-pressed'
                    : 'bg-[#9C27B0] border-[#6A1B9A] hover:bg-[#BA68C8] pixel-shadow'
                }`}
              >
                <Gamepad2 className="w-5 h-5 text-white" />
                <span className="text-white font-bold" style={{ fontFamily: "'VT323', monospace", fontSize: '20px' }}>
                  MineCode
                </span>
              </Link>

              <Link
                to="/profile"
                className={`flex items-center gap-2 px-6 py-3 border-4 transition-all ${
                  isActive('/profile')
                    ? 'bg-[#FFB74D] border-[#F57C00] pixel-pressed'
                    : 'bg-[#00BCD4] border-[#0097A7] hover:bg-[#4DD0E1] pixel-shadow'
                }`}
              >
                <User className="w-5 h-5 text-white" />
                <span className="text-white font-bold" style={{ fontFamily: "'VT323', monospace", fontSize: '20px' }}>
                  Profile
                </span>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main>
        <Outlet />
      </main>
      
      {/* Grass bottom border */}
      <div className="h-16 dirt-texture border-t-8 border-[#4E342E]"></div>
    </div>
  );
}
