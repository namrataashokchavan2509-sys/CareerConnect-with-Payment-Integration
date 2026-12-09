
from getpass import getpass

from app import create_app
from extensions import db, bcrypt
from models import User


def create_admin():
    app = create_app()

    with app.app_context():
        print("\n=== CareerConnect Admin Setup ===")

        name = input("Enter admin name: ").strip()
        email = input("Enter admin email: ").strip().lower()
        password = getpass("Enter admin password: ")
        confirm_password = getpass("Confirm admin password: ")

        if not name or not email or not password:
            print("Error: All fields are required.")
            return

        if len(name) > 100 or len(email) > 120:
            print("Error: Name or email is too long.")
            return

        if len(password) < 8 or len(password) > 72:
            print("Error: Password must be 8–72 characters.")
            return

        if password != confirm_password:
            print("Error: Passwords do not match.")
            return

        existing_user = User.query.filter_by(email=email).first()

        if existing_user:
            print("Error: An account with this email already exists.")
            return

        hashed_password = bcrypt.generate_password_hash(
            password
        ).decode("utf-8")

        admin = User(
            name=name,
            email=email,
            password=hashed_password,
            role="admin"
        )

        db.session.add(admin)
        db.session.commit()

        print("\nAdmin account created successfully!")
        print(f"Admin email: {email}")


if __name__ == "__main__":
    create_admin()
