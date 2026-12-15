from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # NVIDIA NIM API (loaded from .env / environment)
    nvidia_nim_api_key: str = Field(default="")
    nvidia_nim_base_url: str = Field(default="https://integrate.api.nvidia.com/v1")

    # Server
    host: str = Field(default="0.0.0.0")
    port: int = Field(default=8001)

    # Database
    database_url: str = Field(default="sqlite:///./micro_invest.db")
    debug: bool = Field(default=True)

    # ML Artifacts
    artifacts_dir: str = Field(default="./artifacts")

    # Logging
    log_level: str = Field(default="INFO")

    # NVIDIA NIM config - Updated to match working test config
    nim_model: str = Field(default="nvidia/nemotron-3.5-lightning-30b-a3b")
    nim_temperature: float = Field(default=0.7)
    nim_top_p: float = Field(default=0.9)
    nim_max_tokens: int = Field(default=1024)

    # Security
    secret_key: str = Field(default="your-secret-key-change-in-production")
    algorithm: str = Field(default="HS256")
    access_token_expire_minutes: int = Field(default=30)

    # Rate Limiting
    rate_limit_requests: int = Field(default=100)
    rate_limit_period: int = Field(default=60)  # seconds

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        env_nested_delimiter="__",
    )


settings = Settings()
