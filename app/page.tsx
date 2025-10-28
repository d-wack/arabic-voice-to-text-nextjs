/**
 * Arabic Voice-to-Text Demo Page
 * 
 * Live demo of the component with all features
 */

'use client';

import { useState } from 'react';
import ArabicVoiceToText from '../src/components/ArabicVoiceToText';
import type { VoiceCallbacks, TranscriptionResult } from '../src/types/voice.types';

export default function DemoPage() {
  const [logs, setLogs] = useState<string[]>([]);
  const [savedTranscriptions, setSavedTranscriptions] = useState<TranscriptionResult[]>([]);
  
  const addLog = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    const emoji = type === 'success' ? '✅' : type === 'error' ? '❌' : '📝';
    setLogs(prev => [`${emoji} [${timestamp}] ${message}`, ...prev].slice(0, 20));
  };
  
  const callbacks: VoiceCallbacks = {
    onRecordingStart: (metadata) => {
      addLog(`Recording started - ${metadata.sampleRate}Hz, ${metadata.audioFormat}`, 'info');
    },
    onRecordingStop: (duration, audioBlob) => {
      addLog(`Recording stopped - ${duration.toFixed(1)}s, ${(audioBlob.size / 1024).toFixed(1)}KB`, 'success');
    },
    onRecordingPause: (currentTime) => {
      addLog(`Paused at ${currentTime.toFixed(1)}s`, 'info');
    },
    onRecordingResume: (currentTime) => {
      addLog(`Resumed at ${currentTime.toFixed(1)}s`, 'info');
    },
    onRecordingError: (error) => {
      addLog(`Recording error: ${error.message}`, 'error');
    },
    onTranscriptionStart: (audioBlob) => {
      addLog(`Transcription started - ${(audioBlob.size / 1024).toFixed(1)}KB`, 'info');
    },
    onTranscriptionComplete: (result) => {
      addLog(`✨ "${result.text}" (${result.language}, ${result.dialect})`, 'success');
      setSavedTranscriptions(prev => [result, ...prev].slice(0, 5));
    },
    onTranscriptionError: (error) => {
      addLog(`Transcription error: ${error.message}`, 'error');
    },
    onApiError: (error) => {
      addLog(`API error: ${error.message} (${error.type})`, 'error');
    },
    onMicrophonePermissionGranted: () => {
      addLog('🎤 Microphone permission granted', 'success');
    },
    onMicrophonePermissionDenied: (error) => {
      addLog(`🚫 Microphone permission denied: ${error.message}`, 'error');
    },
    onStatusChange: (status) => {
      addLog(`Status: ${status}`, 'info');
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            🎤 Arabic Voice-to-Text Demo
          </h1>
          <p className="text-gray-600">
            Egyptian Arabic Speech-to-Text Component
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Demo */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-4">Live Demo</h2>
              <p className="text-gray-600 mb-6">
                Click the microphone button below and speak in Arabic. The component will record your voice and send it to the STS API for transcription.
              </p>
              
              <ArabicVoiceToText
                apiEndpoint="http://192.168.4.54:8001"
                method="pipeline"
                maxDuration={60}
                callbacks={callbacks}
              />
            </div>

            {/* Transcription History */}
            {savedTranscriptions.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
                <h2 className="text-2xl font-bold mb-4">📚 Recent Transcriptions</h2>
                <div className="space-y-3">
                  {savedTranscriptions.map((trans, i) => (
                    <div key={i} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-lg mb-2 font-arabic" dir="rtl">
                        {trans.text}
                      </p>
                      <div className="flex items-center gap-3 text-sm text-gray-500">
                        <span>⏱️ {trans.duration.toFixed(1)}s</span>
                        <span>•</span>
                        <span>🌐 {trans.language}</span>
                        <span>•</span>
                        <span>🗣️ {trans.dialect}</span>
                        <span>•</span>
                        <span>⚙️ {trans.method}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Event Log */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">📋 Event Log</h2>
                <button
                  onClick={() => setLogs([])}
                  className="text-sm px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                >
                  Clear
                </button>
              </div>
              
              <div className="space-y-1 max-h-[600px] overflow-y-auto text-xs font-mono bg-gray-50 p-3 rounded-lg">
                {logs.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <p className="mb-2">No events yet</p>
                    <p className="text-xs">Start recording to see logs</p>
                  </div>
                ) : (
                  logs.map((log, i) => (
                    <div
                      key={i}
                      className={`p-2 rounded text-xs ${
                        log.includes('✅') || log.includes('✨') ? 'bg-green-50 text-green-700' :
                        log.includes('❌') || log.includes('🚫') ? 'bg-red-50 text-red-700' :
                        'bg-blue-50 text-blue-700'
                      }`}
                    >
                      {log}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold mb-2">🎙️ Audio Recording</h3>
            <p className="text-sm text-gray-600">
              Uses MediaRecorder API to capture audio directly from your browser. Supports pause/resume and auto-stop.
            </p>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold mb-2">🇪🇬 Egyptian Arabic</h3>
            <p className="text-sm text-gray-600">
              Optimized for Egyptian Arabic dialect using the STS API at http://192.168.4.54:8001
            </p>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-bold mb-2">⚡ Two Methods</h3>
            <p className="text-sm text-gray-600">
              Pipeline method for long audio (chunked processing) or Direct method for short clips.
            </p>
          </div>
        </div>

        {/* Requirements */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mt-8">
          <h3 className="text-lg font-bold mb-2 text-yellow-900">⚠️ Requirements</h3>
          <ul className="text-sm text-yellow-800 space-y-1">
            <li>• Microphone permission (will be requested on first recording)</li>
            <li>• HTTPS or localhost (required for MediaRecorder API)</li>
            <li>• STS API must be running at http://192.168.4.54:8001</li>
            <li>• Modern browser (Chrome 49+, Firefox 25+, Safari 14.1+)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
