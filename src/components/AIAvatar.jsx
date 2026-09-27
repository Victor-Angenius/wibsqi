import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Draggable from 'react-draggable';
import { useAppContext } from '../context/AppContext';
import GlobalAiChat from './GlobalAiChat';
import { Send, X, Bot } from 'lucide-react';
import './AIAvatar.css';

export default function AIAvatar() {
  const { 
    aiState, setAiState, aiPersona, openAiChat, aiAlerts, setAiAlerts, 
    localAnnouncements, dismissedAlertIds,
    setActiveMapel, setActiveChannel, dismissAlert 
  } = useAppContext();

  // Unified notifications for AI Avatar (consistent with Banner)
  const allAlerts = [...aiAlerts, ...localAnnouncements].filter(a => !dismissedAlertIds.includes(a.id));

  const [showBubble, setShowBubble] = useState(false);
  const [currentAlertIndex, setCurrentAlertIndex] = useState(0);
  const [position, setPosition] = useState(() => {
    const saved = localStorage.getItem('wibsqi_ai_position');
    return saved ? JSON.parse(saved) : { x: 0, y: 0 };
  });
  const [isDragging, setIsDragging] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const [flipX, setFlipX] = useState(false);

  const location = useLocation();
  const respondingAudioRef = useRef(null);
  const speakingAudioRef = useRef(null);
  const nodeRef = useRef(null);

  useEffect(() => {
    if (allAlerts.length === 0) {
      setShowBubble(false);
      setCurrentAlertIndex(0);
    } else {
      if (currentAlertIndex >= allAlerts.length) {
        setCurrentAlertIndex(0);
      }
    }
  }, [allAlerts.length]);

  const closeBubble = (e) => {
    e.stopPropagation();
    setShowBubble(false);
  };

  const handleNextAlert = (e) => {
    e.stopPropagation();
    if (allAlerts.length === 0) return;
    setCurrentAlertIndex((prev) => (prev + 1) % allAlerts.length);
  };

  const handleBubbleClick = (e) => {
    e.stopPropagation(); // Prevent opening chat modal
    if (isDragging) return;
    const alert = allAlerts[currentAlertIndex];
    if (alert?.action?.type === 'redirect') {
      setActiveMapel(String(alert.action.classId));
      setActiveChannel(alert.action.channel || 'classroom');
      setShowBubble(false);
    } else if (alert?.targetClassId) {
      setActiveMapel(String(alert.targetClassId));
      setActiveChannel('classroom');
      setShowBubble(false);
    }
  };

  const handleMarkAsRead = (e) => {
    e.stopPropagation();
    const alert = allAlerts[currentAlertIndex];
    if (alert) {
      dismissAlert(alert.id);
    }
    if (allAlerts.length <= 1) {
      setShowBubble(false);
    }
  };

  const handleBadgeClick = (e) => {
    e.stopPropagation();
    setShowBubble(prev => !prev);
  };

  const checkFlip = () => {
    if (nodeRef.current) {
      const rect = nodeRef.current.getBoundingClientRect();
      const spaceOnTop = rect.top;
      const spaceOnBottom = window.innerHeight - rect.bottom;
      const spaceOnLeft = rect.left;
      const spaceOnRight = window.innerWidth - rect.right;
      
      setFlipY(spaceOnTop < 550 && spaceOnBottom > spaceOnTop);
      setFlipX(spaceOnLeft < 260 && spaceOnRight > spaceOnLeft);
    }
  };

  useEffect(() => {
    setTimeout(checkFlip, 100);
    window.addEventListener('resize', checkFlip);
    return () => window.removeEventListener('resize', checkFlip);
  }, []);

  const handleStart = () => {
    setIsDragging(false);
  };

  const handleDrag = () => {
    setIsDragging(true);
    checkFlip();
  };

  const handleStop = (e, data) => {
    const newPos = { x: data.x, y: data.y };
    setPosition(newPos);
    localStorage.setItem('wibsqi_ai_position', JSON.stringify(newPos));
    checkFlip();
    setTimeout(() => setIsDragging(false), 100);
  };

  const handleAvatarClick = (e) => {
    if (isDragging) {
      e.stopPropagation();
      return;
    }
    openAiChat();
  };

  useEffect(() => {
    let timeoutId;

    // Hentikan pemutaran audio sebelumnya agar tidak tumpang tindih
    if (respondingAudioRef.current) respondingAudioRef.current.pause();
    if (speakingAudioRef.current) speakingAudioRef.current.pause();

    if (aiState === 'responding' && aiPersona.respondingAudio) {
      if (respondingAudioRef.current) {
        respondingAudioRef.current.currentTime = 0;
        respondingAudioRef.current.play().catch(e => console.log('Audio play error:', e));
      }
    } else if (aiState === 'speaking' && aiPersona.speakingAudio) {
      if (speakingAudioRef.current) {
        speakingAudioRef.current.currentTime = 0;
        speakingAudioRef.current.play().catch(e => console.log('Audio play error:', e));
      }
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [aiState, aiPersona, setAiState]);

  // Hide completely on auth pages
  if (location.pathname.startsWith('/login') || location.pathname.startsWith('/register') || location.pathname === '/') return null;

  // Don't render anything if no images are set (fallback just in case)
  if (!aiPersona.idleImage) return null;

  return (
    <>
      <Draggable 
        bounds="body" 
        handle=".avatar-image-wrapper" 
        nodeRef={nodeRef}
        defaultPosition={position}
        onStart={handleStart}
        onDrag={handleDrag}
        onStop={handleStop}
      >
        <div ref={nodeRef} className={`global-ai-container ${aiState} ${flipY ? 'flip-y' : ''} ${flipX ? 'flip-x' : ''}`}>
          <div className="avatar-image-wrapper" title="Klik untuk membuka obrolan AI atau seret untuk memindahkan avatar." onClick={handleAvatarClick}>
            <img 
              src={aiPersona[`${aiState}Image`] || aiPersona.idleImage} 
              alt={`AI ${aiState}`} 
              draggable="false"
            />
            {allAlerts.length > 0 && (
              <div className="ai-notification-dot" onClick={handleBadgeClick}>
                {allAlerts.length}
              </div>
            )}

            {showBubble && allAlerts.length > 0 && (
              <div className={`ai-chat-bubble ${flipX ? 'flip-x' : ''} ${flipY ? 'flip-y' : ''}`}>
                <button className="bubble-close" onClick={closeBubble}>
                  <X size={12} />
                </button>
                <p onClick={handleBubbleClick}>
                  {allAlerts[currentAlertIndex]?.text || allAlerts[currentAlertIndex]?.body || 'Tidak ada pesan.'}
                </p>
                
                {allAlerts.length > 1 ? (
                  <div className="bubble-footer">
                    <span className="bubble-index">{currentAlertIndex + 1} / {allAlerts.length}</span>
                    <div className="bubble-actions">
                      <button className="bubble-read" onClick={handleMarkAsRead}>Selesai</button>
                      <button className="bubble-next" onClick={handleNextAlert}>Lanjut</button>
                    </div>
                  </div>
                ) : (
                  <div className="bubble-footer single">
                    <button className="bubble-read" onClick={handleMarkAsRead}>Selesai</button>
                  </div>
                )}
                <div className="bubble-arrow" />
              </div>
            )}
          </div>
          <GlobalAiChat />
        </div>
      </Draggable>

      {/* Hidden audio elements for playback */}
      {aiPersona.respondingAudio && (
        <audio ref={respondingAudioRef} src={aiPersona.respondingAudio} preload="auto" />
      )}
      {aiPersona.speakingAudio && (
        <audio 
          ref={speakingAudioRef} 
          src={aiPersona.speakingAudio} 
          preload="auto" 
          onEnded={() => setAiState('idle')}
        />
      )}
    </>
  );
}
