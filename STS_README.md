# 🎤 Egyptian Arabic Speech-to-Text (STS) System

A GPU-accelerated Speech-to-Text system specifically fine-tuned for **Egyptian Arabic dialect**, using Whisper technology with specialized training on Egyptian Arabic data.

## 🌟 **Features**

- ✅ **Specialized Egyptian Arabic Model**: Fine-tuned Whisper model for optimal Egyptian dialect recognition
- ✅ **GPU Acceleration**: CUDA support for fast transcription  
- ✅ **Multiple Input Formats**: WAV, MP3, FLAC, M4A, OGG
- ✅ **REST API**: Complete FastAPI server for integration
- ✅ **Batch Processing**: Handle multiple audio files efficiently
- ✅ **Real-time Capable**: Support for live audio transcription
- ✅ **Two Processing Methods**: Pipeline (simple) and Direct (advanced control)

## 📁 **System Structure**

```
LanguageTraining/STS/
├── sts                          # Main launcher script
├── egyptian_arabic_asr.py       # Core ASR engine
├── sts_api.py                   # FastAPI server
├── test_sts_api.py              # API test client
├── compare_methods.py           # Pipeline vs Direct comparison tool
├── method_comparison_results.md # Detailed comparison analysis
├── temp_uploads/                # Temporary audio uploads
├── transcriptions/              # Transcription results
└── README.md                    # This file
```

## 🚀 **Quick Start**

### **1. Test the System**
```bash
# Run demo with model download and testing
./sts demo
```

### **2. Transcribe Audio File**
```bash
# Transcribe a single audio file
./sts transcribe your_arabic_audio.wav
```

### **3. Start API Server**
```bash
# Start the REST API server on port 8001
./sts api
```

### **4. Test API**
```bash
# Test API functionality
./sts test_api
```

## 🎯 **Model Details**

- **Base Model**: `openai/whisper-small`
- **Specialized Model**: `MAdel121/whisper-small-egyptian-arabic`
- **Language**: Arabic (`ar`)
- **Dialect**: Egyptian Arabic (Masri/المصري)
- **Training Data**: Cleaned Egyptian Arabic speech dataset
- **Architecture**: Transformer-based encoder-decoder
- **Parameters**: ~244M parameters

## 🔧 **Usage Examples**

### **Command Line Interface**

```bash
# Show help
./sts help

# Run demo
./sts demo

# Transcribe audio file
./sts transcribe recording.wav

# Compare pipeline vs direct methods
./sts compare recording.wav

# Start API server
./sts api

# Test API client
./sts test_api
```

### **Python API**

```python
from egyptian_arabic_asr import EgyptianArabicASR

# Initialize ASR system
asr = EgyptianArabicASR()

# Transcribe audio file
result = asr.transcribe_file("arabic_speech.wav")
print("Transcription:", result["text"])

# Get model information
info = asr.get_model_info()
print("Model:", info["model_name"])
print("Dialect:", info["dialect"])
```

### **REST API**

#### **Check Status**
```bash
curl "http://localhost:8001/"
```

#### **Transcribe Audio**
```bash
curl -X POST "http://localhost:8001/transcribe" \
  -F "audio_file=@arabic_speech.wav" \
  -F "method=pipeline" \
  -F "chunk_length_s=30" \
  -F "batch_size=8"
```

#### **Get Transcription by ID**
```bash
curl "http://localhost:8001/transcription/{transcription_id}"
```

#### **List All Transcriptions**
```bash
curl "http://localhost:8001/transcriptions"
```

#### **Delete Transcription**
```bash
curl -X DELETE "http://localhost:8001/transcription/{transcription_id}"
```

## 📊 **API Endpoints**

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Server status and health check |
| `POST` | `/transcribe` | Upload and transcribe audio file |
| `GET` | `/transcription/{id}` | Get transcription result by ID |
| `DELETE` | `/transcription/{id}` | Delete transcription by ID |
| `GET` | `/transcriptions` | List all transcriptions |
| `POST` | `/cleanup` | Manual cleanup of old files |

## 🔀 **Two Processing Methods**

### **Pipeline Method**
- ✅ **Automatic chunking** for long audio files
- ✅ **Timestamps** provided for each chunk
- ✅ **Memory optimized** for large files
- ✅ **Batch processing** support
- 🟡 **Slower** due to processing overhead
- 💡 **Best for**: Production apps, long audio, when timestamps needed

### **Direct Method** 
- ✅ **Faster processing** (10-12x speed improvement)
- ✅ **Full control** over model parameters
- ✅ **Direct model access** for customization
- ❌ **No timestamps** or chunking
- ❌ **Memory intensive** for long audio
- 💡 **Best for**: Short audio clips, real-time apps, experimentation

### **Method Comparison Tool**
```bash
# Compare both methods on the same audio file
./sts compare your_audio.wav
```

This tool will show you:
- Processing time differences
- Transcription accuracy comparison  
- Memory usage analysis
- Feature comparison table
- Recommendations for your use case

## ⚙️ **Configuration**

### **Processing Parameters**

- **`method`**: `"pipeline"` (robust) or `"direct"` (fast)
- **`chunk_length_s`**: Audio chunk size in seconds (default: 30)
- **`batch_size`**: Processing batch size (default: 8)
- **`cleanup_after`**: File cleanup time in seconds (default: 3600)

### **Model Parameters**

The model uses these default settings:
- **Temperature**: 0.1 (deterministic)
- **Max Length**: 448 tokens
- **Beam Size**: 1 (greedy decoding)
- **Language**: Arabic (`ar`)
- **Task**: Transcribe

## 🎯 **Audio Requirements**

### **Supported Formats**
- **WAV** (recommended)
- **MP3** 
- **FLAC**
- **M4A**
- **OGG**

### **Quality Guidelines**
- ✅ **Clear speech**: Minimal background noise
- ✅ **Egyptian Arabic**: Best performance with Egyptian dialect
- ✅ **Duration**: 1 second to 30+ minutes
- ✅ **Sample Rate**: Any (auto-converted to 16kHz)
- ✅ **Channels**: Mono or stereo (auto-converted to mono)

### **Performance Tips**
- **Shorter chunks** (10-30s) process faster
- **Clear audio** gives better accuracy
- **Egyptian dialect** speakers work best
- **GPU acceleration** provides 5-10x speedup

## 🔍 **Troubleshooting**

### **Model Loading Issues**
```bash
# Check if dependencies are installed
pip install transformers torch torchaudio ffmpeg-python

# Test model download
./sts demo
```

### **Audio Processing Issues**
```bash
# Check audio file format
file your_audio.wav

# Test with different format
ffmpeg -i input.mp3 -ar 16000 -ac 1 output.wav
```

### **GPU Issues**
```bash
# Check CUDA availability
python -c "import torch; print(torch.cuda.is_available())"

# Check GPU memory
nvidia-smi
```

### **API Connection Issues**
```bash
# Check if API server is running
curl "http://localhost:8001/"

# Start API server
./sts api

# Test with different port
curl "http://localhost:8001/"
```

## 📈 **Performance Benchmarks**

| Hardware | Processing Speed | Real-time Factor |
|----------|------------------|------------------|
| RTX 4060 Laptop GPU | ~30s audio in 3s | ~10x realtime |
| CPU Only (Intel i7) | ~30s audio in 45s | ~0.7x realtime |
| RTX 3080 | ~30s audio in 2s | ~15x realtime |

*Performance varies with audio length, quality, and system specifications.*

## 🔗 **Integration Examples**

### **With TTS System**
```python
# Complete speech processing pipeline
from sys import path
path.append('../TTS')
from egyptian_arabic_asr import EgyptianArabicASR
from change_voice import VoiceChanger

# Transcribe speech to text
asr = EgyptianArabicASR()
transcription = asr.transcribe_file("input_speech.wav")
text = transcription["text"]

# Generate speech from text
tts = VoiceChanger()
tts.text_to_speech(text, "output_speech.wav")
```

### **Batch Processing**
```python
import os
from pathlib import Path

asr = EgyptianArabicASR()

# Process all audio files in directory
audio_dir = Path("audio_files/")
for audio_file in audio_dir.glob("*.wav"):
    result = asr.transcribe_file(audio_file)
    
    # Save transcription
    txt_file = audio_file.with_suffix(".txt")
    with open(txt_file, "w", encoding="utf-8") as f:
        f.write(result["text"])
    
    print(f"✅ Processed: {audio_file.name}")
```

## 🆘 **Support**

### **Common Issues**

**"Model not found" error:**
- First run downloads the model automatically
- Ensure internet connection for initial setup
- Check disk space (~1GB required)

**"CUDA out of memory" error:**
- Reduce `batch_size` parameter
- Use shorter audio chunks
- Close other GPU applications

**Poor transcription quality:**
- Ensure audio is in Egyptian Arabic dialect
- Check for background noise
- Try different audio formats

**API server won't start:**
- Check if port 8001 is available
- Verify Python environment is active
- Look for error messages in console

### **Getting Help**

1. **Check logs**: Look at console output for error messages
2. **Test with demo**: `./sts demo` to verify setup
3. **Verify audio**: Test with known good Egyptian Arabic audio
4. **Check resources**: Ensure sufficient GPU/RAM available

## 🔄 **Updates and Maintenance**

### **Model Updates**
The system automatically downloads the latest model version on first run. To update:

```bash
# Clear model cache (if needed)
rm -rf ~/.cache/huggingface/transformers/models--MAdel121--whisper-small-egyptian-arabic/

# Run demo to download fresh model
./sts demo
```

### **Regular Maintenance**
```bash
# Clean up old transcription files
./sts test_api
# Choose option 6 for cleanup

# Or via API
curl -X POST "http://localhost:8001/cleanup"
```

## 🎉 **You're Ready!**

Your Egyptian Arabic Speech-to-Text system is now set up and ready to use:

1. ✅ **Model**: Whisper fine-tuned for Egyptian Arabic
2. ✅ **APIs**: Both CLI and REST interfaces available  
3. ✅ **GPU**: Accelerated processing on CUDA
4. ✅ **Integration**: Ready to combine with TTS system
5. ✅ **Production**: Scalable API server included

**Start transcribing Egyptian Arabic speech now!** 🚀