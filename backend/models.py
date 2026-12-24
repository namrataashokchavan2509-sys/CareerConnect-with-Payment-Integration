
from datetime import datetime

from extensions import db


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default="student")

    # Account management
    is_approved = db.Column(
      db.Boolean, nullable=False, default=True
    )
    is_active = db.Column(
      db.Boolean, nullable=False, default=True
    )

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Student profile details
    cgpa = db.Column(db.Float, nullable=True)
    branch = db.Column(db.String(150), nullable=True)
    college = db.Column(db.String(200), nullable=True)
    graduation_year = db.Column(db.Integer, nullable=True)
    technical_skills = db.Column(db.Text, nullable=True)
    certifications = db.Column(db.Text, nullable=True)
    projects = db.Column(db.Text, nullable=True)
    resume_filename = db.Column(db.String(255), nullable=True)
    resume_original_name = db.Column(db.String(255), nullable=True)

    company = db.relationship(
        "Company", backref="recruiter", uselist=False
    )

class Company(db.Model):
    __tablename__ = "companies"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text)
    website = db.Column(db.String(255))
    location = db.Column(db.String(150))
    recruiter_id = db.Column(
        db.Integer, db.ForeignKey("users.id"), nullable=False
    )


class Job(db.Model):
    __tablename__ = "jobs"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=False)
    job_type = db.Column(db.String(30), nullable=False)
    # Internship programme fee, stored in INR
    programme_fee = db.Column(
      db.Numeric(10, 2),
      nullable=False,
      default=0
    )
    location = db.Column(db.String(150))
    skills_required = db.Column(db.Text)
    deadline = db.Column(db.Date)
    status = db.Column(db.String(20), default="open")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    recruiter_id = db.Column(
        db.Integer, db.ForeignKey("users.id"), nullable=False
    )


class Application(db.Model):
    __tablename__ = "applications"

    id = db.Column(db.Integer, primary_key=True)
    cover_letter = db.Column(db.Text)
    status = db.Column(db.String(30), default="pending")
    applied_at = db.Column(db.DateTime, default=datetime.utcnow)

    student_id = db.Column(
        db.Integer, db.ForeignKey("users.id"), nullable=False
    )
    job_id = db.Column(
        db.Integer, db.ForeignKey("jobs.id"), nullable=False
    )

    __table_args__ = (
        db.UniqueConstraint(
            "student_id", "job_id", name="unique_student_job_application"
        ),
    )


class Notification(db.Model):
    __tablename__ = "notifications"

    id = db.Column(db.Integer, primary_key=True)
    message = db.Column(db.String(255), nullable=False)
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    user_id = db.Column(
        db.Integer, db.ForeignKey("users.id"), nullable=False
    )

class Payment(db.Model):
    __tablename__ = "payments"

    id = db.Column(db.Integer, primary_key=True)

    application_id = db.Column(
        db.Integer,
        db.ForeignKey("applications.id"),
        nullable=False,
        unique=True
    )

    amount = db.Column(db.Numeric(10, 2), nullable=False)

    status = db.Column(
        db.String(20),
        nullable=False,
        default="pending"
    )

    payment_provider = db.Column(
        db.String(30),
        nullable=False,
        default="razorpay"
    )

    razorpay_order_id = db.Column(db.String(100), unique=True)
    razorpay_payment_id = db.Column(db.String(100), unique=True)
    razorpay_signature = db.Column(db.String(255))

    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )

    paid_at = db.Column(db.DateTime, nullable=True)

    application = db.relationship(
        "Application",
        backref=db.backref("payment", uselist=False)
    )