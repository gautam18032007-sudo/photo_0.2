import os

def _has_libs():
    try:
        import librosa
        import noisereduce as nr
        import soundfile as sf
        return True, librosa, nr, sf
    except ImportError:
        return False, None, None, None

def enhance_audio(input_path, output_path=None):
    if output_path is None:
        output_path = input_path.replace("uploads", "outputs")
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    has, librosa, nr, sf = _has_libs()
    if not has:
        open(output_path, "wb").close()
        return output_path
    y, sr = librosa.load(input_path)
    reduced = nr.reduce_noise(y=y, sr=sr)
    sf.write(output_path, reduced, sr)
    return output_path
