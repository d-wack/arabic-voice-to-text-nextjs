/**
 * @dwack1234/arabic-voice-to-text-nextjs
 * 
 * Egyptian Arabic Speech-to-Text Component for React/Next.js applications.
 * 
 * @packageDocumentation
 */

// ============================================================================
// Components
// ============================================================================

export {
  ArabicVoiceToText,
  RecordingButton,
  StatusIndicator,
  TranscriptionDisplay,
} from './components';

export type {
  ArabicVoiceToTextProps,
  RecordingButtonProps,
  StatusIndicatorProps,
  TranscriptionDisplayProps,
} from './components';

// ============================================================================
// Services
// ============================================================================

export {
  AudioRecorderService,
  STSApiService,
} from './services';

// ============================================================================
// Types
// ============================================================================

export type {
  // Recording
  RecordingMetadata,
  RecordingOptions,
  RecordingCallbacks,
  
  // Transcription
  TranscriptionResult,
  TranscriptionChunk,
  TranscriptionOptions,
  
  // API
  ApiRequestData,
  ApiResponseData,
  ApiError,
  ApiHealthResponse,
  TranscriptionListResponse,
  
  // Callbacks
  VoiceCallbacks,
  
  // Status
  VoiceToTextStatus,
  VoiceComponentMode,
} from './types/voice.types';

// ============================================================================
// Version
// ============================================================================

export const VERSION = '1.0.0';
