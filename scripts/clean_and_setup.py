import os, shutil, sys

ROOT = r"c:\Users\pc\Desktop\My_Project\ai-editor-website"

# ── CLEAN ──
paths_to_delete = [
    os.path.join(ROOT, "frontend", "node_modules"),
    os.path.join(ROOT, "backend", "app.db"),
    os.path.join(ROOT, "backend", "__pycache__"),
    os.path.join(ROOT, "storage", "uploads"),
    os.path.join(ROOT, "storage", "outputs"),
    os.path.join(ROOT, "storage", "temp"),
]

for p in paths_to_delete:
    if os.path.exists(p):
        if os.path.isdir(p):
            shutil.rmtree(p)
        else:
            os.remove(p)
        print(f"Deleted: {p}")

# Ensure storage dirs exist
for sub in ["uploads", "outputs", "temp"]:
    os.makedirs(os.path.join(ROOT, "storage", sub), exist_ok=True)

# ── CREATE FOLDER STRUCTURE ──
dirs = [
    # Backend
    os.path.join(ROOT, "backend", "config"),
    os.path.join(ROOT, "backend", "database"),
    os.path.join(ROOT, "backend", "models"),
    os.path.join(ROOT, "backend", "schemas"),
    os.path.join(ROOT, "backend", "routes"),
    os.path.join(ROOT, "backend", "services"),
    os.path.join(ROOT, "backend", "tasks"),
    os.path.join(ROOT, "backend", "utils"),
    os.path.join(ROOT, "backend", "alembic", "versions"),
    # Frontend
    os.path.join(ROOT, "frontend", "src", "components", "editor"),
    os.path.join(ROOT, "frontend", "src", "components", "ui"),
    os.path.join(ROOT, "frontend", "src", "pages"),
    os.path.join(ROOT, "frontend", "src", "services"),
    os.path.join(ROOT, "frontend", "src", "context"),
    os.path.join(ROOT, "frontend", "src", "hooks"),
    os.path.join(ROOT, "frontend", "src", "utils"),
    os.path.join(ROOT, "frontend", "public"),
    # AI Models
    os.path.join(ROOT, "ai_models"),
]

for d in dirs:
    os.makedirs(d, exist_ok=True)

print("Cleaned and created folder structure.")
