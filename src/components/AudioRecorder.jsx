import { useState, useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import { ModusWcButton } from '@trimble-oss/moduswebcomponents-react';

const DEFAULT_MAX_DURATION = 120; // 2 minutes

/**
 * MinimalAudioRecorder - A minimalistic ChatGPT-style audio recorder component
 * 
 * @param {Object} props
 * @param {string} [props.className] - Additional CSS class names
 * @param {Object} [props.style] - Inline styles
 * @param {number} [props.maxDuration=120] - Maximum recording duration in seconds
 * @param {string} [props.helperText='Ask before recording others.'] - Helper text shown at bottom
 * @param {boolean} [props.open=true] - Control visibility externally
 * @param {Function} [props.onStart] - Called when recording starts
 * @param {Function} [props.onStop] - Called when recording stops (blob, duration)
 * @param {Function} [props.onResume] - Called when recording resumes
 * @param {Function} [props.onSend] - Called when send is clicked (blob, duration)
 * @param {Function} [props.onCancel] - Called when cancel/X is clicked
 * @param {Function} [props.onClose] - Called when recorder should close
 * @param {Function} [props.onError] - Called when an error occurs
 */
const AudioRecorder = forwardRef(function AudioRecorder(
  {
    className = '',
    style = {},
    maxDuration = DEFAULT_MAX_DURATION,
    helperText = 'Ask before recording others.',
    open = true,
    onStart,
    onStop,
    onResume,
    onSend,
    onCancel,
    onClose,
    onError,
  },
  ref
) {
  // States: 'idle' | 'recording' | 'paused'
  const [recordingState, setRecordingState] = useState('idle');
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioLevels, setAudioLevels] = useState([0, 0, 0, 0, 0]);

  // Refs
  const mediaRecorderRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const durationRef = useRef(0); // Track duration for callbacks
  const isRecordingRef = useRef(false); // Guard against double-starts

  // Format time as MM:SS
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Cleanup function
  const cleanup = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  // Auto-start recording when component mounts (if idle)
  useEffect(() => {
    if (open && recordingState === 'idle' && !isRecordingRef.current) {
      startRecording();
    }
    
    // Cleanup on unmount - make sure to stop any running timer
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Visualize audio levels (5 bars)
  const visualize = useCallback(() => {
    if (!analyserRef.current) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

    const draw = () => {
      if (!analyserRef.current) return;
      
      animationFrameRef.current = requestAnimationFrame(draw);
      analyserRef.current.getByteFrequencyData(dataArray);

      // Sample 5 values for the bars
      const levels = [];
      const step = Math.floor(dataArray.length / 5);
      for (let i = 0; i < 5; i++) {
        // Normalize to 0-1 range and add some minimum height
        const value = dataArray[i * step] / 255;
        levels.push(Math.max(0.15, value));
      }
      setAudioLevels(levels);
    };

    draw();
  }, []);

  // Start recording
  const startRecording = async () => {
    // Guard against double-starts - check and set atomically
    if (isRecordingRef.current) {
      console.log('Recording already in progress, skipping start');
      return;
    }
    
    // Set flag immediately before any async operations
    isRecordingRef.current = true;
    console.log('startRecording called, setting isRecordingRef to true');

    try {
      chunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Setup audio context for visualization
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;

      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);

      // Setup media recorder
      mediaRecorderRef.current = new MediaRecorder(stream);

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        onStop?.(blob, durationRef.current);
        
        // Stop visualization
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
          animationFrameRef.current = null;
        }
        setAudioLevels([0.15, 0.15, 0.15, 0.15, 0.15]);
      };

      mediaRecorderRef.current.start(100);
      setRecordingState('recording');
      setDuration(0);
      durationRef.current = 0;
      onStart?.();

      // Clear any existing timer before starting new one
      if (timerRef.current) {
        console.log('Clearing existing timer before start:', timerRef.current);
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      // Start timer - store interval ID immediately
      const timerId = setInterval(() => {
        // Check if we should still be recording
        if (!isRecordingRef.current) {
          console.log('Timer tick but isRecordingRef is false, clearing timer');
          clearInterval(timerId);
          return;
        }
         
        setDuration((prev) => {
          const newDuration = prev + 1;
          durationRef.current = newDuration;
          console.log('Timer tick, duration:', newDuration);
          if (newDuration >= maxDuration) {
            stopRecording(true);
            return prev;
          }
          return newDuration;
        });
      }, 1000);
      timerRef.current = timerId;
      console.log('Started timer with ID:', timerId);

      // Start visualization
      visualize();
    } catch (err) {
      isRecordingRef.current = false;
      const error = new Error('Could not access microphone. Please check your permissions.');
      onError?.(error);
      console.error('Recording error:', err);
    }
  };

  // Pause recording (stop button - keeps the recording for review)
  const pauseRecording = useCallback(() => {
    console.log('pauseRecording called, timerRef:', timerRef.current);
    
    // Stop the timer first - capture current ref value
    const currentTimer = timerRef.current;
    if (currentTimer) {
      clearInterval(currentTimer);
      timerRef.current = null;
      console.log('Timer cleared');
    }

    // Stop visualization
    const currentAnimation = animationFrameRef.current;
    if (currentAnimation) {
      cancelAnimationFrame(currentAnimation);
      animationFrameRef.current = null;
    }

    // Pause the media recorder (if supported)
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      console.log('Pausing media recorder');
      mediaRecorderRef.current.pause();
    }

    // Suspend the audio context to save resources
    if (audioContextRef.current && audioContextRef.current.state === 'running') {
      audioContextRef.current.suspend();
    }

    isRecordingRef.current = false;
    setRecordingState('paused');
    setAudioLevels([0.15, 0.15, 0.15, 0.15, 0.15]);
  }, []);

  // Stop recording completely (for max duration or final stop)
  const stopRecording = useCallback((isFinal = false) => {
    console.log('stopRecording called, isFinal:', isFinal);
    
    // Stop the timer
    const currentTimer = timerRef.current;
    if (currentTimer) {
      clearInterval(currentTimer);
      timerRef.current = null;
    }

    // Stop visualization
    const currentAnimation = animationFrameRef.current;
    if (currentAnimation) {
      cancelAnimationFrame(currentAnimation);
      animationFrameRef.current = null;
    }

    // Stop the media recorder
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }

    // Stop the stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    // Close audio context
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    isRecordingRef.current = false;
    
    if (isFinal) {
      setRecordingState('paused');
      setAudioLevels([0.15, 0.15, 0.15, 0.15, 0.15]);
    }
  }, []);

  // Resume recording (continues from where it paused)
  const resumeRecording = async () => {
    console.log('resumeRecording called, mediaRecorder state:', mediaRecorderRef.current?.state);
    
    // Guard against double resume
    if (isRecordingRef.current) {
      console.log('Already recording, skipping resume');
      return;
    }

    isRecordingRef.current = true;

    // Resume media recorder if it was paused
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      // Resume audio context
      if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      mediaRecorderRef.current.resume();
      setRecordingState('recording');
      onResume?.();

      // Clear any existing timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      // Restart timer from current duration
      const timerId = setInterval(() => {
        if (!isRecordingRef.current) {
          clearInterval(timerId);
          return;
        }
        setDuration((prev) => {
          const newDuration = prev + 1;
          durationRef.current = newDuration;
          if (newDuration >= maxDuration) {
            stopRecording(true);
            return prev;
          }
          return newDuration;
        });
      }, 1000);
      timerRef.current = timerId;

      // Restart visualization
      visualize();
    } else {
      // Media recorder was fully stopped, need to restart but keep existing chunks
      // This happens if pause() isn't supported or recorder was stopped
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;

        // Setup audio context for visualization
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 256;

        const source = audioContextRef.current.createMediaStreamSource(stream);
        source.connect(analyserRef.current);

        // Setup new media recorder but keep existing chunks
        mediaRecorderRef.current = new MediaRecorder(stream);

        mediaRecorderRef.current.ondataavailable = (e) => {
          if (e.data.size > 0) {
            chunksRef.current.push(e.data);
          }
        };

        mediaRecorderRef.current.onstop = () => {
          const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
          setAudioBlob(blob);
          onStop?.(blob, durationRef.current);

          if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
            animationFrameRef.current = null;
          }
          setAudioLevels([0.15, 0.15, 0.15, 0.15, 0.15]);
        };

        mediaRecorderRef.current.start(100);
        setRecordingState('recording');
        onResume?.();

        // Clear any existing timer
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }

        // Continue timer from current duration (don't reset)
        const timerId = setInterval(() => {
          if (!isRecordingRef.current) {
            clearInterval(timerId);
            return;
          }
          setDuration((prev) => {
            const newDuration = prev + 1;
            durationRef.current = newDuration;
            if (newDuration >= maxDuration) {
              stopRecording(true);
              return prev;
            }
            return newDuration;
          });
        }, 1000);
        timerRef.current = timerId;

        visualize();
      } catch (err) {
        isRecordingRef.current = false;
        const error = new Error('Could not resume recording. Please check your permissions.');
        onError?.(error);
        console.error('Resume error:', err);
      }
    }
  };

  // Handle cancel
  const handleCancel = useCallback(() => {
    console.log('handleCancel called');
    
    // Stop media recorder if active
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    
    cleanup();
    chunksRef.current = [];
    isRecordingRef.current = false;
    setRecordingState('idle');
    setDuration(0);
    durationRef.current = 0;
    setAudioBlob(null);
    setAudioLevels([0, 0, 0, 0, 0]);
    onCancel?.();
    onClose?.();
  }, [cleanup, onCancel, onClose]);

  // Handle send
  const handleSend = () => {
    // First, finalize the recording if media recorder is paused
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.stop();
    }
    
    // Stop the stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    // Close audio context
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    // Create blob from chunks and send
    const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
    onSend?.(blob, durationRef.current);
    
    // Reset state
    chunksRef.current = [];
    setRecordingState('idle');
    setDuration(0);
    durationRef.current = 0;
    setAudioBlob(null);
    onClose?.();
  };

  // Imperative handle for external control
  useImperativeHandle(ref, () => ({
    start: startRecording,
    pause: pauseRecording,
    resume: resumeRecording,
    stop: () => stopRecording(true),
    reset: handleCancel,
    getBlob: () => audioBlob,
    getDuration: () => duration,
    getState: () => recordingState,
  }));

  if (!open) return null;

  return (
    <div className={`audio-recorder ${className}`} style={style}>
      {/* Header: Cancel, Timer, Audio Levels */}
      <div className="audio-recorder__header">
        <button
          className="audio-recorder__cancel"
          onClick={handleCancel}
          aria-label="Cancel recording"
          type="button"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
            <path d="M11.25 1.808L10.192.75 6 4.942 1.808.75.75 1.808 4.942 6 .75 10.192l1.058 1.058L6 7.058l4.192 4.192 1.058-1.058L7.058 6l4.192-4.192z" />
          </svg>
        </button>

        <span className="audio-recorder__timer">{formatTime(duration)}</span>

        <div className="audio-recorder__levels">
          {audioLevels.map((level, index) => (
            <div
              key={index}
              className="audio-recorder__level-bar"
              style={{ height: `${level * 100}%` }}
            />
          ))}
        </div>
      </div>

      {/* Main Action Area */}
      <div className="audio-recorder__content">
        {recordingState === 'recording' && (
          <button
            className="audio-recorder__stop-btn"
            onClick={pauseRecording}
            aria-label="Stop recording"
            type="button"
          >
            <span className="audio-recorder__stop-icon" />
            <span>Stop</span>
          </button>
        )}

        {recordingState === 'paused' && (
          <div className="audio-recorder__actions">
            <ModusWcButton
              variant="outlined"
              color="secondary"
              size="sm"
              aria-label="Resume recording"
              onButtonClick={resumeRecording}
            >
              <span className="audio-recorder__btn-content">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                Resume
              </span>
            </ModusWcButton>

            <ModusWcButton
              color="primary"
              size="sm"
              aria-label="Send recording"
              onButtonClick={handleSend}
            >
              <span className="audio-recorder__btn-content">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="19" x2="12" y2="5" />
                  <polyline points="5 12 12 5 19 12" />
                </svg>
                Send
              </span>
            </ModusWcButton>
          </div>
        )}
      </div>

      {/* Helper Text */}
      {helperText && (
        <p className="audio-recorder__helper">{helperText}</p>
      )}
    </div>
  );
});

export default AudioRecorder;
