
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager

# Database connection
db = SQLAlchemy()

# Password hashing
bcrypt = Bcrypt()

# JWT authentication
jwt = JWTManager()
