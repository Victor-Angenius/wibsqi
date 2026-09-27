import React, { useRef, useEffect, useState } from 'react';
import { X, ImagePlus, Volume2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import './AIPersonaSettings.css';

export default function AIPersonaSettings() {
  const { isSettingsOpen, setIsSettingsOpen, aiPersona, setAiPersona } = useAppContext();
  const fileInputRef = useRef(null);
  const audioFileInputRef = useRef(null);
  const [activeStateSlot, setActiveStateSlot] = useState(null); // 'idleImage', 'respondingImage', 'speakingImage'
  const [activeAudioSlot, setActiveAudioSlot] = useState(null); // 'respondingAudio', 'speakingAudio'
  const [voices, setVoices] = useState([]);

  useEffect(() => {
    // Load voices for Web Speech API
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
      if (!aiPersona.voiceUri && availableVoices.length > 0) {
        setAiPersona(prev => ({ ...prev, voiceUri: availableVoices[0].voiceURI }));
      }
    };
    
    loadVoices();
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  if (!isSettingsOpen) return null;

  const handleSlotClick = (slotName) => {
    setActiveStateSlot(slotName);
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file || !activeStateSlot) return;

    if (!file.type.startsWith('image/')) {
      alert('File harus berupa gambar');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAiPersona(prev => ({
        ...prev,
        [activeStateSlot]: reader.result
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleAudioSlotClick = (slotName) => {
    setActiveAudioSlot(slotName);
    audioFileInputRef.current.click();
  };

  const handleAudioFileChange = (e) => {
    const file = e.target.files[0];
    if (!file || !activeAudioSlot) return;

    if (!file.type.startsWith('audio/')) {
      alert('File harus berupa audio');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAiPersona(prev => ({
        ...prev,
        [activeAudioSlot]: reader.result
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleUrlChange = (slotName, url) => {
    setAiPersona(prev => ({
      ...prev,
      [slotName]: url
    }));
  };

  const playSampleVoice = () => {
    const utterance = new SpeechSynthesisUtterance("Halo, saya asisten AI Wibsqii. Apakah suara saya terdengar jelas?");
    if (aiPersona.voiceUri) {
      const selectedVoice = voices.find(v => v.voiceURI === aiPersona.voiceUri);
      if (selectedVoice) utterance.voice = selectedVoice;
    }
    utterance.pitch = aiPersona.pitch;
    utterance.rate = aiPersona.rate;
    window.speechSynthesis.speak(utterance);
  };

  const slots = [
    { key: 'idleImage', label: 'Diam' },
    { key: 'respondingImage', label: 'Merespon' },
    { key: 'speakingImage', label: 'Berbicara' },
  ];

  return (
    <div className="ai-settings-overlay" onClick={() => setIsSettingsOpen(false)}>
      <div className="ai-settings-modal" onClick={e => e.stopPropagation()}>
        <div className="ai-settings-header">
          <h2>Personalisasi AI Assistant</h2>
          <button className="close-btn" onClick={() => setIsSettingsOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="ai-settings-body">
          <div className="settings-section">
            <h3>Visual Persona (Karakter)</h3>
            <p className="settings-desc">Unggah gambar karakter untuk tiap state AI. (URL atau File lokal)</p>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              accept="image/*"
              onChange={handleFileChange}
            />

            <div className="persona-grid">
              {slots.map(slot => (
                <div className="persona-slot" key={slot.key}>
                  <div 
                    className="persona-image-container" 
                    onClick={() => handleSlotClick(slot.key)}
                  >
                    {aiPersona[slot.key] ? (
                      <img src={aiPersona[slot.key]} alt={slot.label} className="persona-img" />
                    ) : (
                      <div className="persona-placeholder">
                        <ImagePlus size={24} color="var(--text-muted)" />
                        <span>Upload</span>
                      </div>
                    )}
                    <div className="hover-overlay">
                      <ImagePlus size={24} />
                      <span>Ganti</span>
                    </div>
                  </div>
                  <span className="persona-label">{slot.label}</span>
                  <input 
                    type="text" 
                    className="url-input" 
                    placeholder="Atau paste URL gambar..." 
                    value={aiPersona[slot.key]?.startsWith('data:image') ? '' : (aiPersona[slot.key] || '')}
                    onChange={(e) => handleUrlChange(slot.key, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="settings-divider"></div>

          <div className="settings-section">
            <h3>Klip Audio Respons</h3>
            <p className="settings-desc">Unggah file audio pendek yang akan otomatis diputar saat status AI berubah. <br /> (Maksimal 2 detik)</p>
            
            <input 
              type="file" 
              ref={audioFileInputRef} 
              style={{ display: 'none' }} 
              accept="audio/*"
              onChange={handleAudioFileChange}
            />

            <div className="audio-slots-container">
              {[
                { key: 'respondingAudio', label: 'Audio Saat Merespon' },
                { key: 'speakingAudio', label: 'Audio Saat Berbicara' }
              ].map(slot => (
                <div className="audio-slot" key={slot.key}>
                  <label>{slot.label}</label>
                  <div className="audio-input-row">
                    <button className="upload-btn" onClick={() => handleAudioSlotClick(slot.key)}>
                      Unggah
                    </button>
                    <input 
                      type="text" 
                      className="url-input" 
                      placeholder="Atau paste URL audio..." 
                      value={aiPersona[slot.key]?.startsWith('data:audio') ? 'File terunggah (Data URI)' : (aiPersona[slot.key] || '')}
                      onChange={(e) => handleUrlChange(slot.key, e.target.value)}
                    />
                    {aiPersona[slot.key] && (
                      <button className="test-audio-btn" onClick={() => {
                        const audio = new Audio(aiPersona[slot.key]);
                        audio.play().catch(e => console.log('Audio test error', e));
                        setTimeout(() => {
                          audio.pause();
                          audio.currentTime = 0;
                        }, 2000);
                      }}>
                        <Volume2 size={16} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="settings-divider"></div>

          <div className="settings-section">
            <h3>Personalisasi Suara</h3>
            <p className="settings-desc">Atur suara AI saat membalas pesan Anda di mode chat.</p>

            <div className="voice-controls">
              <div className="form-group">
                <label>Pilih Suara</label>
                <select 
                  value={aiPersona.voiceUri} 
                  onChange={(e) => setAiPersona(prev => ({...prev, voiceUri: e.target.value}))}
                >
                  {voices.map((voice, i) => (
                    <option key={i} value={voice.voiceURI}>
                      {voice.name} ({voice.lang})
                    </option>
                  ))}
                  {voices.length === 0 && <option value="">Browser tidak mendukung Web Speech API</option>}
                </select>
              </div>

              <div className="form-group row">
                <div className="slider-group">
                  <label>Pitch: {aiPersona.pitch.toFixed(1)}</label>
                  <input 
                    type="range" min="0" max="2" step="0.1" 
                    value={aiPersona.pitch} 
                    onChange={(e) => setAiPersona(prev => ({...prev, pitch: parseFloat(e.target.value)}))} 
                  />
                </div>
                <div className="slider-group">
                  <label>Kecepatan: {aiPersona.rate.toFixed(1)}</label>
                  <input 
                    type="range" min="0.5" max="2" step="0.1" 
                    value={aiPersona.rate} 
                    onChange={(e) => setAiPersona(prev => ({...prev, rate: parseFloat(e.target.value)}))} 
                  />
                </div>
              </div>

              <button className="play-sample-btn" onClick={playSampleVoice}>
                <Volume2 size={16} />
                <span>Test Suara</span>
              </button>
            </div>
          </div>
        </div>

        <div className="ai-settings-footer">
          <button className="siswa-submit-btn" onClick={() => setIsSettingsOpen(false)}>Selesai</button>
        </div>
      </div>
    </div>
  );
}
