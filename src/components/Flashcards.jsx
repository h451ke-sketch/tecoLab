import React from 'react';
import { Trash2, BookOpen } from 'lucide-react';
import './Flashcards.css';

const Flashcards = ({ words, onDeleteWord }) => {
  return (
    <div className="flashcards-container">
      <div className="flashcards-header">
        <h2><BookOpen size={24} className="text-primary" /> My Vocabulary</h2>
        <span className="text-muted">{words.length} words saved</span>
      </div>

      {words.length === 0 ? (
        <div className="empty-state glass-panel">
          <p>You haven't saved any words yet.</p>
          <p className="text-sm mt-2">Click on words in the English subtitles while watching to save them here.</p>
        </div>
      ) : (
        <div className="cards-grid">
          {words.map((item) => (
            <div key={item.id} className="flashcard glass-panel">
              <div className="card-word">{item.word}</div>
              <div className="card-context">"{item.context}"</div>
              
              <button 
                className="btn-delete"
                onClick={() => onDeleteWord(item.id)}
                title="Remove word"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Flashcards;
