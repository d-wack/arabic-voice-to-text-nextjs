/**
 * STS API Service
 * 
 * Service for communicating with the Egyptian Arabic Speech-to-Text API.
 * Handles audio upload, transcription requests, and result retrieval.
 */

import type {
  TranscriptionResult,
  TranscriptionOptions,
  ApiHealthResponse,
  TranscriptionListResponse,
  ApiError,
} from '../types/voice.types';

export class STSApiService {
  private baseUrl: string;
  private timeout: number;

  constructor(baseUrl: string, timeout: number = 30000) {
    this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
    this.timeout = timeout;
  }

  /**
   * Check API health and availability
   */
  async checkHealth(): Promise<ApiHealthResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw this.createApiError(
          `Health check failed: ${response.status} ${response.statusText}`,
          response.status,
          'server'
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error && error.name === 'TypeError') {
        throw this.createApiError(
          'Cannot connect to STS API server',
          undefined,
          'network',
          error
        );
      }
      throw error;
    }
  }

  /**
   * Transcribe audio file
   */
  async transcribe(
    audioBlob: Blob,
    options: TranscriptionOptions = {}
  ): Promise<TranscriptionResult> {
    const formData = new FormData();
    
    // Determine file extension from blob type or use default
    const extension = this.getExtensionFromMimeType(audioBlob.type) || options.format || 'wav';
    const filename = `recording.${extension}`;
    
    formData.append('audio_file', audioBlob, filename);
    formData.append('method', options.method || 'pipeline');

    // Add method-specific parameters
    if (options.method === 'pipeline' || !options.method) {
      formData.append('chunk_length_s', String(options.chunkLength || 30));
      formData.append('batch_size', String(options.batchSize || 8));
    }

    formData.append('cleanup_after', String(options.cleanupAfter || 3600));

    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const startTime = Date.now();
      
      const response = await fetch(`${this.baseUrl}/transcribe`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `Transcription failed: ${response.status} ${response.statusText}`;
        
        try {
          const errorJson = JSON.parse(errorText);
          if (errorJson.detail) {
            errorMessage = errorJson.detail;
          }
        } catch {
          // Use default error message
        }

        throw this.createApiError(
          errorMessage,
          response.status,
          response.status >= 500 ? 'server' : 'client'
        );
      }

      const result: TranscriptionResult = await response.json();
      
      // Add timestamp if not present
      if (!result.timestamp) {
        result.timestamp = new Date();
      }

      return result;
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw this.createApiError(
            `Transcription request timed out after ${this.timeout}ms`,
            undefined,
            'timeout',
            error
          );
        }
        
        if (error.name === 'TypeError') {
          throw this.createApiError(
            'Network error: Cannot reach STS API server',
            undefined,
            'network',
            error
          );
        }
      }

      throw error;
    }
  }

  /**
   * Get transcription by ID
   */
  async getTranscription(transcriptionId: string): Promise<TranscriptionResult> {
    try {
      const response = await fetch(`${this.baseUrl}/transcription/${transcriptionId}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw this.createApiError(
            `Transcription not found: ${transcriptionId}`,
            404,
            'client'
          );
        }
        
        throw this.createApiError(
          `Failed to fetch transcription: ${response.status} ${response.statusText}`,
          response.status,
          'server'
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error && error.name === 'TypeError') {
        throw this.createApiError(
          'Network error: Cannot reach STS API server',
          undefined,
          'network',
          error
        );
      }
      throw error;
    }
  }

  /**
   * List all transcriptions
   */
  async listTranscriptions(): Promise<TranscriptionListResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/transcriptions`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw this.createApiError(
          `Failed to list transcriptions: ${response.status} ${response.statusText}`,
          response.status,
          'server'
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error && error.name === 'TypeError') {
        throw this.createApiError(
          'Network error: Cannot reach STS API server',
          undefined,
          'network',
          error
        );
      }
      throw error;
    }
  }

  /**
   * Delete transcription by ID
   */
  async deleteTranscription(transcriptionId: string): Promise<{ success: boolean }> {
    try {
      const response = await fetch(`${this.baseUrl}/transcription/${transcriptionId}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw this.createApiError(
            `Transcription not found: ${transcriptionId}`,
            404,
            'client'
          );
        }
        
        throw this.createApiError(
          `Failed to delete transcription: ${response.status} ${response.statusText}`,
          response.status,
          'server'
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error && error.name === 'TypeError') {
        throw this.createApiError(
          'Network error: Cannot reach STS API server',
          undefined,
          'network',
          error
        );
      }
      throw error;
    }
  }

  /**
   * Trigger manual cleanup of old files
   */
  async triggerCleanup(): Promise<{ success: boolean; message?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/cleanup`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw this.createApiError(
          `Cleanup failed: ${response.status} ${response.statusText}`,
          response.status,
          'server'
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error && error.name === 'TypeError') {
        throw this.createApiError(
          'Network error: Cannot reach STS API server',
          undefined,
          'network',
          error
        );
      }
      throw error;
    }
  }

  /**
   * Get file extension from MIME type
   */
  private getExtensionFromMimeType(mimeType: string): string | null {
    const mimeToExt: Record<string, string> = {
      'audio/wav': 'wav',
      'audio/wave': 'wav',
      'audio/x-wav': 'wav',
      'audio/webm': 'webm',
      'audio/webm;codecs=opus': 'webm',
      'audio/ogg': 'ogg',
      'audio/ogg;codecs=opus': 'ogg',
      'audio/mp3': 'mp3',
      'audio/mpeg': 'mp3',
      'audio/mp4': 'm4a',
      'audio/x-m4a': 'm4a',
      'audio/flac': 'flac',
    };

    return mimeToExt[mimeType] || null;
  }

  /**
   * Create a standardized API error
   */
  private createApiError(
    message: string,
    status?: number,
    type: ApiError['type'] = 'server',
    originalError?: Error
  ): ApiError {
    return {
      message,
      status,
      type,
      timestamp: new Date(),
      originalError,
    };
  }

  /**
   * Set new base URL
   */
  setBaseUrl(baseUrl: string): void {
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  /**
   * Set new timeout
   */
  setTimeout(timeout: number): void {
    this.timeout = timeout;
  }

  /**
   * Get current base URL
   */
  getBaseUrl(): string {
    return this.baseUrl;
  }

  /**
   * Get current timeout
   */
  getTimeout(): number {
    return this.timeout;
  }
}
