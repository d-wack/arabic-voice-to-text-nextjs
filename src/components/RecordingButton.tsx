/**
 * Recording Button Component
 * 
 * Button that controls audio recording with visual feedback for different states.
 */

'use client';

import { useState, useEffect } from 'react';

export interface RecordingButtonProps {
  /** Current recording status */
  status: 'idle' | 'requesting' | 'recording' | 'paused' | 'processing';
  
  /** Recording duration in seconds */
  duration?: number;
  
  /** Maximum duration in seconds */
  maxDuration?: number;
  
  /** Called when record button is clicked */
  onRecord?: () => void;
  
  /** Called when stop button is clicked */
  onStop?: () => void;
  
  /** Called when pause button is clicked */
  onPause?: () => void;
  
  /** Called when resume button is clicked */
  onResume?: () => void;
  
  /** Show timer display */
  showTimer?: boolean;
  
  /** Disabled state */
  disabled?: boolean;
  
  /** Custom className */
  className?: string;
}

const RecordingButton: React.FC<RecordingButtonProps> = ({
  status,
  duration = 0,
  maxDuration,
  onRecord,
  onStop,
  onPause,
  onResume,
  showTimer = true,
  disabled = false,
  className = '',
}) => {
  const [animationKey, setAnimationKey] = useState(0);

  // Trigger animation when status changes
  useEffect(() => {
    setAnimationKey(prev => prev + 1);
  }, [status]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getButtonContent = () => {
    switch (status) {
      case 'idle':
        return (
          <>
            <div className="w-5 h-5 bg-red-500 rounded-full" />
            <span className="text-sm font-medium">Record</span>
          </>
        );
      
      case 'requesting':
        return (
          <>
            <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-medium">Requesting...</span>
          </>
        );
      
      case 'recording':
        return (
          <>
            <div 
              key={animationKey}
              className="w-5 h-5 bg-red-500 rounded-full animate-recording"
            />
            <span className="text-sm font-medium">Recording</span>
            {showTimer && duration > 0 && (
              <span className="text-xs text-gray-600 ml-1">
                {formatTime(duration)}
                {maxDuration && ` / ${formatTime(maxDuration)}`}
              </span>
            )}
          </>
        );
      
      case 'paused':
        return (
          <>
            <div className="flex gap-0.5">
              <div className="w-1.5 h-5 bg-yellow-500 rounded-sm" />
              <div className="w-1.5 h-5 bg-yellow-500 rounded-sm" />
            </div>
            <span className="text-sm font-medium">Paused</span>
            {showTimer && duration > 0 && (
              <span className="text-xs text-gray-600 ml-1">{formatTime(duration)}</span>
            )}
          </>
        );
      
      case 'processing':
        return (
          <>
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-medium">Processing...</span>
          </>
        );
    }
  };

  const handleClick = () => {
    if (disabled) return;

    switch (status) {
      case 'idle':
        onRecord?.();
        break;
      case 'recording':
        onStop?.();
        break;
      case 'paused':
        onResume?.();
        break;
      // requesting and processing states don't respond to clicks
    }
  };

  const getButtonClasses = () => {
    const baseClasses = 'flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all duration-200';
    
    if (disabled) {
      return `${baseClasses} bg-gray-200 text-gray-400 cursor-not-allowed`;
    }

    switch (status) {
      case 'idle':
        return `${baseClasses} bg-white border-2 border-gray-300 hover:border-red-500 hover:bg-red-50 text-gray-700 cursor-pointer`;
      
      case 'requesting':
        return `${baseClasses} bg-gray-100 text-gray-600 cursor-wait`;
      
      case 'recording':
        return `${baseClasses} bg-red-50 border-2 border-red-500 text-red-700 cursor-pointer hover:bg-red-100`;
      
      case 'paused':
        return `${baseClasses} bg-yellow-50 border-2 border-yellow-500 text-yellow-700 cursor-pointer hover:bg-yellow-100`;
      
      case 'processing':
        return `${baseClasses} bg-blue-50 border-2 border-blue-500 text-blue-700 cursor-wait`;
    }
  };

  // Show warning if approaching max duration
  const isNearMax = maxDuration && duration >= maxDuration * 0.9;

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <button
        onClick={handleClick}
        disabled={disabled || status === 'requesting' || status === 'processing'}
        className={getButtonClasses()}
        aria-label={`Recording button - ${status}`}
        aria-pressed={status === 'recording'}
      >
        {getButtonContent()}
      </button>

      {/* Control buttons for pause/resume/stop */}
      {(status === 'recording' || status === 'paused') && (
        <div className="flex gap-2">
          {status === 'recording' && onPause && (
            <button
              onClick={onPause}
              className="px-4 py-2 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors"
              aria-label="Pause recording"
            >
              Pause
            </button>
          )}
          
          <button
            onClick={onStop}
            className="px-4 py-2 text-sm bg-white border border-red-300 text-red-600 rounded hover:bg-red-50 transition-colors"
            aria-label="Stop recording"
          >
            Stop
          </button>
        </div>
      )}

      {/* Warning for near max duration */}
      {isNearMax && (
        <p className="text-xs text-amber-600 animate-pulse">
          Approaching maximum duration
        </p>
      )}
    </div>
  );
};

export default RecordingButton;
