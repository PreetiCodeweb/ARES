from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: str = "development"
    database_url: str = "sqlite:///./ares.db"
    cors_origins: str = (
        "http://localhost:5173,"
        "http://127.0.0.1:5173,"
        "http://localhost:4173,"
        "http://127.0.0.1:4173,"
        "https://ares-frontend-nx96.onrender.com"
    )

    @property
    def origins(self) -> list[str]:
        extra = []
        for raw in self.cors_origins.split(","):
            origin = raw.strip().rstrip("/")
            if not origin:
                continue
            if origin.startswith("http://") or origin.startswith("https://"):
                extra.append(origin)
            else:
                extra.append(f"https://{origin}")
        if self.environment == "production":
            return list(dict.fromkeys(extra))
        return list(dict.fromkeys(extra + [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ]))


@lru_cache
def get_settings() -> Settings:
    return Settings()
