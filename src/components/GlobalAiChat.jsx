import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, X, Pencil, Check } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import './GlobalAiChat.css';

export default function GlobalAiChat() {
  const {
    isGlobalAiOpen, closeAiChat, globalAiChat, sendAiMessage, aiPersona,
    setAiState, editAiMessage
  } = useAppContext();
  const { currentUser } = useAuth();
  const [message, setMessage] = useState('');
  const [editingMsgId, setEditingMsgId] = useState(null);
  const messagesEndRef = useRef(null);
  const chatInputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isGlobalAiOpen) {
      scrollToBottom();
    }
  }, [globalAiChat, isGlobalAiOpen]);

  if (!isGlobalAiOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    setAiState('responding');
    const msgToProcess = message;
    setMessage('');

    if (editingMsgId) {
      editAiMessage(null, editingMsgId, msgToProcess);
      setEditingMsgId(null);
      setAiState('idle');
      return;
    }

    const result = await sendAiMessage(msgToProcess);

    if (result.success) {
      setAiState('speaking');

      let ttsUsed = false;
      if (aiPersona.voiceUri) {
        const cleanText = result.chat.text.replace(/[*_#`>]/g, '');
        const utterance = new SpeechSynthesisUtterance(cleanText);
        const availableVoices = window.speechSynthesis.getVoices();
        const selectedVoice = availableVoices.find(v => v.voiceURI === aiPersona.voiceUri);
        if (selectedVoice) utterance.voice = selectedVoice;
        utterance.pitch = aiPersona.pitch;
        utterance.rate = aiPersona.rate;

        utterance.onend = () => {
          if (!aiPersona.speakingAudio) setAiState('idle');
        };

        setTimeout(() => {
          window.speechSynthesis.speak(utterance);
        }, 2000);

        ttsUsed = true;
      }

      if (!ttsUsed && !aiPersona.speakingAudio) {
        setTimeout(() => setAiState('idle'), 2000);
      }
    } else {
      setAiState('idle');
    }
  };

  return (
    <div className="global-ai-chat-overlay">
      <div className="global-ai-chat-panel">
        <div className="global-ai-chat-header">
          <div className="header-info">
            <Bot size={24} color="#5865F2" />
            <div>
              <h3>Wibsqi AI Assistant</h3>
              <span>Selalu siap membantu Anda</span>
            </div>
          </div>
          <button className="close-btn" onClick={closeAiChat}>
            <X size={20} />
          </button>
        </div>

        <div className="global-ai-chat-messages">
          {globalAiChat.map((msg) => {
            const isOwn = msg.sender === 'user';

            return (
              <div key={msg.id} className={`message-item ${isOwn ? 'user-message' : 'ai-message'}`}>
                <div className="avatar">
                  {msg.sender === 'ai' ? <Bot size={18} /> : currentUser?.name?.[0]}
                </div>
                <div className="message-content">
                  <div className="message-header">
                    <h4>{msg.sender === 'ai' ? 'Wibsqi AI' : msg.authorName}</h4>
                    <span>{msg.createdAt}</span>
                    {msg.isEdited && msg.editedAt && (
                      <span className="edited-badge">
                        (diedit)
                      </span>
                    )}
                  </div>
                  <p>{msg.text}</p>
                </div>
                {isOwn && (
                  <div className="ai-chat-actions">
                    <button
                      className="ai-action-btn edit"
                      onClick={() => {
                        setEditingMsgId(msg.id);
                        setMessage(msg.text);
                        setTimeout(() => chatInputRef.current?.focus(), 0);
                      }}
                      title="Edit"
                    >
                      <Pencil size={14} />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        <form className="global-ai-chat-input" onSubmit={handleSubmit}>
          {editingMsgId && (
            <div className="edit-info">
              <span>Sedang mengedit pesan...</span>
              <button type="button" className="cancel-edit" onClick={() => {
                setEditingMsgId(null);
                setMessage('');
              }}>
                <X size={14} />
              </button>
            </div>
          )}
          <div className="input-wrapper">
            <input
              ref={chatInputRef}
              type="text"
              placeholder={editingMsgId ? "Edit pesan Anda..." : "Tanyakan jadwal, tugas, atau materi..."}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              autoFocus
            />
            <button type="submit" disabled={!message.trim()}>
              {editingMsgId ? <Check size={18} /> : <Send size={18} />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

