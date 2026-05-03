import os
from flask import Flask
from flask_cors import CORS

from .routes import bp


def create_app():
    app = Flask(__name__)
    origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
    CORS(app, resources={r"/api/*": {"origins": origins}})
    app.register_blueprint(bp)

    @app.get("/health")
    def health():
        return {"status": "ok"}

    return app
