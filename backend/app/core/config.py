from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    SECRET_KEY: str = "dev-secret-change-me"
    DATABASE_URL: str = "sqlite:///./hiregenius.db"
    ACCESS_TOKEN_MINUTES: int = 60 * 24
    CORS_ORIGINS: str = "http://localhost:5173"


settings = Settings()
