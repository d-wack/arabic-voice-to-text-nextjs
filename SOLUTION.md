# Arabic Voice-to-Text Component - Solution Design

**Package Name:** `@dwack1234/arabic-voice-to-text-nextjs`  
**Version:** 1.0.0  
**Created:** October 28, 2025  
**Companion to:** `@dwack1234/arabic-keyboard-nextjs`

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Component Design](#component-design)
4. [API Integration](#api-integration)
5. [Features & Functionality](#features--functionality)
6. [User Experience Flow](#user-experience-flow)
7. [Technical Specifications](#technical-specifications)
8. [Implementation Plan](#implementation-plan)
9. [Testing Strategy](#testing-strategy)
10. [Package Structure](#package-structure)

---

## Overview

### Purpose
Create a reusable React/Next.js component that enables voice-to-text transcription for Egyptian Arabic, integrating seamlessly with the existing Arabic Keyboard component.

### Key Requirements
- ✅ Record audio from user's microphone
- ✅ Send audio to existing STS API for transcription
- ✅ Display real-time recording status
- ✅ Handle transcription results
- ✅ Integrate with form inputs (similar to keyboard component)
- ✅ Provide comprehensive callback API
- ✅ Support multiple recording modes
- ✅ Standalone NPM package

### Similar Component Reference
Following the same patterns as `@dwack1234/arabic-keyboard-nextjs`:
- Settings system with context provider
- Comprehensive callback API
- Standalone and integrated modes
- TypeScript support
- Extensive customization options
- Sound feedback
- Visual feedback during interaction

---

## Architecture

### Component Hierarchy

```
┌─────────────────────────────────────────┐
│         SettingsProvider                │
│  (Voice recognition settings context)   │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│      ArabicVoiceToText (Main)          │
│  - Recording button                     │
│  - Status display                       │
│  - Waveform visualization (optional)    │
│  - Transcription display                │
└──────────────┬──────────────────────────┘
               │
               ├──► RecordingButton
               ├──► StatusIndicator
               ├──► WaveformVisualizer
               ├──► TranscriptionDisplay
               └──► SettingsModal
```

### State Management

```typescript
interface VoiceToTextState {
  // Recording state
  isRecording: boolean;
  isPaused: boolean;
  isProcessing: boolean;
  
  // Audio data
  audioBlob: Blob | null;
  audioDuration: number;
  audioChunks: Blob[];
  
  // Transcription
  transcriptionId: string | null;
  transcribedText: string;
  language: 'ar' | 'en';
  dialect: string;
  
  // Status
  recordingTime: number;
  error: string | null;
  apiStatus: 'idle' | 'uploading' | 'processing' | 'complete' | 'error';
}
```

---

## Component Design

### Main Component: `ArabicVoiceToText`

#### Props Interface

```typescript
export interface ArabicVoiceToTextProps {
  // ===== REQUIRED =====
  isVisible: boolean;
  onToggle: () => void;
  
  // ===== CALLBACK API =====
  callbacks?: VoiceCallbacks;
  mode?: 'standalone' | 'integrated';
  
  // ===== API CONFIGURATION =====
  apiBaseUrl?: string;                    // Default: from settings
  apiTimeout?: number;                    // Default: 30000ms
  
  // ===== TARGET ELEMENT (Optional) =====
  targetInputRef?: React.RefObject<HTMLInputElement | HTMLTextAreaElement>;
  targetInputId?: string;
  autoFocusTarget?: boolean;
  syncWithTarget?: boolean;
  
  // ===== CONTROLLED MODE =====
  value?: string;
  onValueChange?: (value: string) => void;
  
  // ===== RECORDING SETTINGS =====
  maxRecordingDuration?: number;          // Default: 60 seconds
  audioFormat?: 'wav' | 'mp3' | 'webm';   // Default: 'wav'
  sampleRate?: number;                    // Default: 16000
  
  // ===== PROCESSING OPTIONS =====
  transcriptionMethod?: 'pipeline' | 'direct';  // Default: 'pipeline'
  chunkLength?: number;                   // Default: 30
  batchSize?: number;                     // Default: 8
  autoSubmit?: boolean;                   // Auto-send after recording
  
  // ===== BEHAVIOR =====
  emitEventsInStandaloneMode?: boolean;
  showWaveform?: boolean;                 // Default: true
  showTimer?: boolean;                    // Default: true
  showTranscription?: boolean;            // Default: true
}
```

#### Callback Interface

```typescript
export interface VoiceCallbacks {
  // ===== RECORDING EVENTS =====
  onRecordingStart?: (metadata: RecordingMetadata) => void;
  onRecordingStop?: (duration: number, audioBlob: Blob) => void;
  onRecordingPause?: (currentTime: number) => void;
  onRecordingResume?: (currentTime: number) => void;
  onRecordingError?: (error: Error) => void;
  
  // ===== TRANSCRIPTION EVENTS =====
  onTranscriptionStart?: (audioBlob: Blob) => void;
  onTranscriptionProgress?: (progress: number) => void;
  onTranscriptionComplete?: (result: TranscriptionResult) => void;
  onTranscriptionError?: (error: Error) => void;
  
  // ===== TEXT EVENTS =====
  onTextChange?: (newText: string, source: 'transcription' | 'external') => void;
  onTextInsert?: (text: string, targetField?: string) => void;
  
  // ===== API EVENTS =====
  onApiRequest?: (requestData: ApiRequestData) => void;
  onApiResponse?: (responseData: ApiResponseData) => void;
  onApiError?: (error: ApiError) => void;
  
  // ===== PERMISSION EVENTS =====
  onMicrophonePermissionGranted?: () => void;
  onMicrophonePermissionDenied?: (error: Error) => void;
  
  // ===== STATE EVENTS =====
  onStatusChange?: (status: VoiceToTextStatus) => void;
}
```

#### Metadata Types

```typescript
export interface RecordingMetadata {
  startTime: Date;
  sampleRate: number;
  audioFormat: string;
  maxDuration: number;
  timestamp: number;
}

export interface TranscriptionResult {
  success: boolean;
  transcription_id: string;
  text: string;
  language: string;
  dialect: string;
  duration: number;
  method: 'pipeline' | 'direct';
  chunks?: TranscriptionChunk[];
  timestamp: Date;
}

export interface TranscriptionChunk {
  text: string;
  timestamp: [number, number];
}

export interface ApiRequestData {
  url: string;
  method: string;
  audioSize: number;
  audioFormat: string;
  parameters: {
    method: 'pipeline' | 'direct';
    chunk_length_s?: number;
    batch_size?: number;
  };
}

export interface ApiResponseData {
  status: number;
  statusText: string;
  data: TranscriptionResult;
  duration: number;
}

export interface ApiError {
  message: string;
  status?: number;
  type: 'network' | 'server' | 'client' | 'timeout';
  timestamp: Date;
}
```

---

## API Integration

### API Service Layer

```typescript
// src/services/stsApi.ts

export class STSApiService {
  private baseUrl: string;
  private timeout: number;
  
  constructor(baseUrl: string, timeout: number = 30000) {
    this.baseUrl = baseUrl;
    this.timeout = timeout;
  }
  
  /**
   * Check API health and availability
   */
  async checkHealth(): Promise<ApiHealthResponse> {
    const response = await fetch(`${this.baseUrl}/`);
    return await response.json();
  }
  
  /**
   * Transcribe audio file
   */
  async transcribe(
    audioBlob: Blob,
    options: TranscriptionOptions
  ): Promise<TranscriptionResult> {
    const formData = new FormData();
    formData.append('audio_file', audioBlob, `recording.${options.format || 'wav'}`);
    formData.append('method', options.method || 'pipeline');
    
    if (options.method === 'pipeline') {
      formData.append('chunk_length_s', String(options.chunkLength || 30));
      formData.append('batch_size', String(options.batchSize || 8));
    }
    
    formData.append('cleanup_after', String(options.cleanupAfter || 3600));
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);
    
    try {
      const response = await fetch(`${this.baseUrl}/transcribe`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }
  
  /**
   * Get transcription by ID
   */
  async getTranscription(transcriptionId: string): Promise<TranscriptionResult> {
    const response = await fetch(`${this.baseUrl}/transcription/${transcriptionId}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch transcription: ${response.statusText}`);
    }
    
    return await response.json();
  }
  
  /**
   * List all transcriptions
   */
  async listTranscriptions(): Promise<TranscriptionListResponse> {
    const response = await fetch(`${this.baseUrl}/transcriptions`);
    return await response.json();
  }
  
  /**
   * Delete transcription
   */
  async deleteTranscription(transcriptionId: string): Promise<{ success: boolean }> {
    const response = await fetch(`${this.baseUrl}/transcription/${transcriptionId}`, {
      method: 'DELETE',
    });
    return await response.json();
  }
}
```

### Audio Recording Service

```typescript
// src/services/audioRecorder.ts

export class AudioRecorderService {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private stream: MediaStream | null = null;
  private startTime: number = 0;
  
  /**
   * Request microphone permission and start recording
   */
  async startRecording(
    options: RecordingOptions,
    callbacks: RecordingCallbacks
  ): Promise<void> {
    try {
      // Request microphone access
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: options.sampleRate || 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        }
      });
      
      // Determine MIME type
      const mimeType = this.getSupportedMimeType(options.format);
      
      // Create MediaRecorder
      this.mediaRecorder = new MediaRecorder(this.stream, {
        mimeType,
        audioBitsPerSecond: options.audioBitsPerSecond || 128000,
      });
      
      // Event handlers
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
          callbacks.onDataAvailable?.(event.data);
        }
      };
      
      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.audioChunks, { type: mimeType });
        const duration = (Date.now() - this.startTime) / 1000;
        callbacks.onStop?.(audioBlob, duration);
      };
      
      this.mediaRecorder.onerror = (error) => {
        callbacks.onError?.(error);
      };
      
      // Start recording
      this.audioChunks = [];
      this.startTime = Date.now();
      this.mediaRecorder.start(100); // Collect data every 100ms
      
      callbacks.onStart?.();
      
      // Auto-stop after max duration
      if (options.maxDuration) {
        setTimeout(() => {
          this.stopRecording();
        }, options.maxDuration * 1000);
      }
      
    } catch (error) {
      callbacks.onError?.(error as Error);
      throw error;
    }
  }
  
  /**
   * Stop recording
   */
  stopRecording(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
    
    // Stop all tracks
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
    }
  }
  
  /**
   * Pause recording
   */
  pauseRecording(): void {
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.pause();
    }
  }
  
  /**
   * Resume recording
   */
  resumeRecording(): void {
    if (this.mediaRecorder && this.mediaRecorder.state === 'paused') {
      this.mediaRecorder.resume();
    }
  }
  
  /**
   * Get recording duration
   */
  getDuration(): number {
    if (this.startTime === 0) return 0;
    return (Date.now() - this.startTime) / 1000;
  }
  
  /**
   * Check if recording is active
   */
  isRecording(): boolean {
    return this.mediaRecorder?.state === 'recording';
  }
  
  /**
   * Get supported MIME type for recording
   */
  private getSupportedMimeType(preferredFormat?: string): string {
    const types = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/mp4',
      'audio/wav',
    ];
    
    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    }
    
    return 'audio/webm'; // Fallback
  }
  
  /**
   * Convert audio blob to WAV format (if needed)
   */
  async convertToWav(audioBlob: Blob): Promise<Blob> {
    // Implementation for audio conversion if needed
    // May use Web Audio API or external library
    return audioBlob;
  }
}
```

---

## Features & Functionality

### Core Features

1. **Audio Recording**
   - One-click recording start
   - Visual recording indicator (pulsing button)
   - Real-time timer display
   - Pause/resume capability
   - Auto-stop after max duration
   - Audio level visualization (optional)

2. **API Integration**
   - Automatic audio upload to STS API
   - Progress indication during upload/processing
   - Retry logic for failed requests
   - Error handling and user feedback
   - Request/response logging (debug mode)

3. **Transcription Display**
   - Real-time transcription results
   - Editable text output
   - Copy to clipboard functionality
   - Insert into target input field
   - Language and dialect information

4. **Settings & Customization**
   - API endpoint configuration
   - Recording quality settings
   - Transcription method selection
   - Visual theme customization
   - Sound feedback options

### Advanced Features

1. **Integration Modes**
   - **Standalone**: Component manages its own state
   - **Integrated**: Syncs with external form inputs
   - **Controlled**: External state management

2. **Multi-field Support**
   - Record for different form fields
   - Auto-insert into active field
   - Field targeting by ID or ref

3. **Error Handling**
   - Microphone permission denied
   - API connection failures
   - Timeout handling
   - Audio format not supported
   - User-friendly error messages

4. **Accessibility**
   - Keyboard shortcuts (Space to record, Esc to cancel)
   - ARIA labels for screen readers
   - Visual indicators for non-audio cues
   - High contrast mode

---

## User Experience Flow

### Happy Path Flow

```
1. User clicks "Record" button
   ↓
2. Browser requests microphone permission
   ↓
3. User grants permission
   ↓
4. Recording starts (button shows pulsing red indicator)
   ↓
5. User speaks in Egyptian Arabic
   ↓
6. Real-time waveform shows audio levels
   ↓
7. User clicks "Stop" button (or auto-stops at max duration)
   ↓
8. Audio is automatically sent to STS API
   ↓
9. Loading indicator shows "Processing..."
   ↓
10. Transcription result appears
    ↓
11. User can:
    - Edit the transcription
    - Copy to clipboard
    - Insert into form field
    - Record again
```

### UI States

```typescript
type UIState = 
  | 'idle'              // Ready to record
  | 'requesting'        // Requesting mic permission
  | 'recording'         // Currently recording
  | 'paused'            // Recording paused
  | 'processing'        // Uploading/transcribing
  | 'complete'          // Transcription ready
  | 'error';            // Error occurred
```

### Visual Feedback

```
┌─────────────────────────────────────┐
│  🎤 Arabic Voice to Text            │
├─────────────────────────────────────┤
│                                     │
│   ┌──────────────────────────┐     │
│   │   [●] Recording...       │     │  ← Recording state
│   │   00:15 / 01:00          │     │  ← Timer
│   └──────────────────────────┘     │
│                                     │
│   ╍╍╍╍╍╍|╍╍╍╍╍╍|╍╍╍╍╍╍|╍╍╍╍╍╍     │  ← Waveform
│                                     │
│   ┌──────────────────────────┐     │
│   │  Processing...           │     │  ← Status
│   │  ████████░░░░ 75%        │     │  ← Progress
│   └──────────────────────────┘     │
│                                     │
│   ┌──────────────────────────┐     │
│   │  "رحلة سعيدة إن شاء الله" │     │  ← Transcription
│   └──────────────────────────┘     │
│                                     │
│   [Insert to Field] [Copy] [⚙️]    │  ← Actions
└─────────────────────────────────────┘
```

---

## Technical Specifications

### Browser Support

- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14.1+ (with getUserMedia support)
- ✅ Mobile Chrome/Safari (iOS 14.3+, Android 5+)

### Dependencies

```json
{
  "dependencies": {
    "react": "^18.0.0 || ^19.0.0",
    "react-dom": "^18.0.0 || ^19.0.0"
  },
  "peerDependencies": {
    "next": "^14.0.0 || ^15.0.0 || ^16.0.0",
    "react": "^18.0.0 || ^19.0.0",
    "react-dom": "^18.0.0 || ^19.0.0"
  },
  "devDependencies": {
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "typescript": "^5",
    "tailwindcss": "^4"
  }
}
```

### Audio Format Support

| Format | Browser Support | API Support | Recommended |
|--------|----------------|-------------|-------------|
| WAV | Excellent | ✅ Yes | ✅ Best |
| WebM | Good | ✅ Yes | ⚠️ May need conversion |
| MP3 | Good | ✅ Yes | ✅ Good |
| OGG | Fair | ✅ Yes | ⚠️ Limited |

### Performance Considerations

- **Recording**: Negligible CPU/memory impact
- **Audio Processing**: Client-side minimal (just capture)
- **Network**: Upload size depends on duration/quality
- **Transcription**: Server-side (GPU-accelerated)

**Estimated Data Usage:**
- 1 minute recording @ 16kHz mono: ~960 KB
- 30 seconds @ 16kHz mono: ~480 KB

---

## Implementation Plan

### Phase 1: Core Component (Week 1)

**Day 1-2: Project Setup**
- ✅ Initialize Next.js project structure
- ✅ Setup TypeScript configuration
- ✅ Configure Tailwind CSS
- ✅ Create package.json with proper exports
- ✅ Setup testing framework (Jest + React Testing Library)

**Day 3-4: Audio Recording**
- ✅ Implement AudioRecorderService
- ✅ Handle microphone permissions
- ✅ Create RecordingButton component
- ✅ Add timer and duration tracking
- ✅ Implement pause/resume functionality

**Day 5-7: API Integration**
- ✅ Create STSApiService
- ✅ Implement transcribe endpoint
- ✅ Add error handling and retry logic
- ✅ Create loading/progress indicators
- ✅ Test with actual STS API

### Phase 2: UI & UX (Week 2)

**Day 1-2: Components**
- ✅ Build main ArabicVoiceToText component
- ✅ Create StatusIndicator component
- ✅ Build TranscriptionDisplay component
- ✅ Add visual feedback for all states

**Day 3-4: Settings System**
- ✅ Create SettingsContext
- ✅ Build SettingsModal component
- ✅ Implement settings persistence (localStorage)
- ✅ Add API configuration UI

**Day 5-7: Polish & Testing**
- ✅ Add animations and transitions
- ✅ Implement accessibility features
- ✅ Write unit tests
- ✅ Create integration tests

### Phase 3: Advanced Features (Week 3)

**Day 1-2: Integration Modes**
- ✅ Implement standalone mode
- ✅ Add integrated mode with form sync
- ✅ Create controlled mode
- ✅ Add multi-field support

**Day 3-4: Enhancements**
- ✅ Add waveform visualization (optional)
- ✅ Implement keyboard shortcuts
- ✅ Add sound feedback
- ✅ Create theme system

**Day 5-7: Documentation**
- ✅ Write comprehensive README
- ✅ Create IMPLEMENTATION_GUIDE
- ✅ Add inline code documentation
- ✅ Create usage examples

### Phase 4: Package & Publish (Week 4)

**Day 1-2: Build System**
- ✅ Configure TypeScript compilation
- ✅ Setup CSS bundling
- ✅ Test package exports
- ✅ Verify all dependencies

**Day 3-4: Testing & QA**
- ✅ Run full test suite
- ✅ Test in sample Next.js project
- ✅ Verify browser compatibility
- ✅ Performance testing

**Day 5: Publishing**
- ✅ Publish to npm
- ✅ Create GitHub release
- ✅ Update documentation
- ✅ Create demo/showcase

---

## Testing Strategy

### Unit Tests

```typescript
// src/components/__tests__/ArabicVoiceToText.test.tsx

describe('ArabicVoiceToText', () => {
  it('should render without crashing', () => {
    render(
      <SettingsProvider>
        <ArabicVoiceToText isVisible={true} onToggle={() => {}} />
      </SettingsProvider>
    );
  });
  
  it('should request microphone permission on record', async () => {
    const mockGetUserMedia = jest.fn();
    global.navigator.mediaDevices = {
      getUserMedia: mockGetUserMedia
    };
    
    const { getByText } = render(
      <SettingsProvider>
        <ArabicVoiceToText isVisible={true} onToggle={() => {}} />
      </SettingsProvider>
    );
    
    fireEvent.click(getByText('Record'));
    expect(mockGetUserMedia).toHaveBeenCalled();
  });
  
  it('should emit callbacks on transcription complete', async () => {
    const onComplete = jest.fn();
    
    render(
      <SettingsProvider>
        <ArabicVoiceToText 
          isVisible={true}
          onToggle={() => {}}
          callbacks={{ onTranscriptionComplete: onComplete }}
        />
      </SettingsProvider>
    );
    
    // Simulate transcription completion
    // ...
    
    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({
        text: expect.any(String),
        language: 'ar',
      })
    );
  });
});
```

### Integration Tests

```typescript
// src/__tests__/integration/voiceToText.integration.test.tsx

describe('Voice to Text Integration', () => {
  it('should complete full recording and transcription flow', async () => {
    const mockApiResponse = {
      success: true,
      text: 'رحلة سعيدة إن شاء الله',
      language: 'ar',
      dialect: 'Egyptian Arabic',
    };
    
    // Mock API
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockApiResponse),
      })
    );
    
    const { getByText, findByText } = render(
      <SettingsProvider>
        <ArabicVoiceToText isVisible={true} onToggle={() => {}} />
      </SettingsProvider>
    );
    
    // Start recording
    fireEvent.click(getByText('Record'));
    await waitFor(() => expect(getByText('Recording...')).toBeInTheDocument());
    
    // Stop recording
    fireEvent.click(getByText('Stop'));
    await waitFor(() => expect(getByText('Processing...')).toBeInTheDocument());
    
    // Wait for transcription
    const transcription = await findByText('رحلة سعيدة إن شاء الله');
    expect(transcription).toBeInTheDocument();
  });
});
```

---

## Package Structure

```
@dwack1234/arabic-voice-to-text-nextjs/
├── package.json
├── tsconfig.json
├── tsconfig.build.json
├── tailwind.config.js
├── jest.config.js
├── jest.setup.js
├── README.md
├── IMPLEMENTATION_GUIDE.md
├── LICENSE
├── .npmignore
├── .gitignore
│
├── src/
│   ├── index.ts                          # Main package exports
│   │
│   ├── components/
│   │   ├── ArabicVoiceToText.tsx        # Main component
│   │   ├── RecordingButton.tsx          # Recording control
│   │   ├── StatusIndicator.tsx          # Status display
│   │   ├── TranscriptionDisplay.tsx     # Result display
│   │   ├── WaveformVisualizer.tsx       # Audio visualization
│   │   ├── SettingsButton.tsx           # Settings trigger
│   │   ├── SettingsModal.tsx            # Settings UI
│   │   │
│   │   ├── ui/                          # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── ProgressBar.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── examples/                    # Usage examples
│   │   │   ├── FormIntegration.tsx
│   │   │   ├── StandaloneUsage.tsx
│   │   │   └── MultiFieldForm.tsx
│   │   │
│   │   └── __tests__/                   # Component tests
│   │       ├── ArabicVoiceToText.test.tsx
│   │       ├── RecordingButton.test.tsx
│   │       └── TranscriptionDisplay.test.tsx
│   │
│   ├── services/
│   │   ├── stsApi.ts                    # STS API service
│   │   ├── audioRecorder.ts             # Audio recording service
│   │   └── audioProcessor.ts            # Audio processing utilities
│   │
│   ├── context/
│   │   └── SettingsContext.tsx          # Settings management
│   │
│   ├── config/
│   │   ├── constants.ts                 # Configuration constants
│   │   └── defaultSettings.ts           # Default settings
│   │
│   ├── types/
│   │   ├── voice.types.ts               # Voice component types
│   │   ├── api.types.ts                 # API types
│   │   ├── settings.types.ts            # Settings types
│   │   └── assets.d.ts                  # Asset declarations
│   │
│   ├── utils/
│   │   ├── audioUtils.ts                # Audio utilities
│   │   ├── formatUtils.ts               # Format conversion
│   │   ├── validationUtils.ts           # Input validation
│   │   └── settingsUtils.ts             # Settings utilities
│   │
│   ├── styles/
│   │   └── package.css                  # Component styles
│   │
│   └── assets/
│       └── sounds/                      # Sound effects
│           ├── recording-start.ogg
│           ├── recording-stop.ogg
│           └── notification.ogg
│
├── dist/                                # Built package (generated)
│   ├── index.js
│   ├── index.d.ts
│   ├── styles.css
│   └── ...
│
└── scripts/
    ├── build-css.js                     # CSS build script
    └── build-sounds.js                  # Sound assets copy
```

---

## Key Design Decisions

### 1. **Two-Service Architecture**
- Separate `AudioRecorderService` for browser audio capture
- Separate `STSApiService` for API communication
- Clear separation of concerns

### 2. **Settings System**
- Follow same pattern as keyboard component
- Context-based settings management
- localStorage persistence
- Comprehensive customization options

### 3. **Callback-First API**
- Extensive callback system for all events
- Metadata included with all callbacks
- Optional callbacks (don't break if not provided)
- Similar to keyboard component patterns

### 4. **Error Handling Strategy**
- User-friendly error messages
- Graceful degradation
- Retry logic for network errors
- Clear error states in UI

### 5. **Browser Compatibility**
- Feature detection for MediaRecorder API
- Fallback messages for unsupported browsers
- Progressive enhancement approach

### 6. **Performance Optimization**
- Lazy loading of audio processing
- Efficient blob handling
- Minimal re-renders with React.memo
- Cleanup of audio streams and blobs

---

## Next Steps

1. **Review this solution document**
2. **Approve architecture and design**
3. **Begin Phase 1 implementation**
4. **Set up project structure**
5. **Implement core recording functionality**
6. **Integrate with STS API**
7. **Build UI components**
8. **Add settings system**
9. **Write tests**
10. **Package and publish to npm**

---

## Success Criteria

✅ **Functional**
- Records audio from microphone
- Successfully transcribes Egyptian Arabic
- Integrates with form inputs
- Handles errors gracefully

✅ **Technical**
- TypeScript with full type safety
- Comprehensive test coverage (>80%)
- Works in all major browsers
- NPM package published successfully

✅ **User Experience**
- Intuitive recording interface
- Clear visual feedback
- Fast transcription results
- Accessible to all users

✅ **Integration**
- Works standalone
- Integrates with forms
- Compatible with keyboard component
- Easy to customize

---

**Ready to build! 🚀**
