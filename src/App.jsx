import './App.css'
import { useState, useRef } from 'react';
import { ModusWcNavbar, ModusWcButton, ModusWcCard } from "@trimble-oss/moduswebcomponents-react"
import UserDetailForm from './components/UserDetailForm'
import './components/UserDetailForm.css'
import './components/AudioRecorder.css'
import { MultiStepForm } from './components/MultiStepForm';
import AudioRecorder from './components/AudioRecorder';

function App() {
  const [formType, setFormType] = useState(null); // null, 'single', 'multi', or 'audio'
  const [showRecorder, setShowRecorder] = useState(true);
  const [lastRecording, setLastRecording] = useState(null);
  const [notification, setNotification] = useState(null);
  const recorderRef = useRef(null);

  const handleFormTypeSelect = (type) => {
    setFormType(type);
    if (type === 'audio') {
      setShowRecorder(true);
      setLastRecording(null);
      setNotification(null);
    }
  };

  const handleBack = () => {
    setFormType(null);
    setShowRecorder(true);
    setLastRecording(null);
    setNotification(null);
  };

  // Audio Recorder Event Handlers
  const handleRecordingStart = () => {
    console.log('Recording started');
    setNotification(null);
  };

  const handleRecordingStop = (blob, duration) => {
    console.log('Recording stopped:', { size: blob.size, duration });
  };

  const handleRecordingResume = () => {
    console.log('Recording resumed');
  };

  const handleRecordingSend = (blob, duration) => {
    console.log('Recording sent:', { size: blob.size, duration });
    setLastRecording({ blob, duration, timestamp: new Date() });
    setShowRecorder(false);
    setNotification({ type: 'success', message: `Recording saved! Duration: ${Math.floor(duration / 60)}:${(duration % 60).toString().padStart(2, '0')}` });
  };

  const handleRecordingCancel = () => {
    console.log('Recording cancelled');
    setShowRecorder(false);
    setNotification({ type: 'info', message: 'Recording cancelled' });
  };

  const handleRecordingError = (error) => {
    console.error('Recording error:', error);
    setNotification({ type: 'error', message: error.message });
  };

  const handleNewRecording = () => {
    setShowRecorder(true);
    setLastRecording(null);
    setNotification(null);
  };

  const handleDownloadRecording = () => {
    if (lastRecording?.blob) {
      const url = URL.createObjectURL(lastRecording.blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `recording-${Date.now()}.webm`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  // Landing page to select form type
  if (formType === null) {
    return (
      <div id='main-content' style={{height:"100vh"}}>
        <ModusWcNavbar
          style={{
            zIndex: 30,
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            borderBottom: "1px solid var(--modus-wc-color-base-200)"
          }}
          title='User Management'
          slot='appsMenu'
        />
        <main style={{ padding: '80px' }}>
          <div className="form-selector-container">
            <ModusWcCard bordered aria-label="Component selector">
              <span slot="title">Select Component</span>
              <span slot="subtitle">Choose a component to explore</span>
              
              <div className="form-type-options">
                <div className="form-type-card" onClick={() => handleFormTypeSelect('single')}>
                  <div className="form-type-icon">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                      <line x1="7" y1="8" x2="17" y2="8"/>
                      <line x1="7" y1="12" x2="17" y2="12"/>
                      <line x1="7" y1="16" x2="13" y2="16"/>
                    </svg>
                  </div>
                  <h3>Single Page Form</h3>
                  <p>Fill all details in one page with all fields visible at once</p>
                  <ModusWcButton
                    color="primary"
                    aria-label="Select single page form"
                    onButtonClick={(e) => {
                      e.stopPropagation();
                      handleFormTypeSelect('single');
                    }}
                  >
                    Select
                  </ModusWcButton>
                </div>

                <div className="form-type-card" onClick={() => handleFormTypeSelect('multi')}>
                  <div className="form-type-icon">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="3" width="7" height="18" rx="1"/>
                      <rect x="11" y="3" width="7" height="18" rx="1" opacity="0.6"/>
                      <rect x="20" y="3" width="2" height="18" rx="1" opacity="0.3"/>
                      <polyline points="5 9 6 10 8 8" strokeWidth="1.5"/>
                    </svg>
                  </div>
                  <h3>Multi-Step Form</h3>
                  <p>Fill details step by step with progress tracking and file upload</p>
                  <ModusWcButton
                    color="primary"
                    aria-label="Select multi-step form"
                    onButtonClick={(e) => {
                      e.stopPropagation();
                      handleFormTypeSelect('multi');
                    }}
                  >
                    Select
                  </ModusWcButton>
                </div>

                <div className="form-type-card" onClick={() => handleFormTypeSelect('audio')}>
                  <div className="form-type-icon audio-icon">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                      <line x1="12" y1="19" x2="12" y2="23"/>
                      <line x1="8" y1="23" x2="16" y2="23"/>
                    </svg>
                  </div>
                  <h3>Audio Recorder</h3>
                  <p>Record, preview, and download audio with waveform visualization</p>
                  <ModusWcButton
                    color="primary"
                    aria-label="Select audio recorder"
                    onButtonClick={(e) => {
                      e.stopPropagation();
                      handleFormTypeSelect('audio');
                    }}
                  >
                    Select
                  </ModusWcButton>
                </div>
              </div>
            </ModusWcCard>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div id='main-content'>
      <ModusWcNavbar
        style={{
          zIndex: 30,
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          borderBottom: "1px solid var(--modus-wc-color-base-200)"
        }}
        title='User Management'
        slot='appsMenu'
      />
      <main style={{ paddingTop: '56px' }}>
        <div className="back-button-container">
          <ModusWcButton
            variant="outlined"
            color="secondary"
            size="sm"
            aria-label="Back to form selection"
            onButtonClick={handleBack}
          >
            ← Back to Selection
          </ModusWcButton>
        </div>
        {formType === 'single' && <UserDetailForm />}
        {formType === 'multi' && <MultiStepForm />}
        {formType === 'audio' && (
          <div className="audio-recorder-demo">
            <div className="audio-recorder-demo__header">
              <h2>Minimal Audio Recorder</h2>
              <p>A ChatGPT-style voice recorder component with event callbacks</p>
            </div>

            {notification && (
              <div className={`notification notification--${notification.type}`}>
                <span className="notification__message">{notification.message}</span>
                <button 
                  className="notification__close"
                  onClick={() => setNotification(null)}
                  aria-label="Dismiss notification"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                    <path d="M13.125 2.108L11.892.875 7 5.767 2.108.875.875 2.108 5.767 7 .875 11.892l1.233 1.233L7 8.233l4.892 4.892 1.233-1.233L8.233 7l4.892-4.892z" />
                  </svg>
                </button>
              </div>
            )}

            {showRecorder ? (
              <div className="audio-recorder-demo__container">
                <AudioRecorder
                  ref={recorderRef}
                  open={showRecorder}
                  maxDuration={60}
                  helperText="Ask before recording others."
                  onStart={handleRecordingStart}
                  onStop={handleRecordingStop}
                  onResume={handleRecordingResume}
                  onSend={handleRecordingSend}
                  onCancel={handleRecordingCancel}
                  onClose={() => setShowRecorder(false)}
                  onError={handleRecordingError}
                />
              </div>
            ) : (
              <div className="audio-recorder-demo__result">
                {lastRecording ? (
                  <ModusWcCard bordered>
                    <span slot="title">Recording Complete</span>
                    <div className="recording-result">
                      <p>Duration: {Math.floor(lastRecording.duration / 60)}:{(lastRecording.duration % 60).toString().padStart(2, '0')}</p>
                      <p>Size: {(lastRecording.blob.size / 1024).toFixed(2)} KB</p>
                      <div className="recording-result__actions">
                        <ModusWcButton
                          color="primary"
                          variant="outlined"
                          onButtonClick={handleDownloadRecording}
                        >
                          Download
                        </ModusWcButton>
                        <ModusWcButton
                          color="primary"
                          onButtonClick={handleNewRecording}
                        >
                          New Recording
                        </ModusWcButton>
                      </div>
                    </div>
                  </ModusWcCard>
                ) : (
                  <div className="audio-recorder-demo__empty">
                    <p>No recording yet</p>
                    <ModusWcButton
                      color="primary"
                      onButtonClick={handleNewRecording}
                    >
                      Start Recording
                    </ModusWcButton>
                  </div>
                )}
              </div>
            )}

            <div className="audio-recorder-demo__props">
              <h3>Available Props</h3>
              <table className="props-table">
                <thead>
                  <tr>
                    <th>Prop</th>
                    <th>Type</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>className</td><td>string</td><td>Additional CSS classes</td></tr>
                  <tr><td>style</td><td>object</td><td>Inline styles</td></tr>
                  <tr><td>maxDuration</td><td>number</td><td>Max recording time (seconds)</td></tr>
                  <tr><td>helperText</td><td>string</td><td>Bottom helper text</td></tr>
                  <tr><td>open</td><td>boolean</td><td>Control visibility</td></tr>
                  <tr><td>onStart</td><td>function</td><td>Called when recording starts</td></tr>
                  <tr><td>onStop</td><td>function</td><td>Called when recording stops</td></tr>
                  <tr><td>onResume</td><td>function</td><td>Called when recording resumes</td></tr>
                  <tr><td>onSend</td><td>function</td><td>Called when send is clicked</td></tr>
                  <tr><td>onCancel</td><td>function</td><td>Called when cancelled</td></tr>
                  <tr><td>onError</td><td>function</td><td>Called on error</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App
