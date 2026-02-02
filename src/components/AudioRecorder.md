# AudioRecorder Component - Technical Documentation

## Overview

A ChatGPT-style audio recorder with real-time visualization, pause/resume, and auto-stop at max duration. Built with React hooks and Web Audio API.

---

## Key Learnings

### 1. MediaRecorder API

The MediaRecorder API captures audio streams from the user's microphone.

**Core Flow:**
```javascript
const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
const recorder = new MediaRecorder(stream);
recorder.ondataavailable = (e) => chunks.push(e.data);  // Collect chunks
recorder.onstop = () => new Blob(chunks, { type: 'audio/webm' });  // Create blob
recorder.start(100);  // Start with 100ms timeslice
```

**Key Insight:** MediaRecorder supports `pause()` and `resume()` - this allows true pause without losing data, unlike stopping and restarting which creates separate recordings.

---

### 2. useRef for Non-Rendering State

`useRef` is essential when you need mutable values that **don't trigger re-renders**.

| Use Case | Why useRef? |
|----------|-------------|
| `mediaRecorderRef` | Store MediaRecorder instance across renders |
| `timerRef` | Keep interval ID for cleanup |
| `isRecordingRef` | Guard flag to prevent race conditions |
| `chunksRef` | Accumulate audio data without re-renders |

**Critical Pattern - Guard Flags:**
```javascript
const isRecordingRef = useRef(false);

const startRecording = async () => {
  if (isRecordingRef.current) return;  // Prevent double-start
  isRecordingRef.current = true;       // Set BEFORE async operations
  // ...async work
};
```

---

### 3. useCallback for Stable References

`useCallback` memoizes functions to prevent unnecessary re-renders and ensures cleanup functions have stable references.

**When Required:**
- Functions passed to child components
- Functions used in `useEffect` dependencies
- Event handlers that need stable identity for cleanup

```javascript
const cleanup = useCallback(() => {
  cancelAnimationFrame(animationFrameRef.current);
  clearInterval(timerRef.current);
  streamRef.current?.getTracks().forEach(track => track.stop());
}, []);  // Empty deps = stable reference
```

---

## Modus Component Decisions

### Decision 1: ModusWcButton for Resume/Send Actions

**Choice:** Use `ModusWcButton` from `@trimble-oss/moduswebcomponents-react`

**Justification:**
- ✅ Built-in variants (`outlined`, `primary`) match design system
- ✅ Consistent sizing with `size="sm"`
- ✅ Accessible by default

**Wrapper Pattern:**
```jsx
<ModusWcButton variant="outlined" color="secondary" size="sm" onButtonClick={resumeRecording}>
  <span className="audio-recorder__btn-content">
    <svg>...</svg>  {/* Custom icon */}
    Resume
  </span>
</ModusWcButton>
```

**Override:** Wrapped content in `<span>` with flexbox to combine icon + text since Modus buttons don't have built-in icon slots.

---

### Decision 2: Custom Button for Cancel (X)

**Choice:** Abandon Modus, build custom

**Justification:**
- Modus buttons are too heavy for a minimal icon-only close button
- Need pixel-perfect control over size (12x12) and padding
- Simpler CSS with `background: none`

```jsx
<button className="audio-recorder__cancel" onClick={handleCancel} type="button">
  <svg width="12" height="12">...</svg>
</button>
```

---

### Decision 3: Custom Stop Button

**Choice:** Abandon Modus, build custom

**Justification:**
- Unique circular design with centered stop icon
- Animation requirements (pulse effect when recording)
- Modus doesn't provide a "recording stop" variant

---

## Complex Interaction: Proof-of-Concept

### POC 1: Real-Time Audio Visualization

Uses Web Audio API's `AnalyserNode` to sample frequency data and render 5 animated bars.

```javascript
const visualize = useCallback(() => {
  const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
  const draw = () => {
    requestAnimationFrame(draw);
    analyserRef.current.getByteFrequencyData(dataArray);
    // Sample 5 frequency bands → update audioLevels state
  };
  draw();
}, []);
```

### POC 2: Pause/Resume with State Preservation

MediaRecorder's native `pause()`/`resume()` preserves chunks. Fallback re-initializes stream if not supported.

### POC 3: Imperative Handle for Parent Control

```javascript
useImperativeHandle(ref, () => ({
  start: startRecording,
  pause: pauseRecording,
  getBlob: () => audioBlob,
  getState: () => recordingState,
}));
```

Allows parent to control recorder: `recorderRef.current.start()`

---

## CSS Override Examples

**Custom Modus Button Content Layout:**
```css
.audio-recorder__btn-content {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
```

**Audio Level Bars Animation:**
```css
.audio-recorder__level-bar {
  width: 3px;
  background: var(--modus-primary);
  transition: height 0.05s ease-out;
  border-radius: 2px;
}
```

---

## Summary: When to Use vs. Abandon Modus

| Scenario | Decision |
|----------|----------|
| Standard action buttons | ✅ Use Modus |
| Icon-only minimal buttons | ❌ Build custom |
| Unique interactive elements (stop button, visualizer) | ❌ Build custom |
| Form inputs, modals, dropdowns | ✅ Use Modus |
| Highly animated/stateful UI | ❌ Build custom |

**Rule of Thumb:** Use Modus for standard UI patterns. Build custom when you need pixel-perfect control, unique animations, or the component doesn't exist in the design system.
