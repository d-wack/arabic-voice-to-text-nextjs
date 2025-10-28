/**
 * Status Indicator Component
 * 
 * Displays the current status of the voice-to-text component with visual feedback.
 */

'use client';

import type { VoiceToTextStatus } from '../types/voice.types';

export interface StatusIndicatorProps {
  /** Current status */
  status: VoiceToTextStatus;
  
  /** Optional error message */
  errorMessage?: string;
  
  /** Progress percentage (0-100) for processing state */
  progress?: number;
  
  /** Custom className */
  className?: string;
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  errorMessage,
  progress,
  className = '',
}) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'idle':
        return {
          icon: '🎤',
          text: 'Ready to record',
          bgColor: 'bg-gray-100',
          textColor: 'text-gray-700',
          borderColor: 'border-gray-300',
        };
      
      case 'requesting':
        return {
          icon: '🔐',
          text: 'Requesting microphone permission...',
          bgColor: 'bg-blue-50',
          textColor: 'text-blue-700',
          borderColor: 'border-blue-300',
        };
      
      case 'recording':
        return {
          icon: '🔴',
          text: 'Recording audio...',
          bgColor: 'bg-red-50',
          textColor: 'text-red-700',
          borderColor: 'border-red-300',
          animate: true,
        };
      
      case 'paused':
        return {
          icon: '⏸️',
          text: 'Recording paused',
          bgColor: 'bg-yellow-50',
          textColor: 'text-yellow-700',
          borderColor: 'border-yellow-300',
        };
      
      case 'processing':
        return {
          icon: '⚙️',
          text: 'Transcribing audio...',
          bgColor: 'bg-blue-50',
          textColor: 'text-blue-700',
          borderColor: 'border-blue-300',
          showProgress: true,
        };
      
      case 'complete':
        return {
          icon: '✅',
          text: 'Transcription complete',
          bgColor: 'bg-green-50',
          textColor: 'text-green-700',
          borderColor: 'border-green-300',
        };
      
      case 'error':
        return {
          icon: '❌',
          text: errorMessage || 'An error occurred',
          bgColor: 'bg-red-50',
          textColor: 'text-red-700',
          borderColor: 'border-red-300',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${config.bgColor} ${config.borderColor} ${
          config.animate ? 'animate-pulse-slow' : ''
        }`}
      >
        <span className="text-2xl" role="img" aria-label={`Status: ${status}`}>
          {config.icon}
        </span>
        <span className={`text-sm font-medium ${config.textColor}`}>
          {config.text}
        </span>
      </div>

      {/* Progress bar for processing state */}
      {config.showProgress && typeof progress === 'number' && (
        <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
          <div
            className="bg-blue-500 h-full transition-all duration-300 ease-out"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
      )}

      {/* Error message details */}
      {status === 'error' && errorMessage && (
        <div className="text-xs text-red-600 px-4">
          {errorMessage}
        </div>
      )}
    </div>
  );
};

export default StatusIndicator;
