/**
 * Transcription Display Component
 * 
 * Displays transcription results with edit, copy, and insert capabilities.
 */

'use client';

import { useState, useRef, useEffect } from 'react';
import type { TranscriptionResult } from '../types/voice.types';

export interface TranscriptionDisplayProps {
  /** Transcription result to display */
  result: TranscriptionResult | null;
  
  /** Whether to allow editing the transcription */
  allowEdit?: boolean;
  
  /** Callback when transcription is edited */
  onEdit?: (newText: string) => void;
  
  /** Callback when copy button is clicked */
  onCopy?: (text: string) => void;
  
  /** Callback when insert button is clicked */
  onInsert?: (text: string) => void;
  
  /** Callback when clear button is clicked */
  onClear?: () => void;
  
  /** Custom className */
  className?: string;
  
  /** Direction for text display */
  direction?: 'ltr' | 'rtl';
}

const TranscriptionDisplay: React.FC<TranscriptionDisplayProps> = ({
  result,
  allowEdit = true,
  onEdit,
  onCopy,
  onInsert,
  onClear,
  className = '',
  direction = 'rtl',
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState('');
  const [showCopyFeedback, setShowCopyFeedback] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (result) {
      setEditedText(result.text);
      setIsEditing(false);
    }
  }, [result]);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(
        textareaRef.current.value.length,
        textareaRef.current.value.length
      );
    }
  }, [isEditing]);

  const handleEdit = () => {
    if (isEditing) {
      // Save changes
      onEdit?.(editedText);
      setIsEditing(false);
    } else {
      // Start editing
      setIsEditing(true);
    }
  };

  const handleCancel = () => {
    setEditedText(result?.text || '');
    setIsEditing(false);
  };

  const handleCopy = async () => {
    const textToCopy = isEditing ? editedText : (result?.text || '');
    
    try {
      await navigator.clipboard.writeText(textToCopy);
      onCopy?.(textToCopy);
      
      // Show feedback
      setShowCopyFeedback(true);
      setTimeout(() => setShowCopyFeedback(false), 2000);
    } catch (error) {
      console.error('Failed to copy text:', error);
    }
  };

  const handleInsert = () => {
    const textToInsert = isEditing ? editedText : (result?.text || '');
    onInsert?.(textToInsert);
  };

  const handleClear = () => {
    setEditedText('');
    setIsEditing(false);
    onClear?.();
  };

  if (!result || !result.text) {
    return (
      <div className={`flex items-center justify-center p-8 border-2 border-dashed border-gray-300 rounded-lg ${className}`}>
        <p className="text-gray-500 text-sm">
          No transcription yet. Record audio to see results here.
        </p>
      </div>
    );
  }

  const displayText = isEditing ? editedText : result.text;

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {/* Text Display/Editor */}
      <div className="relative">
        {isEditing ? (
          <textarea
            ref={textareaRef}
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            dir={direction}
            className={`w-full min-h-[120px] p-4 border-2 border-blue-500 rounded-lg resize-y
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              ${direction === 'rtl' ? 'text-right' : 'text-left'}
              font-arabic text-lg leading-relaxed`}
            placeholder="Edit transcription..."
          />
        ) : (
          <div
            dir={direction}
            className={`w-full min-h-[120px] p-4 border border-gray-300 rounded-lg
              bg-gray-50 whitespace-pre-wrap break-words
              ${direction === 'rtl' ? 'text-right' : 'text-left'}
              font-arabic text-lg leading-relaxed`}
          >
            {displayText}
          </div>
        )}
      </div>

      {/* Metadata */}
      <div className="flex flex-wrap gap-3 text-xs text-gray-600">
        {result.duration && (
          <span>⏱️ {result.duration.toFixed(1)}s</span>
        )}
        {result.language && (
          <span>🌐 {result.language}</span>
        )}
        {result.dialect && (
          <span>�️ {result.dialect}</span>
        )}
        {result.method && (
          <span>⚙️ {result.method}</span>
        )}
        {result.timestamp && (
          <span>🕐 {new Date(result.timestamp).toLocaleTimeString()}</span>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2">
        {allowEdit && (
          <>
            {isEditing ? (
              <>
                <button
                  onClick={handleEdit}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600
                    transition-colors text-sm font-medium"
                >
                  ✓ Save
                </button>
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400
                    transition-colors text-sm font-medium"
                >
                  ✕ Cancel
                </button>
              </>
            ) : (
              <button
                onClick={handleEdit}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300
                  transition-colors text-sm font-medium"
              >
                ✏️ Edit
              </button>
            )}
          </>
        )}

        <button
          onClick={handleCopy}
          className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium
            ${showCopyFeedback 
              ? 'bg-green-500 text-white' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          disabled={showCopyFeedback}
        >
          {showCopyFeedback ? '✓ Copied!' : '📋 Copy'}
        </button>

        {onInsert && (
          <button
            onClick={handleInsert}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600
              transition-colors text-sm font-medium"
          >
            ➜ Insert
          </button>
        )}

        <button
          onClick={handleClear}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600
            transition-colors text-sm font-medium ml-auto"
        >
          🗑️ Clear
        </button>
      </div>
    </div>
  );
};

export default TranscriptionDisplay;
