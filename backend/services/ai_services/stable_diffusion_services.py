"""Stable Diffusion service adapter with placeholder image fallback."""
import os
from pathlib import Path
try:
    import replicate  # type: ignore
    HAS_REPLICATE = True
except Exception:
    replicate = None; HAS_REPLICATE = False

REPLICATE_API_TOKEN = os.getenv("REPLICATE_API_TOKEN", "")
STABILITY_API_KEY = os.getenv("STABILITY_API_KEY", "")


def generate_image(prompt: str, output_path: str, width: int = 512, height: int = 512) -> dict:
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    try:
        if HAS_REPLICATE and REPLICATE_API_TOKEN:
            os.environ["REPLICATE_API_TOKEN"] = REPLICATE_API_TOKEN
            result = replicate.run("stability-ai/sdxl:latest", input={"prompt": prompt, "width": width, "height": height})
            return {"status": "success", "path": str(result[0] if isinstance(result, list) else result)}
        from PIL import Image, ImageDraw
        img = Image.new("RGB", (width, height), (245, 245, 245)); d = ImageDraw.Draw(img)
        d.text((20, height//2-20), "AI Image\n(configure API key)", fill=(30,30,30))
        img.save(output_path)
        return {"status": "placeholder", "path": output_path, "message": "Set REPLICATE_API_TOKEN or STABILITY_API_KEY"}
    except Exception as exc:
        return {"status": "error", "path": output_path, "message": str(exc)}


def generate_image_asset(prompt: str, size: str = "1024x1024") -> dict:
    return generate_image(prompt, "storage/outputs/ai_generated_placeholder.png")
