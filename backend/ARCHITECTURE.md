# Backend Modular Organization

This backend is organized to align with frontend multimedia modules while keeping current runtime stable.

Top-level domains:

- `api`, `routes`, `services`, `models`, `schemas`, `middleware`, `tasks`, `workers`
- `database`, `config`, `utils`, `storage`, `exports`, `logs`, `backups`

Processing-ready service namespaces:

- `services/image_processing`
- `services/video_processing`
- `services/audio_processing`
- `services/subtitle_services`
- `services/rendering_services`
- `services/ffmpeg_services`
- `services/opencv_services`
- `services/mediapipe_services`
- `services/voice_services`
- `services/ai_services`
- `services/websocket_services`
- `services/realtime_collaboration`
- `services/cloud_sync`
- `services/analytics`
- `services/notifications`
- `services/templates`

AI adapters placeholders:

- `openai_integration`
- `gemini_integration`
- `whisper_services`
- `stable_diffusion_services`
- `elevenlabs_services`
- `ai_memory_system`

Storage:

- `storage/uploads`
- `storage/temp`
- `storage/processed`
- `storage/exports`
- `storage/thumbnails`

This update intentionally avoids heavy processing implementation and focuses on scalable structure.
