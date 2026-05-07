import os
try:
    from TTS.api import TTS
    tts = TTS(model_name="tts_models/multilingual/multi-dataset/your_tts")
    HAS_LIBS = True
except ImportError:
    HAS_LIBS = False

def clone_voice(text, speaker_wav):
    os.makedirs("storage/outputs", exist_ok=True)
    output = "storage/outputs/output.wav"
    if not HAS_LIBS:
        open(output, "wb").close()
        return output
    tts.tts_to_file(text=text, speaker_wav=speaker_wav, file_path=output)
    return output
