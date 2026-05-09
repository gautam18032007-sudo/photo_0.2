# Backend Dockerfile with ffmpeg + all AI dependencies
FROM python:3.11-slim

# Install ffmpeg, build tools, and system deps
RUN apt-get update && apt-get install -y \
    ffmpeg \
    libsndfile1 \
    libgl1-mesa-glx \
    libglib2.0-0 \
    gcc \
    g++ \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy requirements first for layer caching
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy entire backend
COPY . .

# Create storage dirs
RUN mkdir -p /app/storage/uploads /app/storage/outputs /app/storage/temp

# Expose API port
EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
