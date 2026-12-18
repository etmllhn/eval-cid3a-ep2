from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_cors import CORS
import os

db = SQLAlchemy()

# Upload configuration
UP_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg'}
MAX_CONTENT_LENGTH = 2 * 1024 * 1024  # 2MB

# Other config
SQLAL_DB_UR = os.environ.get('DATABASE_URI', 'sqlite:///blog.db')
cors_origins_full = os.environ.get('CORS_ORIGINS', 'http://localhost:5173')


def create_app():
    app = Flask(__name__)

    # Configuration from environment variables
    app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev_secret_key')
    app.config['SQLALCHEMY_DATABASE_URI'] = SQLAL_DB_UR
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['UPLOAD_FOLDER'] = UP_FOLDER
    app.config['MAX_CONTENT_LENGTH'] = MAX_CONTENT_LENGTH

    # Create upload folder if not exists
    os.makedirs(UP_FOLDER, exist_ok=True)

    # Initialize extensions
    cors_origins = cors_origins_full.split(',')
    CORS(app, supports_credentials=True, origins=cors_origins)
    db.init_app(app)
    Migrate(app, db)

    # Register blueprints/routes
    from routes import main_bp
    app.register_blueprint(main_bp)

    return app


if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, port=5050)
