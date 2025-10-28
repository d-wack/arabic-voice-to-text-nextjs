/**
 * Basic Example - Simple standalone usage
 * 
 * This example shows the most basic usage of the ArabicVoiceToText component.
 */

'use client';

import { ArabicVoiceToText } from '../index';
import type { VoiceCallbacks } from '../../types/voice.types';

export default function BasicExample() {
  const callbacks: VoiceCallbacks = {
    onRecordingStart: (metadata) => {
      console.log('Recording started:', metadata);
    },
    onRecordingStop: (duration, audioBlob) => {
      console.log(`Recording stopped: ${duration}s, ${audioBlob.size} bytes`);
    },
    onTranscriptionComplete: (result) => {
      console.log('Transcription:', result.text);
      console.log('Full result:', result);
    },
    onApiError: (error) => {
      console.error('API Error:', error);
    },
  };

  return (
    <div className="container mx-auto p-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-4">Arabic Voice-to-Text</h1>
      <p className="text-gray-600 mb-8">
        Click the microphone button and speak in Arabic to see the transcription.
      </p>
      
      <ArabicVoiceToText
        apiEndpoint="http://192.168.4.54:8000"
        method="pipeline"
        maxDuration={60}
        callbacks={callbacks}
      />
    </div>
  );
}
