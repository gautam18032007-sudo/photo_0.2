LABELS = ["enhance image", "remove background", "blur", "cut video", "denoise audio", "clone voice", "brighten", "sharpen", "resize", "crop"]

_classifier = None

def _get_classifier():
    global _classifier
    if _classifier is None:
        try:
            from transformers import pipeline
            _classifier = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")
        except ImportError:
            _classifier = False
    return _classifier

def parse_instruction(text):
    text = text.lower()
    
    if any(w in text for w in ["remove background", "remove bg", "transparent", "cutout"]):
        return {"action": "remove background", "confidence": 1.0}
    if any(w in text for w in ["enhance", "improve", "better", "sharpen", "clarify"]):
        return {"action": "enhance image", "confidence": 1.0}
    if any(w in text for w in ["denoise", "noise", "clean audio", "clean sound"]):
        return {"action": "denoise audio", "confidence": 1.0}
    if any(w in text for w in ["voice clone", "clone voice", "synthesize", "tts"]):
        return {"action": "clone voice", "confidence": 1.0}
    if any(w in text for w in ["cut video", "trim", "slice", "split"]):
        return {"action": "cut video", "confidence": 1.0}
    if any(w in text for w in ["brighten", "brighter", "lighten", "exposure"]):
        return {"action": "brighten", "confidence": 1.0}
    if any(w in text for w in ["blur", "bokeh", "soften", "background blur"]):
        return {"action": "blur", "confidence": 1.0}
    if any(w in text for w in ["crop", "trim image", "cut image"]):
        return {"action": "crop", "confidence": 1.0}
    
    classifier = _get_classifier()
    if classifier:
        try:
            result = classifier(text, LABELS)
            return {"action": result["labels"][0], "confidence": result["scores"][0]}
        except:
            pass
    
    return {"action": "unknown", "confidence": 0.0}
