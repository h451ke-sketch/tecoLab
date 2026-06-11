import React, { useState, useEffect } from 'react';
import VideoPlayer from './components/VideoPlayer';
import Flashcards from './components/Flashcards';
import { videos } from './mockData';
import { GraduationCap } from 'lucide-react';
import './App.css';

function App() {
  const [currentVideo, setCurrentVideo] = useState(videos[0]);
  const [savedWords, setSavedWords] = useState(() => {
    const saved = localStorage.getItem('tecolab-words');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('tecolab-words', JSON.stringify(savedWords));
  }, [savedWords]);

  const handleSaveWord = (word, context) => {
    if (savedWords.some(w => w.word.toLowerCase() === word.toLowerCase())) {
      return; // Deduplicate
    }
    const newWord = {
      id: Date.now(),
      word,
      context,
      savedAt: new Date().toISOString()
    };
    setSavedWords(prev => [newWord, ...prev]);
  };

  const handleDeleteWord = (id) => {
    setSavedWords(prev => prev.filter(w => w.id !== id));
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo">
          <GraduationCap size={28} className="text-primary" />
          <h1>TEco Lab Clone</h1>
        </div>
        <nav className="header-nav">
          <a href="#studio">Learning Studio</a>
          <a href="#vocabulary">Vocabulary</a>
        </nav>
      </header>

      <main className="app-main">
        {/* Main Studio View */}
        <section id="studio">
          <div className="video-selector" style={{ display: 'flex', gap: '8px', marginBottom: '1rem' }}>
            {videos.map(v => (
              <button
                key={v.id}
                className={`btn-tool ${currentVideo.id === v.id ? 'active' : ''}`}
                onClick={() => setCurrentVideo(v)}
              >
                {v.title}
              </button>
            ))}
          </div>
          <VideoPlayer
            key={currentVideo.id}
            videoData={currentVideo}
            onSaveWord={handleSaveWord}
          />
        </section>

        {/* Vocabulary Section */}
        <section id="vocabulary">
          <Flashcards 
            words={savedWords} 
            onDeleteWord={handleDeleteWord} 
          />
        </section>
      </main>
    </div>
  );
}

export default App;
