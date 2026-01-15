from pydantic_settings import BaseSettings
from typing import Optional
import os


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "Mirror AI Backend"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # Database
    DATABASE_URL: str = "postgresql://user:password@localhost/mirrorai"

    # Redis
    REDIS_URL: str = "redis://localhost:6379"

    # API Keys
    GEMINI_API_KEY: str = "demo-key"
    OPENAI_API_KEY: Optional[str] = None

    # AWS (for S3 storage)
    AWS_ACCESS_KEY_ID: Optional[str] = None
    AWS_SECRET_ACCESS_KEY: Optional[str] = None
    AWS_S3_BUCKET: str = "mirror-ai-uploads"
    AWS_REGION: str = "us-east-1"

    # Security
    SECRET_KEY: str = "your-secret-key-here"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # CORS
    ALLOWED_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "https://mirror-ai.vercel.app"
    ]

    # File Upload
    MAX_FILE_SIZE: int = 10 * 1024 * 1024  # 10MB
    ALLOWED_EXTENSIONS: set[str] = {".jpg", ".jpeg", ".png", ".webp"}

    # Analysis
    FACE_DETECTION_CONFIDENCE: float = 0.7
    TOOL_DETECTION_CONFIDENCE: float = 0.6

    class Config:
        env_file = ".env"


settings = Settings()