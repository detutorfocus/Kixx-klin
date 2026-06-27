"""config.py — loads .env and exposes typed settings"""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    FRONTEND_URL: str = "http://localhost:5173"
    DATABASE_URL: str = "sqlite:///./kixxkleen.db"

    SECRET_KEY: str = "dev-secret-change-in-production-please"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480

    ADMIN_USERNAME: str = "admin"
    ADMIN_PASSWORD: str = "KixxKleen@2025!"

    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = "kixxgideon@gmail.com"
    SMTP_PASSWORD: str = ""
    EMAIL_FROM: str = "kixxgideon@gmail.com"
    EMAIL_FROM_NAME: str = "Kixx Kleen Company"

    WHATSAPP_NUMBER: str = "+2348167340954"
    COMPANY_ADDRESS: str = "Road 32, Federal Housing Estate, Woji, Port Harcourt"


settings = Settings()
