/**
 * Audio Recorder Service
 * 
 * Service for recording audio from the user's microphone using the MediaRecorder API.
 * Handles permissions, recording, pausing, and audio blob generation.
 */

import type { RecordingOptions, RecordingCallbacks } from '../types/voice.types';

export class AudioRecorderService {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private stream: MediaStream | null = null;
  private startTime: number = 0;
  private pausedDuration: number = 0;
  private lastPauseTime: number = 0;
  private maxDurationTimeout: ReturnType<typeof setTimeout> | null = null;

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
          echoCancellation: options.echoCancellation !== false,
          noiseSuppression: options.noiseSuppression !== false,
          autoGainControl: options.autoGainControl !== false,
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
        const duration = this.getTotalDuration();
        callbacks.onStop?.(audioBlob, duration);
        
        // Cleanup
        this.cleanup();
      };

      this.mediaRecorder.onerror = (event) => {
        const error = new Error(`MediaRecorder error: ${event}`);
        callbacks.onError?.(error);
        this.cleanup();
      };

      // Start recording
      this.audioChunks = [];
      this.startTime = Date.now();
      this.pausedDuration = 0;
      this.lastPauseTime = 0;
      
      this.mediaRecorder.start(100); // Collect data every 100ms

      callbacks.onStart?.();

      // Auto-stop after max duration
      if (options.maxDuration && options.maxDuration > 0) {
        this.maxDurationTimeout = setTimeout(() => {
          this.stopRecording();
        }, options.maxDuration * 1000);
      }

    } catch (error) {
      const wrappedError = error instanceof Error 
        ? error 
        : new Error(`Failed to start recording: ${error}`);
      
      callbacks.onError?.(wrappedError);
      this.cleanup();
      throw wrappedError;
    }
  }

  /**
   * Stop recording
   */
  stopRecording(): void {
    if (this.maxDurationTimeout) {
      clearTimeout(this.maxDurationTimeout);
      this.maxDurationTimeout = null;
    }

    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    }
  }

  /**
   * Pause recording
   */
  pauseRecording(): void {
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.lastPauseTime = Date.now();
      this.mediaRecorder.pause();
    }
  }

  /**
   * Resume recording
   */
  resumeRecording(): void {
    if (this.mediaRecorder && this.mediaRecorder.state === 'paused') {
      if (this.lastPauseTime > 0) {
        this.pausedDuration += Date.now() - this.lastPauseTime;
        this.lastPauseTime = 0;
      }
      this.mediaRecorder.resume();
    }
  }

  /**
   * Get current recording duration in seconds
   */
  getDuration(): number {
    if (this.startTime === 0) return 0;
    
    const now = Date.now();
    const elapsed = now - this.startTime;
    
    // If currently paused, add time up to pause
    const currentPausedTime = this.mediaRecorder?.state === 'paused' && this.lastPauseTime > 0
      ? now - this.lastPauseTime
      : 0;
    
    const totalPaused = this.pausedDuration + currentPausedTime;
    const activeDuration = elapsed - totalPaused;
    
    return Math.max(0, activeDuration / 1000);
  }

  /**
   * Get total duration including paused time
   */
  private getTotalDuration(): number {
    if (this.startTime === 0) return 0;
    const elapsed = Date.now() - this.startTime;
    return elapsed / 1000;
  }

  /**
   * Get active recording duration (excluding paused time)
   */
  getActiveDuration(): number {
    return this.getDuration();
  }

  /**
   * Check if currently recording
   */
  isRecording(): boolean {
    return this.mediaRecorder?.state === 'recording';
  }

  /**
   * Check if currently paused
   */
  isPaused(): boolean {
    return this.mediaRecorder?.state === 'paused';
  }

  /**
   * Check if recording is active (recording or paused)
   */
  isActive(): boolean {
    return this.mediaRecorder?.state === 'recording' || this.mediaRecorder?.state === 'paused';
  }

  /**
   * Get current recording state
   */
  getState(): RecordingState {
    if (!this.mediaRecorder) return 'inactive';
    return this.mediaRecorder.state as RecordingState;
  }

  /**
   * Get supported MIME type for recording
   */
  private getSupportedMimeType(preferredFormat?: string): string {
    const formatMap: Record<string, string[]> = {
      'webm': ['audio/webm;codecs=opus', 'audio/webm'],
      'mp3': ['audio/mp3', 'audio/mpeg'],
      'wav': ['audio/wav'],
      'ogg': ['audio/ogg;codecs=opus', 'audio/ogg'],
    };

    // Try preferred format first
    if (preferredFormat && formatMap[preferredFormat]) {
      for (const type of formatMap[preferredFormat]) {
        if (MediaRecorder.isTypeSupported(type)) {
          return type;
        }
      }
    }

    // Fallback: try all common types
    const commonTypes = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/mp4',
      'audio/mpeg',
      'audio/wav',
    ];

    for (const type of commonTypes) {
      if (MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    }

    // Last resort fallback
    return 'audio/webm';
  }

  /**
   * Get list of supported MIME types
   */
  static getSupportedMimeTypes(): string[] {
    const types = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/ogg',
      'audio/mp4',
      'audio/mpeg',
      'audio/wav',
    ];

    return types.filter(type => MediaRecorder.isTypeSupported(type));
  }

  /**
   * Check if MediaRecorder API is supported
   */
  static isSupported(): boolean {
    return !!(
      typeof navigator !== 'undefined' &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function' &&
      typeof MediaRecorder !== 'undefined'
    );
  }

  /**
   * Check microphone permission status
   */
  static async checkPermission(): Promise<PermissionState> {
    try {
      // Check if Permissions API is available
      if (!navigator.permissions) {
        return 'prompt'; // Unknown, will prompt on request
      }

      const result = await navigator.permissions.query({ name: 'microphone' as PermissionName });
      return result.state;
    } catch (error) {
      console.warn('Could not check microphone permission:', error);
      return 'prompt';
    }
  }

  /**
   * Request microphone permission without starting recording
   */
  static async requestPermission(): Promise<boolean> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Stop the stream immediately
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (error) {
      console.error('Microphone permission denied:', error);
      return false;
    }
  }

  /**
   * Cleanup resources
   */
  private cleanup(): void {
    // Stop all tracks
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }

    // Clear timeout
    if (this.maxDurationTimeout) {
      clearTimeout(this.maxDurationTimeout);
      this.maxDurationTimeout = null;
    }

    // Note: We don't clear audioChunks here as they're needed for the blob
    // They'll be cleared on next start
  }

  /**
   * Force cleanup and reset
   */
  reset(): void {
    this.cleanup();
    this.mediaRecorder = null;
    this.audioChunks = [];
    this.startTime = 0;
    this.pausedDuration = 0;
    this.lastPauseTime = 0;
  }
}

/**
 * Recording state type
 */
type RecordingState = 'inactive' | 'recording' | 'paused';
