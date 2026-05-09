"""Gemini multimodal integration adapter with graceful fallback."""
import os
try:
    import google.generativeai as genai  # type: ignore
    HAS_GEMINI = True
except Exception:
    genai = None
    HAS_GEMINI = False

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
if HAS_GEMINI and GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)


def run_gemini_command(command: str) -> dict:
    if not (HAS_GEMINI and GEMINI_API_KEY):
        return {"status": "placeholder", "message": "Set GEMINI_API_KEY in .env"}
    try:
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(f"AI multimedia editor command: {command}. Return a JSON editing plan.")
        return {"status": "success", "response": response.text}
    except Exception as exc:
        return {"status": "error", "message": str(exc)}


def analyze_media_prompt(prompt: str) -> dict:
    return run_gemini_command(prompt) if HAS_GEMINI and GEMINI_API_KEY else {"provider": "gemini-ready", "summary": f"Prepared multimodal analysis for: {prompt[:120]}"}


def analyze_image_gemini(image_path: str) -> dict:
    if not (HAS_GEMINI and GEMINI_API_KEY):
        return {"status": "placeholder", "message": "Set GEMINI_API_KEY in .env", "image_path": image_path}
    try:
        import PIL.Image
        image = PIL.Image.open(image_path)
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(["Describe this image and suggest professional edits.", image])
        return {"status": "success", "description": response.text, "suggested_edits": response.text}
    except Exception as exc:
        return {"status": "error", "message": str(exc)}
