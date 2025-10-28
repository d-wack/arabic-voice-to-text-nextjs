# Quick Start Guide

## Installation

```bash
npm install @dwack1234/arabic-voice-to-text-nextjs
```

## Basic Setup (Next.js App Router)

### 1. Create a page component

```tsx
// app/voice/page.tsx
'use client';

import { ArabicVoiceToText } from '@dwack1234/arabic-voice-to-text-nextjs';
import '@dwack1234/arabic-voice-to-text-nextjs/dist/package.css';

export default function VoicePage() {
  return (
    <main className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">Arabic Voice-to-Text</h1>
      
      <ArabicVoiceToText
        apiEndpoint="http://192.168.4.54:8001"
        callbacks={{
          onTranscriptionComplete: (result) => {
            console.log('Transcription:', result.text);
          },
        }}
      />
    </main>
  );
}
```

### 2. That's it!

Visit `http://localhost:3000/voice` and start recording.

## Form Integration

```tsx
'use client';

import { useState } from 'react';
import { ArabicVoiceToText } from '@dwack1234/arabic-voice-to-text-nextjs';
import '@dwack1234/arabic-voice-to-text-nextjs/dist/package.css';

export default function ContactForm() {
  const [message, setMessage] = useState('');
  
  return (
    <form>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className="w-full p-4 border rounded-lg mb-4"
        rows={5}
        placeholder="Type or speak your message..."
      />
      
      <ArabicVoiceToText
        apiEndpoint="http://192.168.4.54:8001"
        onInsertText={(text) => {
          // Append transcribed text to textarea
          setMessage(prev => prev + (prev ? ' ' : '') + text);
        }}
      />
      
      <button type="submit" className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg">
        Submit
      </button>
    </form>
  );
}
```

## All Callbacks

```tsx
<ArabicVoiceToText
  apiEndpoint="http://192.168.4.54:8001"
  method="pipeline"
  maxDuration={60}
  callbacks={{
    // Recording events
    onRecordingStart: (metadata) => {
      console.log('Recording started');
    },
    onRecordingStop: (duration, audioBlob) => {
      console.log(`Recorded ${duration} seconds`);
    },
    onRecordingPause: (currentTime) => {
      console.log(`Paused at ${currentTime}s`);
    },
    onRecordingResume: (currentTime) => {
      console.log(`Resumed at ${currentTime}s`);
    },
    onRecordingError: (error) => {
      console.error('Recording error:', error);
    },
    
    // Transcription events
    onTranscriptionStart: (audioBlob) => {
      console.log('Starting transcription...');
    },
    onTranscriptionProgress: (progress) => {
      console.log(`Progress: ${progress}%`);
    },
    onTranscriptionComplete: (result) => {
      console.log('Transcription complete:', result.text);
    },
    onTranscriptionError: (error) => {
      console.error('Transcription error:', error);
    },
    
    // Text events
    onTextChange: (newText, source) => {
      console.log('Text changed:', newText);
    },
    onTextInsert: (text, targetField) => {
      console.log('Insert text:', text);
    },
    
    // API events
    onApiRequest: (requestData) => {
      console.log('API request:', requestData);
    },
    onApiResponse: (responseData) => {
      console.log('API response:', responseData);
    },
    onApiError: (error) => {
      console.error('API error:', error);
    },
    
    // Permission events
    onMicrophonePermissionGranted: () => {
      console.log('Mic permission granted');
    },
    onMicrophonePermissionDenied: (error) => {
      console.error('Mic permission denied');
    },
    
    // Status events
    onStatusChange: (status) => {
      console.log('Status:', status);
    },
  }}
/>
```

## Props Reference

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `apiEndpoint` | string | `http://192.168.4.54:8001` | STS API URL |
| `method` | 'pipeline' \| 'direct' | 'pipeline' | Processing method |
| `maxDuration` | number | 60 | Max recording seconds |
| `audioFormat` | string | 'audio/webm' | Audio format |
| `sampleRate` | number | 16000 | Sample rate (Hz) |
| `showTimer` | boolean | true | Show timer |
| `allowEdit` | boolean | true | Allow editing |
| `direction` | 'ltr' \| 'rtl' | 'rtl' | Text direction |
| `enableSounds` | boolean | true | Sound effects |
| `callbacks` | VoiceCallbacks | {} | Event callbacks |
| `className` | string | '' | Custom CSS class |
| `onInsertText` | function | - | Insert text handler |

## Browser Requirements

- Chrome 49+
- Firefox 25+
- Safari 14.1+
- Edge 79+
- HTTPS (or localhost)

## Troubleshooting

### Microphone permission denied
```tsx
<ArabicVoiceToText
  callbacks={{
    onMicrophonePermissionDenied: (error) => {
      alert('Please allow microphone access in your browser settings');
    },
  }}
/>
```

### API connection error
```tsx
<ArabicVoiceToText
  callbacks={{
    onApiError: (error) => {
      if (error.type === 'network') {
        alert('Cannot connect to STS API. Check if the server is running.');
      }
    },
  }}
/>
```

### Custom API endpoint
```tsx
<ArabicVoiceToText
  apiEndpoint="https://your-api.example.com"
/>
```

## Next Steps

1. Read the [full documentation](./README.md)
2. Check [component examples](./src/components/examples/)
3. Review [type definitions](./src/types/voice.types.ts)
4. See [implementation guide](./SOLUTION.md)

---

**Need help?** Open an issue on GitHub or contact support@example.com
