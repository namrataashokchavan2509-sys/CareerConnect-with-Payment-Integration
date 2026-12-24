from sqlalchemy import inspect, text
from flask import Flask, jsonify
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from dotenv import load_dotenv

import os

# Load environment variables before importing Config
load_dotenv()

from config import Config
from extensions import db, bcrypt, jwt
from models import User, Company, Job, Application, Notification, Payment
from routes import auth_bp

import os


def create_app(test_config=None):

    load_dotenv()

    app = Flask(__name__)
    app.config.from_object(Config)

    if test_config:
        app.config.update(test_config)

    # Validate required secrets
    if not app.config.get("SECRET_KEY"):
        raise RuntimeError("SECRET_KEY is not configured")

    if not app.config.get("JWT_SECRET_KEY"):
        raise RuntimeError("JWT_SECRET_KEY is not configured")

    # Initialize extensions
    db.init_app(app)
    bcrypt.init_app(app)
    jwt.init_app(app)
    app.register_blueprint(auth_bp)

    CORS(
      app,
      resources={
        r"/api/*": {
            "origins": ["http://localhost:5173"],
            "methods": ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"],
            "supports_credentials": False
        }
      }
    )

    limiter = Limiter(
        key_func=get_remote_address,
        default_limits=["200 per day", "50 per hour"]
    )
    limiter.init_app(app)

    @app.route("/")
    def home():
        return jsonify({
            "message": "Welcome to CareerConnect API",
            "status": "running"
        }), 200

    @app.route("/api/health")
    def health():
        return jsonify({
            "status": "healthy",
            "application": "CareerConnect"
        }), 200

    return app


if __name__ == "__main__":
    application = create_app()

    with application.app_context():

        # Add programme_fee to existing jobs table if missing
        inspector = inspect(db.engine)

        job_columns = [
            column["name"]
            for column in inspector.get_columns("jobs")
        ]

        if "programme_fee" not in job_columns:
            with db.engine.begin() as connection:
                connection.execute(
                    text("""
                        ALTER TABLE jobs
                        ADD COLUMN programme_fee
                        NUMERIC(10, 2) NOT NULL DEFAULT 0
                    """)
                )

            print("programme_fee column added successfully.")

        else:
            print("programme_fee column already exists.")

        # Create any missing tables, including payments
        db.create_all()

        print("Database initialization completed.")

    application.run(debug=False, port=5000)
