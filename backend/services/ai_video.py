import os
import subprocess

def process_video(input_path, output_path=None):
    if output_path is None:
        output_path = input_path.replace("uploads", "outputs")
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    command = [
        "ffmpeg", "-y", "-i", input_path,
        "-vf", "eq=brightness=0.05:contrast=1.2:saturation=1.3",
        "-c:a", "copy", output_path
    ]
    try:
        subprocess.run(command, check=True, capture_output=True, text=True)
    except Exception:
        # Fallback: copy file if ffmpeg fails
        import shutil
        shutil.copy2(input_path, output_path)
    return output_path
