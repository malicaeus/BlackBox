import { useState, useEffect } from 'react';
import Header from './components/Header';
import BlackBox from './components/BlackBox';
import Footer from './components/Footer';
import StealthMode from './components/StealthMode';
import { ShortcutProvider } from './context/ShortcutContext';

function App() {
  const [isStealthMode, setIsStealthMode] = useState(false);
  // Restore stealth mode preference from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('blackbox.stealth.enabled');
      if (stored === 'true') setIsStealthMode(true);
    } catch (err) {
      // ignore
    }
  }, []);

  // Keyboard shortcut handling for stealth mode (Ctrl+Alt+S)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setIsStealthMode(prev => {
          const next = !prev;
          try { localStorage.setItem('blackbox.stealth.enabled', String(next)); } catch {}
          return next;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <ShortcutProvider>
      <div className="min-h-screen flex flex-col bg-ink text-paper relative">
        <div className="ambient-field" aria-hidden="true"></div>

        {isStealthMode ? (
          <StealthMode setIsStealthMode={setIsStealthMode} />
        ) : (
          <>
            <Header />
            <main className="flex-grow w-full max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14">
              <BlackBox />
            </main>
            <Footer />
          </>
        )}
      </div>
    </ShortcutProvider>
  );
}

export default App;
