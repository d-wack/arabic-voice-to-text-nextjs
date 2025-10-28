/**
 * Voice-to-Text Component Types
 * 
 * Type definitions for the voice recognition component.
 */

// ============================================================================
// Recording Metadata
// ============================================================================

/**
 * Metadata provided when recording starts
 */
export interface RecordingMetadata {
  /** When recording started */
  startTime: Date;
  
  /** Audio sample rate */
  sampleRate: number;
  
  /** Audio format being recorded */
  audioFormat: string;
  
  /** Maximum recording duration in seconds */
  maxDuration: number;
  
  /** Timestamp */
  timestamp: number;
}

// ============================================================================
// Voice Component Callbacks
// ============================================================================

/**
 * Comprehensive callback interface for voice recognition events.
 * All callbacks are optional - only implement what you need.
 */
export interface VoiceCallbacks {
  // ==================== Recording Events ====================
  
  /**
   * Called when recording starts
   * 
   * @param metadata - Recording configuration and start time
   * 
   * @example
   * onRecordingStart: (meta) => {
   *   console.log(`Recording started at ${meta.startTime}`);
   * }
   */
  onRecordingStart?: (metadata: RecordingMetadata) => void;
  
  /**
   * Called when recording stops
   * 
   * @param duration - Total recording duration in seconds
   * @param audioBlob - The recorded audio as a Blob
   * 
   * @example
   * onRecordingStop: (duration, blob) => {
   *   console.log(`Recorded ${duration}s, size: ${blob.size} bytes`);
   * }
   */
  onRecordingStop?: (duration: number, audioBlob: Blob) => void;
  
  /**
   * Called when recording is paused
   * 
   * @param currentTime - Current recording time when paused
   */
  onRecordingPause?: (currentTime: number) => void;
  
  /**
   * Called when recording resumes
   * 
   * @param currentTime - Current recording time when resumed
   */
  onRecordingResume?: (currentTime: number) => void;
  
  /**
   * Called when recording error occurs
   * 
   * @param error - The error that occurred
   */
  onRecordingError?: (error: Error) => void;
  
  // ==================== Transcription Events ====================
  
  /**
   * Called when transcription upload starts
   * 
   * @param audioBlob - The audio being sent for transcription
   */
  onTranscriptionStart?: (audioBlob: Blob) => void;
  
  /**
   * Called during transcription progress (if supported)
   * 
   * @param progress - Progress percentage (0-100)
   */
  onTranscriptionProgress?: (progress: number) => void;
  
  /**
   * Called when transcription completes successfully
   * 
   * @param result - The transcription result
   */
  onTranscriptionComplete?: (result: TranscriptionResult) => void;
  
  /**
   * Called when transcription fails
   * 
   * @param error - The error that occurred
   */
  onTranscriptionError?: (error: Error) => void;
  
  // ==================== Text Events ====================
  
  /**
   * Called when transcribed text changes
   * 
   * @param newText - The new text value
   * @param source - Where the change came from
   */
  onTextChange?: (newText: string, source: 'transcription' | 'external') => void;
  
  /**
   * Called when text should be inserted into a field
   * 
   * @param text - Text to insert
   * @param targetField - Optional field identifier
   */
  onTextInsert?: (text: string, targetField?: string) => void;
  
  // ==================== API Events ====================
  
  /**
   * Called when API request is made
   * 
   * @param requestData - Details about the request
   */
  onApiRequest?: (requestData: ApiRequestData) => void;
  
  /**
   * Called when API responds
   * 
   * @param responseData - Response details
   */
  onApiResponse?: (responseData: ApiResponseData) => void;
  
  /**
   * Called when API error occurs
   * 
   * @param error - API error details
   */
  onApiError?: (error: ApiError) => void;
  
  // ==================== Permission Events ====================
  
  /**
   * Called when microphone permission is granted
   */
  onMicrophonePermissionGranted?: () => void;
  
  /**
   * Called when microphone permission is denied
   * 
   * @param error - Permission error
   */
  onMicrophonePermissionDenied?: (error: Error) => void;
  
  // ==================== State Events ====================
  
  /**
   * Called when component status changes
   * 
   * @param status - New status
   */
  onStatusChange?: (status: VoiceToTextStatus) => void;
}

// ============================================================================
// Transcription Result
// ============================================================================

/**
 * Result from the STS API transcription
 */
export interface TranscriptionResult {
  /** Whether transcription was successful */
  success: boolean;
  
  /** Unique transcription ID */
  transcription_id: string;
  
  /** Transcribed text */
  text: string;
  
  /** Detected language code */
  language: string;
  
  /** Detected dialect */
  dialect: string;
  
  /** Audio duration in seconds */
  duration: number;
  
  /** Processing method used */
  method: 'pipeline' | 'direct';
  
  /** Optional chunks (for pipeline method) */
  chunks?: TranscriptionChunk[];
  
  /** When transcription completed */
  timestamp?: Date;
}

/**
 * Individual transcription chunk
 */
export interface TranscriptionChunk {
  /** Chunk text */
  text: string;
  
  /** Timestamp range [start, end] in seconds */
  timestamp: [number, number];
}

// ============================================================================
// API Types
// ============================================================================

/**
 * API request details
 */
export interface ApiRequestData {
  /** API endpoint URL */
  url: string;
  
  /** HTTP method */
  method: string;
  
  /** Audio file size in bytes */
  audioSize: number;
  
  /** Audio format */
  audioFormat: string;
  
  /** Request parameters */
  parameters: {
    method: 'pipeline' | 'direct';
    chunk_length_s?: number;
    batch_size?: number;
    cleanup_after?: number;
  };
}

/**
 * API response details
 */
export interface ApiResponseData {
  /** HTTP status code */
  status: number;
  
  /** HTTP status text */
  statusText: string;
  
  /** Response data */
  data: TranscriptionResult;
  
  /** Request duration in milliseconds */
  duration: number;
}

/**
 * API error details
 */
export interface ApiError {
  /** Error message */
  message: string;
  
  /** HTTP status code (if applicable) */
  status?: number;
  
  /** Error type */
  type: 'network' | 'server' | 'client' | 'timeout' | 'permission';
  
  /** When error occurred */
  timestamp: Date;
  
  /** Original error object */
  originalError?: Error;
}

/**
 * API health check response
 */
export interface ApiHealthResponse {
  /** Server status */
  status: string;
  
  /** Whether model is loaded */
  model_loaded: boolean;
  
  /** Whether GPU is available */
  gpu_available: boolean;
  
  /** Model name */
  model_name?: string;
  
  /** Server version */
  version?: string;
}

/**
 * List of transcriptions response
 */
export interface TranscriptionListResponse {
  /** Array of transcriptions */
  transcriptions: TranscriptionResult[];
  
  /** Total count */
  total: number;
}

// ============================================================================
// Component Status
// ============================================================================

/**
 * Voice-to-text component status
 */
export type VoiceToTextStatus = 
  | 'idle'              // Ready to record
  | 'requesting'        // Requesting mic permission
  | 'recording'         // Currently recording
  | 'paused'            // Recording paused
  | 'processing'        // Uploading/transcribing
  | 'complete'          // Transcription ready
  | 'error';            // Error occurred

// ============================================================================
// Recording Options
// ============================================================================

/**
 * Options for audio recording
 */
export interface RecordingOptions {
  /** Sample rate in Hz */
  sampleRate?: number;
  
  /** Audio format */
  format?: 'wav' | 'mp3' | 'webm';
  
  /** Audio bits per second */
  audioBitsPerSecond?: number;
  
  /** Maximum recording duration in seconds */
  maxDuration?: number;
  
  /** Enable echo cancellation */
  echoCancellation?: boolean;
  
  /** Enable noise suppression */
  noiseSuppression?: boolean;
  
  /** Enable auto gain control */
  autoGainControl?: boolean;
}

/**
 * Callbacks for recording service
 */
export interface RecordingCallbacks {
  /** Called when recording starts */
  onStart?: () => void;
  
  /** Called when audio data is available */
  onDataAvailable?: (data: Blob) => void;
  
  /** Called when recording stops */
  onStop?: (audioBlob: Blob, duration: number) => void;
  
  /** Called on error */
  onError?: (error: Error) => void;
}

// ============================================================================
// Transcription Options
// ============================================================================

/**
 * Options for transcription API call
 */
export interface TranscriptionOptions {
  /** Processing method */
  method?: 'pipeline' | 'direct';
  
  /** Chunk length for pipeline method (seconds) */
  chunkLength?: number;
  
  /** Batch size for pipeline method */
  batchSize?: number;
  
  /** File cleanup time (seconds) */
  cleanupAfter?: number;
  
  /** Audio format */
  format?: string;
}

// ============================================================================
// Component Mode
// ============================================================================

/**
 * Component operation mode
 */
export type VoiceComponentMode = 'standalone' | 'integrated';
