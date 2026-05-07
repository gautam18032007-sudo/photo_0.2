import os

def _has_libs():
    try:
        from rembg import remove
        from PIL import Image, ImageEnhance
        return True, remove, Image, ImageEnhance
    except ImportError:
        return False, None, None, None

def remove_background(input_path, output_path=None):
    if output_path is None:
        output_path = input_path.replace("uploads", "outputs")
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    has, remove_fn, _, _ = _has_libs()
    if not has:
        open(output_path, "wb").close()
        return output_path
    with open(input_path, "rb") as i:
        with open(output_path, "wb") as o:
            o.write(remove_fn(i.read()))
    return output_path

def enhance_image(input_path, output_path=None, brightness=1.1, contrast=1.15):
    if output_path is None:
        output_path = input_path.replace("uploads", "outputs")
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    has, _, Image, ImageEnhance = _has_libs()
    if not has:
        open(output_path, "wb").close()
        return output_path
    img = Image.open(input_path).convert("RGB")
    enhancer = ImageEnhance.Brightness(img)
    img = enhancer.enhance(brightness)
    enhancer = ImageEnhance.Contrast(img)
    img = enhancer.enhance(contrast)
    img.save(output_path)
    return output_path
