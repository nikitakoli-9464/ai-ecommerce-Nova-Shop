from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    gemini_api_key: str = ""
    gemini_model: str = "gemini-helium"
    frontend_origin: str = "http://127.0.0.1:5500"
    ai_max_output_tokens: int = 300
    ai_request_limit: int = 10
    ai_request_window: int = 60

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
