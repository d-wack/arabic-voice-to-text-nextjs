/**
 * Arabic Voice-to-Text Component
 * 
 * Main component that integrates audio recording, transcription, and display.
 */

'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import RecordingButton from './RecordingButton';
import StatusIndicator from './StatusIndicator';
import TranscriptionDisplay from './TranscriptionDisplay';
import { AudioRecorderService } from '../services/audioRecorder';
import { STSApiService } from '../services/stsApi';
import type {
  VoiceCallbacks,
  VoiceToTextStatus,
  TranscriptionResult,
  ApiError,
  RecordingCallbacks,
} from '../types/voice.types';

export interface ArabicVoiceToTextProps {
  /** API endpoint URL (default: http://192.168.4.54:8001) */
  apiEndpoint?: string;
  
  /** Transcription method: 'pipeline' for chunks, 'direct' for full audio */
  method?: 'pipeline' | 'direct';
  
  /** Maximum recording duration in seconds (default: 60) */
  maxDuration?: number;
  
  /** Audio format (default: 'audio/webm') */
  audioFormat?: string;
  
  /** Sample rate (default: 16000) */
  sampleRate?: number;
  
  /** Show timer during recording */
  showTimer?: boolean;
  
  /** Allow editing transcription text */
  allowEdit?: boolean;
  
  /** Text direction (default: 'rtl' for Arabic) */
  direction?: 'ltr' | 'rtl';
  
  /** Enable sound effects */
  enableSounds?: boolean;
  
  /** All event callbacks */
  callbacks?: VoiceCallbacks;
  
  /** Custom className */
  className?: string;
  
  /** Callback to insert text into external input */
  onInsertText?: (text: string) => void;
}

const ArabicVoiceToText: React.FC<ArabicVoiceToTextProps> = ({
  apiEndpoint = 'http://192.168.4.54:8001',
  method = 'pipeline',
  maxDuration = 60,
  audioFormat = 'audio/webm',
  sampleRate = 16000,
  showTimer = true,
  allowEdit = true,
  direction = 'rtl',
  enableSounds = true,
  callbacks = {},
  className = '',
  onInsertText,
}) => {
  // ============================================================================
  // State Management
  // ============================================================================
  
  const [status, setStatus] = useState<VoiceToTextStatus>('idle');
  const [duration, setDuration] = useState(0);
  const [result, setResult] = useState<TranscriptionResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [progress, setProgress] = useState<number>(0);
  
  // ============================================================================
  // Service Instances
  // ============================================================================
  
  const recorderRef = useRef<AudioRecorderService | null>(null);
  const apiRef = useRef<STSApiService | null>(null);
  const durationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioDataRef = useRef<{ blob: Blob | null; duration: number }>({ blob: null, duration: 0 });
  
  // Initialize services
  useEffect(() => {
    recorderRef.current = new AudioRecorderService();
    apiRef.current = new STSApiService(apiEndpoint);
    
    return () => {
      // Cleanup
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
    };
  }, [apiEndpoint]);
  
  // ============================================================================
  // Status Management
  // ============================================================================
  
  const updateStatus = useCallback((newStatus: VoiceToTextStatus, error?: ApiError | Error) => {
    setStatus(newStatus);
    
    if (error) {
      const message = error instanceof Error ? error.message : error.message;
      setErrorMessage(message);
      
      if ('type' in error) {
        callbacks.onApiError?.(error);
      } else {
        callbacks.onRecordingError?.(error);
      }
    } else {
      setErrorMessage(undefined);
    }
    
    callbacks.onStatusChange?.(newStatus);
  }, [callbacks]);
  
  // ============================================================================
  // Recording Management
  // ============================================================================
  
  const startDurationTracking = useCallback(() => {
    setDuration(0);
    durationIntervalRef.current = setInterval(() => {
      setDuration(prev => {
        const newDuration = prev + 0.1;
        
        // Auto-stop at max duration
        if (newDuration >= maxDuration) {
          handleStop();
        }
        
        return newDuration;
      });
    }, 100);
  }, [maxDuration]);
  
  const stopDurationTracking = useCallback(() => {
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }
  }, []);
  
  const handleRecord = useCallback(async () => {
    if (!recorderRef.current) return;
    
    try {
      updateStatus('requesting');
      
      const recordingCallbacks: RecordingCallbacks = {
        onStart: () => {
          updateStatus('recording');
          startDurationTracking();
          
          const metadata = {
            startTime: new Date(),
            sampleRate: sampleRate,
            audioFormat: audioFormat,
            maxDuration: maxDuration,
            timestamp: Date.now(),
          };
          
          callbacks.onRecordingStart?.(metadata);
        },
        onStop: (audioBlob, recordingDuration) => {
          // Store audio data for later use
          audioDataRef.current = { blob: audioBlob, duration: recordingDuration };
          callbacks.onRecordingStop?.(recordingDuration, audioBlob);
        },
        onError: (error) => {
          updateStatus('error', error);
        },
      };
      
      await recorderRef.current.startRecording(
        {
          format: audioFormat as any,
          sampleRate,
          maxDuration,
        },
        recordingCallbacks
      );
    } catch (error) {
      updateStatus('error', error as Error);
    }
  }, [updateStatus, startDurationTracking, callbacks, sampleRate, audioFormat, maxDuration]);
  
  const handleStop = useCallback(async () => {
    if (!recorderRef.current || !apiRef.current) return;
    
    try {
      stopDurationTracking();
      
      // Stop the recording - this will trigger the onStop callback
      recorderRef.current.stopRecording();
      
      // Wait for the MediaRecorder to process and fire the onstop event
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const { blob: capturedBlob, duration: capturedDuration } = audioDataRef.current;
      
      if (!capturedBlob) {
        throw new Error('Failed to capture audio - no audio data available');
      }
      
      // Start transcription
      updateStatus('processing');
      setProgress(0);
      
      callbacks.onTranscriptionStart?.(capturedBlob);
      
      // Simulate progress for better UX
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(95, prev + 5));
      }, 300);
      
      const transcriptionResult = await apiRef.current.transcribe(capturedBlob, {
        method,
      });
      
      clearInterval(progressInterval);
      setProgress(100);
      
      setResult(transcriptionResult);
      updateStatus('complete');
      
      callbacks.onTranscriptionComplete?.(transcriptionResult);
      
      // Clear audio data
      audioDataRef.current = { blob: null, duration: 0 };
    } catch (error) {
      updateStatus('error', error as Error);
    }
  }, [recorderRef, apiRef, stopDurationTracking, updateStatus, callbacks, method]);
  
  const handlePause = useCallback(() => {
    if (!recorderRef.current) return;
    
    try {
      recorderRef.current.pauseRecording();
      stopDurationTracking();
      updateStatus('paused');
      
      callbacks.onRecordingPause?.(duration);
    } catch (error) {
      console.error('Failed to pause recording:', error);
    }
  }, [stopDurationTracking, updateStatus, duration, callbacks]);
  
  const handleResume = useCallback(() => {
    if (!recorderRef.current) return;
    
    try {
      recorderRef.current.resumeRecording();
      startDurationTracking();
      updateStatus('recording');
      
      callbacks.onRecordingResume?.(duration);
    } catch (error) {
      console.error('Failed to resume recording:', error);
    }
  }, [startDurationTracking, updateStatus, duration, callbacks]);
  
  // ============================================================================
  // Transcription Management
  // ============================================================================
  
  const handleEdit = useCallback((newText: string) => {
    if (!result) return;
    
    const updatedResult: TranscriptionResult = {
      ...result,
      text: newText,
    };
    
    setResult(updatedResult);
    callbacks.onTextChange?.(newText, 'external');
  }, [result, callbacks]);
  
  const handleCopy = useCallback((text: string) => {
    // Simple copy feedback
  }, []);
  
  const handleInsert = useCallback((text: string) => {
    onInsertText?.(text);
    callbacks.onTextInsert?.(text);
  }, [onInsertText, callbacks]);
  
  const handleClear = useCallback(() => {
    setResult(null);
    setDuration(0);
    updateStatus('idle');
  }, [updateStatus]);
  
  // ============================================================================
  // Render
  // ============================================================================
  
  // Map status to RecordingButton status
  const buttonStatus: 'idle' | 'requesting' | 'recording' | 'paused' | 'processing' =
    status === 'complete' || status === 'error' ? 'idle' : status;
  
  return (
    <div className={`flex flex-col gap-4 p-6 bg-white rounded-lg shadow-md ${className}`}>
      {/* Status Indicator */}
      <StatusIndicator
        status={status}
        errorMessage={errorMessage}
        progress={progress}
      />
      
      {/* Recording Button */}
      <RecordingButton
        status={buttonStatus}
        duration={duration}
        maxDuration={maxDuration}
        onRecord={handleRecord}
        onStop={handleStop}
        onPause={handlePause}
        onResume={handleResume}
        showTimer={showTimer}
      />
      
      {/* Transcription Display */}
      {(result || status === 'complete') && (
        <TranscriptionDisplay
          result={result}
          allowEdit={allowEdit}
          direction={direction}
          onEdit={handleEdit}
          onCopy={handleCopy}
          onInsert={onInsertText ? handleInsert : undefined}
          onClear={handleClear}
        />
      )}
      
      {/* API Endpoint Info (dev mode) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500">
          <p>API: {apiEndpoint}</p>
          <p>Method: {method}</p>
          <p>Max Duration: {maxDuration}s</p>
        </div>
      )}
    </div>
  );
};

export default ArabicVoiceToText;
