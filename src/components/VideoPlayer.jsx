import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Mic, CheckCircle } from 'lucide-react';
import './VideoPlayer.css';

const VideoPlayer = ({ videoData, onSaveWord }) => {
  const videoRef = useRef(null);
  const transcriptRef = useRef(null);
  const itemRefs = useRef({});

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  
  // Controls & Modes
  const [showEnSub, setShowEnSub] = useState(true);
  const [showZhSub, setShowZhSub] = useState(true);
  const [mode, setMode] = useState('normal'); // normal, blind, intensive, shadow

  // Shadow Reading State
  const [shadowState, setShadowState] = useState(null); // { activeSub }
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  // Determine active subtitle index based on time
  const activeIndex = videoData.subtitles.findIndex(
    sub => currentTime >= sub.start && currentTime <= sub.end
  );
  const activeSubtitle = activeIndex >= 0 ? videoData.subtitles[activeIndex] : null;

  // Auto-scroll transcript when active subtitle changes
  useEffect(() => {
    if (activeIndex >= 0 && itemRefs.current[activeIndex]) {
      const el = itemRefs.current[activeIndex];
      const container = transcriptRef.current;
      if (el && container) {
        const scrollPos = el.offsetTop - container.offsetTop - (container.clientHeight / 2) + (el.clientHeight / 2);
        container.scrollTo({ top: scrollPos, behavior: 'smooth' });
      }
    }
  }, [activeIndex]);

  // Handle Intensive and Shadow Mode Pauses
  useEffect(() => {
    if (!videoRef.current || !activeSubtitle || !isPlaying) return;

    if (mode === 'intensive' || mode === 'shadow') {
      if (currentTime >= activeSubtitle.end - 0.2) {
        videoRef.current.pause();
        setIsPlaying(false);
        if (mode === 'shadow') {
          setShadowState({ activeSub: activeSubtitle });
          setAudioUrl(null);
        }
      }
    }
  }, [currentTime, activeSubtitle, mode, isPlaying]);

  const togglePlay = () => {
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
      setShadowState(null);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const seekTo = (time) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
      videoRef.current.play();
      setIsPlaying(true);
      setShadowState(null);
    }
  };

  const handleProgressClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    seekTo(pos * duration);
  };

  const handleWordClick = (e, word, sentence) => {
    e.stopPropagation();
    const cleanWord = word.replace(/[.,!?]/g, '');
    onSaveWord(cleanWord, sentence);
    
    setToastMsg(`Saved: ${cleanWord}`);
    setTimeout(() => setToastMsg(''), 2000);
  };

  // Shadow Reading Handlers
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const chunks = [];

      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/ogg; codecs=opus' });
        setAudioUrl(window.URL.createObjectURL(blob));
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      alert("Microphone access is required.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
    }
  };

  const formatTime = (time) => {
    const m = Math.floor(time / 60).toString().padStart(2, '0');
    const s = Math.floor(time % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="studio-container">
      {/* Left Column: Video */}
      <div className="video-column">
        <div className="player-wrapper">
          <video
            ref={videoRef}
            src={videoData.url}
            className="video-element"
            onTimeUpdate={() => setCurrentTime(videoRef.current.currentTime)}
            onLoadedMetadata={() => setDuration(videoRef.current.duration)}
            onEnded={() => setIsPlaying(false)}
            onClick={togglePlay}
          />
          
          {/* On-video subtitles */}
          {activeSubtitle && mode !== 'blind' && (
            <div className="video-subtitles">
              {showEnSub && <div className="sub-en">{activeSubtitle.en}</div>}
              {showZhSub && <div className="sub-zh">{activeSubtitle.zh}</div>}
            </div>
          )}

          {/* Controls Overlay */}
          <div className="player-controls">
            <button className="btn-icon text-white hover:text-white" onClick={togglePlay}>
              {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            </button>
            <div className="progress-container" onClick={handleProgressClick}>
              <div className="progress-bar" style={{ width: `${(currentTime / duration) * 100}%` }} />
            </div>
            <span className="time-display">{formatTime(currentTime)} / {formatTime(duration)}</span>
            <button className="btn-icon text-white hover:text-white" onClick={() => {
              videoRef.current.muted = !isMuted;
              setIsMuted(!isMuted);
            }}>
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
          </div>

          {/* Shadow Modal Overlay */}
          {shadowState && (
            <div className="shadow-modal">
              <h4>Shadow Reading</h4>
              <p className="text-muted text-sm mb-4">"{shadowState.activeSub.en}"</p>
              <button 
                className={`mic-button ${isRecording ? 'recording' : ''}`}
                onMouseDown={startRecording}
                onMouseUp={stopRecording}
                onMouseLeave={stopRecording}
              >
                <Mic size={24} />
              </button>
              <p className="text-xs text-muted mb-4">Hold to record</p>
              
              <div className="flex justify-center gap-2" style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                {audioUrl && (
                  <button className="btn-tool" onClick={() => new Audio(audioUrl).play()}>
                    Play Voice
                  </button>
                )}
                <button className="btn-tool" onClick={() => seekTo(shadowState.activeSub.start)}>
                  Replay Video
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Learning Tools Bar */}
        <div className="learning-tools-bar surface-panel">
          <div className="tool-group">
            <span className="tool-group-label">Mode</span>
            <button className={`btn-tool ${mode === 'normal' ? 'active' : ''}`} onClick={() => setMode('normal')}>Normal</button>
            <button className={`btn-tool ${mode === 'blind' ? 'active' : ''}`} onClick={() => setMode('blind')}>Blind Listen</button>
            <button className={`btn-tool ${mode === 'intensive' ? 'active' : ''}`} onClick={() => setMode('intensive')}>Intensive</button>
            <button className={`btn-tool ${mode === 'shadow' ? 'active' : ''}`} onClick={() => setMode('shadow')}>Shadow</button>
          </div>

          <div className="tool-group border-l pl-4 border-gray-200" style={{ borderLeft: '1px solid var(--surface-border)', paddingLeft: '1rem' }}>
            <span className="tool-group-label">Subtitles</span>
            <button className={`btn-tool ${showEnSub ? 'active' : ''}`} onClick={() => setShowEnSub(!showEnSub)}>EN</button>
            <button className={`btn-tool ${showZhSub ? 'active' : ''}`} onClick={() => setShowZhSub(!showZhSub)}>ZH</button>
          </div>
        </div>
      </div>

      {/* Right Column: Transcript */}
      <div className="transcript-column surface-panel">
        <div className="transcript-header">
          <h3>Transcript</h3>
          {toastMsg && <span className="text-secondary text-sm flex items-center gap-1" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><CheckCircle size={14}/> {toastMsg}</span>}
        </div>
        <div className="transcript-list" ref={transcriptRef}>
          {videoData.subtitles.map((sub, idx) => {
            const isActive = activeIndex === idx;
            const isHidden = mode === 'blind';

            const sentenceDuration = sub.end - sub.start;
            const wordsArray = sub.en.split(' ');
            const totalChars = wordsArray.join('').replace(/[.,!?]/g, '').length;
            let passedChars = 0;

            return (
              <div 
                key={sub.id} 
                className={`transcript-item ${isActive ? 'active' : ''}`}
                ref={el => itemRefs.current[idx] = el}
                onClick={() => seekTo(sub.start)}
              >
                {isHidden ? (
                  <div className="text-muted italic text-sm">Transcript hidden in Blind Listen mode...</div>
                ) : (
                  <>
                    <div className="transcript-en">
                      {showEnSub ? wordsArray.map((word, i) => {
                        const cleanWord = word.replace(/[.,!?]/g, '');
                        const wordChars = cleanWord.length;
                        
                        const wordStart = sub.start + (passedChars / totalChars) * sentenceDuration;
                        const wordEnd = wordStart + (wordChars / totalChars) * sentenceDuration;
                        
                        passedChars += wordChars;

                        const isWordActive = isActive && currentTime >= wordStart && currentTime <= (wordEnd + 0.1);
                        const isWordSpoken = isActive && currentTime > (wordEnd + 0.1);

                        return (
                          <span 
                            key={i} 
                            className={`transcript-word ${isWordActive ? 'word-active' : ''} ${isWordSpoken ? 'word-spoken' : ''}`}
                            onClick={(e) => isActive ? handleWordClick(e, word, sub.en) : null}
                            title={isActive ? "Click to save word" : ""}
                          >
                            {word}
                          </span>
                        );
                      }) : <span className="text-muted italic text-xs">English hidden</span>}
                    </div>
                    <div className="transcript-zh">
                      {showZhSub ? sub.zh : <span className="text-muted italic text-xs">Chinese hidden</span>}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;

