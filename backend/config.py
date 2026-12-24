
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
    RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID")
    RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET")

    SQLALCHEMY_DATABASE_URI = (
        f"sqlite:///{BASE_DIR / 'careerconnect.db'}"
    )

    SQLALCHEMY_TRACK_MODIFICATIONS = False

    JWT_ACCESS_TOKEN_EXPIRES = 3600
        # Private student resume storage
    RESUME_UPLOAD_FOLDER = BASE_DIR / "private_uploads" / "resumes"
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024