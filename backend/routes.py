import razorpay
from flask import current_app
from datetime import datetime
import os
import re
from uuid import uuid4
from datetime import date, timedelta
from functools import wraps

from werkzeug.utils import secure_filename
from flask import (
    Blueprint,
    request,
    jsonify,
    current_app,
    send_from_directory
)
from flask_jwt_extended import (
    jwt_required,
    get_jwt_identity,
    create_access_token
)
from sqlalchemy.exc import IntegrityError
from decimal import Decimal, InvalidOperation

from extensions import db, bcrypt
from models import (
    User,
    Job,
    Company,
    Application,
    Notification,
    Payment
)


auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


# =========================
# ROLE AUTHORIZATION
# =========================

def role_required(*allowed_roles):
    def decorator(fn):
        @wraps(fn)
        @jwt_required()
        def wrapper(*args, **kwargs):

            current_user_id = get_jwt_identity()
            user = db.session.get(User, int(current_user_id))

            if not user:
                return jsonify({
                    "message": "User account not found."
                }), 401

            if not user.is_active:
                return jsonify({
                    "message": "Your account has been suspended. Please contact the administrator."
                }), 403

            if not user.is_approved:
                return jsonify({
                    "message": "Your account is awaiting administrator approval."
                }), 403

            if user.role not in allowed_roles:
                return jsonify({
                    "message": "Access forbidden: insufficient permissions"
                }), 403

            return fn(*args, **kwargs)

        return wrapper

    return decorator


# Supported opportunity types
VALID_JOB_TYPES = [
    "internship",
    "full-time",
    "part-time",
    "contract"
]

def parse_programme_fee(value):
    try:
        fee = Decimal(str(value))

        if not fee.is_finite() or fee < 0:
            return None

        if fee > Decimal("99999999.99"):
            return None

        if fee != fee.quantize(Decimal("0.01")):
            return None

        return fee

    except (InvalidOperation, TypeError, ValueError):
        return None

def get_razorpay_client():
    key_id = current_app.config.get("RAZORPAY_KEY_ID")
    key_secret = current_app.config.get("RAZORPAY_KEY_SECRET")

    print("Razorpay Key ID loaded:", bool(key_id))
    print("Razorpay Secret loaded:", bool(key_secret))

    if not key_id or not key_secret:
        raise RuntimeError("Razorpay test credentials are not configured.")

    return razorpay.Client(auth=(key_id, key_secret))

# =========================
# REGISTER
# =========================

@auth_bp.route("/register", methods=["POST"])
def register():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"message": "Invalid JSON request"}), 400

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    role = data.get("role", "student").strip().lower()

    if not name or not email or not password:
        return jsonify({"message": "All fields are required"}), 400

    if len(name) > 100:
        return jsonify({"message": "Name is too long"}), 400

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        return jsonify({"message": "Invalid email address"}), 400

    if len(email) > 120:
        return jsonify({"message": "Email is too long"}), 400

    if len(password) < 8 or len(password) > 72:
        return jsonify({
            "message": "Password must contain 8 to 72 characters"
        }), 400

    if role not in ["student", "recruiter"]:
        return jsonify({"message": "Invalid registration role"}), 400

    existing_user = User.query.filter_by(email=email).first()

    if existing_user:
        return jsonify({"message": "Email already registered"}), 409

    hashed_password = bcrypt.generate_password_hash(password).decode("utf-8")

    new_user = User(
      name=name,
      email=email,
      password=hashed_password,
      role=role,
      is_approved=False,
      is_active=True
    )

    db.session.add(new_user)
    db.session.commit()

    return jsonify({
        "message": "Registration successful. Your account is awaiting administrator approval.",
        "user": {
            "id": new_user.id,
            "name": new_user.name,
            "email": new_user.email,
            "role": new_user.role,
            "is_approved": new_user.is_approved,
            "is_active": new_user.is_active,
            "created_at": (
                new_user.created_at.isoformat()
                if new_user.created_at else None
            ),
        }
    }), 201


# =========================
# LOGIN
# =========================

@auth_bp.route("/login", methods=["POST"])
def login():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"message": "Invalid JSON request"}), 400

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"message": "Email and password are required"}), 400

    user = User.query.filter_by(email=email).first()

    if not user or not bcrypt.check_password_hash(user.password, password):
      return jsonify({"message": "Invalid email or password"}), 401

    if not user.is_active:
      return jsonify({
        "message": "Your account has been suspended. Please contact the administrator."
      }), 403

    if not user.is_approved:
      return jsonify({
        "message": "Your account is awaiting administrator approval."
    }), 403
    access_token = create_access_token(
        identity=str(user.id),
        additional_claims={"role": user.role},
        expires_delta=timedelta(hours=1)
    )

    return jsonify({
        "message": "Login successful",
        "access_token": access_token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }), 200


# =========================
# STUDENT PROFILE
# =========================

@auth_bp.route("/profile", methods=["GET", "PUT"])
@jwt_required()
def profile():

    current_user_id = int(get_jwt_identity())
    user = db.session.get(User, current_user_id)

    if not user:
        return jsonify({"message": "User not found"}), 404

    if request.method == "PUT":

        if user.role != "student":
            return jsonify({
                "message": "Only students can update student profiles"
            }), 403

        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({"message": "Invalid JSON request"}), 400

        if "cgpa" in data:
            try:
                cgpa = float(data["cgpa"])

                if not 0 <= cgpa <= 10:
                    raise ValueError

                user.cgpa = cgpa

            except (ValueError, TypeError):
                return jsonify({
                    "message": "CGPA must be between 0 and 10"
                }), 400

        fields = {
            "branch": (150, "branch"),
            "college": (200, "college"),
            "technical_skills": (5000, "technical skills"),
            "certifications": (5000, "certifications"),
            "projects": (5000, "projects")
        }

        for field, (max_length, label) in fields.items():

            if field in data:
                value = data[field]

                if value is not None and not isinstance(value, str):
                    return jsonify({
                        "message": f"Invalid {label}"
                    }), 400

                value = value.strip() if value else None

                if value and len(value) > max_length:
                    return jsonify({
                        "message": f"{label.capitalize()} is too long"
                    }), 400

                setattr(user, field, value)

        if "graduation_year" in data:

            year = data["graduation_year"]

            if year is None or year == "":
                user.graduation_year = None

            elif (
                isinstance(year, bool)
                or not isinstance(year, int)
                or not 2000 <= year <= 2100
            ):
                return jsonify({
                    "message": "Invalid graduation year"
                }), 400

            else:
                user.graduation_year = year

        db.session.commit()

    return jsonify({
        "message": "Profile retrieved successfully",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "cgpa": user.cgpa,
            "branch": user.branch,
            "college": user.college,
            "graduation_year": user.graduation_year,
            "technical_skills": user.technical_skills,
            "certifications": user.certifications,
            "projects": user.projects,
            "resume_uploaded": bool(user.resume_filename),
            "resume_original_name": user.resume_original_name
        }
    }), 200


# =========================
# RESUME UPLOAD
# =========================

@auth_bp.route("/profile/resume", methods=["POST"])
@role_required("student")
def upload_resume():

    student_id = int(get_jwt_identity())
    student = db.session.get(User, student_id)

    if not student:
        return jsonify({"message": "Student not found"}), 404

    if "resume" not in request.files:
        return jsonify({"message": "Please select a PDF resume"}), 400

    resume = request.files["resume"]

    if not resume.filename:
        return jsonify({"message": "No file selected"}), 400

    original_name = secure_filename(resume.filename)

    if not original_name or not original_name.lower().endswith(".pdf"):
        return jsonify({"message": "Only PDF files are allowed"}), 400

    if resume.mimetype != "application/pdf":
        return jsonify({"message": "Please upload a valid PDF file"}), 400

    file_signature = resume.stream.read(5)
    resume.stream.seek(0)

    if file_signature != b"%PDF-":
        return jsonify({
            "message": "The uploaded file is not a valid PDF"
        }), 400

    upload_folder = current_app.config["RESUME_UPLOAD_FOLDER"]
    os.makedirs(upload_folder, exist_ok=True)

    generated_filename = f"{uuid4().hex}.pdf"
    file_path = os.path.join(upload_folder, generated_filename)

    old_filename = student.resume_filename

    try:
        resume.save(file_path)

        student.resume_filename = generated_filename
        student.resume_original_name = original_name

        db.session.commit()

        if old_filename and old_filename != generated_filename:
            old_path = os.path.join(upload_folder, old_filename)

            if os.path.isfile(old_path):
                os.remove(old_path)

    except Exception:
        db.session.rollback()

        if os.path.isfile(file_path):
            os.remove(file_path)

        current_app.logger.exception("Resume upload failed")

        return jsonify({
            "message": "Unable to upload resume. Please try again."
        }), 500

    return jsonify({
        "message": "Resume uploaded successfully",
        "resume_uploaded": True,
        "resume_original_name": student.resume_original_name
    }), 200


# =========================
# RECRUITER RESUME DOWNLOAD
# =========================

@auth_bp.route(
    "/applications/<int:application_id>/resume",
    methods=["GET"]
)
@role_required("recruiter")
def download_applicant_resume(application_id):

    recruiter_id = int(get_jwt_identity())

    application = db.session.get(Application, application_id)

    if not application:
        return jsonify({"message": "Application not found"}), 404

    job = db.session.get(Job, application.job_id)

    if not job or job.recruiter_id != recruiter_id:
        return jsonify({"message": "Access forbidden"}), 403

    student = db.session.get(User, application.student_id)

    if not student or not student.resume_filename:
        return jsonify({"message": "Resume not available"}), 404

    upload_folder = current_app.config["RESUME_UPLOAD_FOLDER"]

    return send_from_directory(
        upload_folder,
        student.resume_filename,
        as_attachment=True,
        download_name=student.resume_original_name or "Student_Resume.pdf"
    )


# =========================
# STUDENT DASHBOARD
# =========================

@auth_bp.route("/student-dashboard", methods=["GET"])
@role_required("student")
def student_dashboard():

    return jsonify({
        "message": "Welcome to the Student Dashboard",
        "access": "granted"
    }), 200


# =========================
# RECRUITER DASHBOARD
# =========================

@auth_bp.route("/recruiter-dashboard", methods=["GET"])
@role_required("recruiter")
def recruiter_dashboard():

    current_user_id = get_jwt_identity()
    recruiter = db.session.get(User, int(current_user_id))

    return jsonify({
        "message": "Welcome to the Recruiter Dashboard",
        "access": "granted",
        "recruiter": {
            "id": recruiter.id,
            "name": recruiter.name,
            "email": recruiter.email
        }
    }), 200


# =========================
# CREATE JOB / OPPORTUNITY
# =========================

@auth_bp.route("/jobs", methods=["POST"])
@role_required("recruiter")
def create_job():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"message": "Invalid JSON request"}), 400

    title = data.get("title", "").strip()
    description = data.get("description", "").strip()
    job_type = data.get("job_type", "").strip().lower()
    location = data.get("location", "").strip()
    skills_required = data.get("skills_required", "").strip()
    deadline_value = data.get("deadline")
    fee_value = data.get("programme_fee", 0)

    if job_type == "internship":
      programme_fee = parse_programme_fee(fee_value)

      if programme_fee is None:
        return jsonify({
            "message": "Enter a valid non-negative internship fee."
        }), 400
    else:
      programme_fee = Decimal("0.00")

      if Decimal(str(fee_value)) != Decimal("0"):
        return jsonify({
            "message": "Only internships can have a programme fee."
        }), 400

    if not title or not description or not job_type:
        return jsonify({
            "message": "Title, description and job type are required"
        }), 400

    if len(title) > 150 or len(location) > 150:
        return jsonify({"message": "Input exceeds allowed length"}), 400

    print("DEBUG RECEIVED JOB TYPE:", repr(job_type))
    print("DEBUG VALID JOB TYPES:", repr(VALID_JOB_TYPES))
    print("DEBUG MATCH:", job_type in VALID_JOB_TYPES)

    if job_type not in VALID_JOB_TYPES:
        return jsonify({"message": "Invalid job type"}), 400 

    if deadline_value:
        try:
            deadline = date.fromisoformat(deadline_value)

        except (ValueError, TypeError):
            return jsonify({
                "message": "Invalid deadline format. Use YYYY-MM-DD"
            }), 400

        if deadline < date.today():
            return jsonify({
                "message": "Deadline cannot be in the past"
            }), 400

    else:
        deadline = None

    recruiter_id = int(get_jwt_identity())

    new_job = Job(
      title=title,
      description=description,
      job_type=job_type,
      programme_fee=programme_fee,
      location=location or None,
      skills_required=skills_required or None,
      deadline=deadline,
      recruiter_id=recruiter_id
    )
    
    db.session.add(new_job)
    db.session.commit()

    return jsonify({
        "message": "Job posting created successfully",
        "job": {
            "id": new_job.id,
            "title": new_job.title,
            "job_type": new_job.job_type,
            "programme_fee": new_job.programme_fee,
            "status": new_job.status,
            "recruiter_id": new_job.recruiter_id
        }
    }), 201


# =========================
# STUDENT BROWSE JOBS
# =========================

@auth_bp.route("/jobs", methods=["GET"])
@role_required("student")
def browse_jobs():

    jobs = Job.query.filter_by(status="open").order_by(
        Job.created_at.desc()
    ).all()

    job_list = []

    for job in jobs:

        recruiter = db.session.get(User, job.recruiter_id)

        company = Company.query.filter_by(
            recruiter_id=job.recruiter_id
        ).first()

        job_list.append({
            "id": job.id,
            "title": job.title,
            "description": job.description,
            "job_type": job.job_type,
            "programme_fee": str(job.programme_fee or 0),
            "location": job.location,
            "skills_required": job.skills_required,
            "deadline": (
                job.deadline.isoformat()
                if job.deadline else None
            ),
            "company": company.name if company else None,
            "recruiter_name": recruiter.name if recruiter else None,
            "programme_fee": str(job.programme_fee or Decimal("0.00")),
            "created_at": job.created_at.isoformat()
        })

    return jsonify({
        "total_jobs": len(job_list),
        "jobs": job_list
    }), 200


# =========================
# RECRUITER MY JOBS
# =========================

@auth_bp.route("/my-jobs", methods=["GET"])
@role_required("recruiter")
def my_jobs():

    recruiter_id = int(get_jwt_identity())

    jobs = Job.query.filter_by(
        recruiter_id=recruiter_id
    ).order_by(Job.created_at.desc()).all()

    job_list = []

    for job in jobs:

        job_list.append({
            "id": job.id,
            "title": job.title,
            "description": job.description,
            "job_type": job.job_type,
            "programme_fee": job.programme_fee,
            "location": job.location,
            "skills_required": job.skills_required,
            "deadline": (
                job.deadline.isoformat()
                if job.deadline else None
            ),
            "status": job.status,
            "created_at": job.created_at.isoformat()
        })

    return jsonify({
        "total_jobs": len(job_list),
        "jobs": job_list
    }), 200


# =========================
# UPDATE JOB / OPPORTUNITY
# =========================

@auth_bp.route("/jobs/<int:job_id>", methods=["PUT"])
@role_required("recruiter")
def update_job(job_id):

    recruiter_id = int(get_jwt_identity())

    job = Job.query.filter_by(
        id=job_id,
        recruiter_id=recruiter_id
    ).first()

    if not job:
        return jsonify({
            "message": "Job not found or access denied"
        }), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"message": "Invalid JSON request"}), 400

    if "title" in data:

        if not isinstance(data["title"], str) or not data["title"].strip():
            return jsonify({"message": "Invalid job title"}), 400

        if len(data["title"].strip()) > 150:
            return jsonify({"message": "Job title is too long"}), 400

        job.title = data["title"].strip()

    if "description" in data:

        if (
            not isinstance(data["description"], str)
            or not data["description"].strip()
        ):
            return jsonify({"message": "Invalid description"}), 400

        job.description = data["description"].strip()

    if "job_type" in data:

        job_type = data["job_type"]

        if not isinstance(job_type, str):
            return jsonify({"message": "Invalid job type"}), 400

        job_type = job_type.strip().lower()

        if job_type not in VALID_JOB_TYPES:
            return jsonify({"message": "Invalid job type"}), 400

        job.job_type = job_type

    if "programme_fee" in data:

      if job.job_type != "internship":
        return jsonify({
            "message": "Only internships can have a programme fee."
        }), 400

        programme_fee = parse_programme_fee(
          data["programme_fee"]
        )

      if programme_fee is None:
        return jsonify({
            "message": "Enter a valid non-negative internship fee."
        }), 400

        job.programme_fee = programme_fee

    if job.job_type != "internship":
      job.programme_fee = Decimal("0.00")

    if "location" in data:

        if not isinstance(data["location"], str) or len(data["location"]) > 150:
            return jsonify({"message": "Invalid location"}), 400

        job.location = data["location"].strip() or None

    if "skills_required" in data:

        if not isinstance(data["skills_required"], str):
            return jsonify({"message": "Invalid skills"}), 400

        job.skills_required = data["skills_required"].strip() or None

    if "deadline" in data:

        if data["deadline"]:

            try:
                deadline = date.fromisoformat(data["deadline"])

            except (ValueError, TypeError):
                return jsonify({
                    "message": "Invalid deadline format"
                }), 400

            if deadline < date.today():
                return jsonify({
                    "message": "Deadline cannot be in the past"
                }), 400

            job.deadline = deadline

        else:
            job.deadline = None

    db.session.commit()

    return jsonify({
        "message": "Job updated successfully",
        "job_id": job.id,
        "title": job.title,
        "programme_fee": job.programme_fee
    }), 200


# =========================
# DELETE JOB
# =========================

@auth_bp.route("/jobs/<int:job_id>", methods=["DELETE"])
@role_required("recruiter")
def delete_job(job_id):

    recruiter_id = int(get_jwt_identity())

    job = Job.query.filter_by(
        id=job_id,
        recruiter_id=recruiter_id
    ).first()

    if not job:
        return jsonify({
            "message": "Job not found or access denied"
        }), 404

    db.session.delete(job)
    db.session.commit()

    return jsonify({
        "message": "Job deleted successfully"
    }), 200


# =========================
# RECRUITER UPDATE JOB STATUS
# =========================

@auth_bp.route("/jobs/<int:job_id>/status", methods=["PATCH"])
@role_required("recruiter")
def update_job_status(job_id):

    recruiter_id = int(get_jwt_identity())

    job = Job.query.filter_by(
        id=job_id,
        recruiter_id=recruiter_id
    ).first()

    if not job:
        return jsonify({
            "message": "Job not found or access denied"
        }), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"message": "Invalid JSON request"}), 400

    status = data.get("status")

    if status not in ["open", "closed"]:
        return jsonify({
            "message": "Status must be open or closed"
        }), 400

    job.status = status
    db.session.commit()

    return jsonify({
        "message": "Job status updated successfully",
        "job_id": job.id,
        "status": job.status
    }), 200


# =========================
# APPLY FOR JOB
# =========================

@auth_bp.route("/jobs/<int:job_id>/apply", methods=["POST"])
@role_required("student")
def apply_for_job(job_id):

    student_id = int(get_jwt_identity())
    student = db.session.get(User, student_id)

    if not student:
        return jsonify({"message": "Student not found"}), 404

    profile_complete = all([
        student.cgpa is not None,
        0 <= student.cgpa <= 10,
        student.branch and student.branch.strip(),
        student.college and student.college.strip(),
        student.graduation_year is not None,
        student.technical_skills and student.technical_skills.strip(),
        student.resume_filename,
        student.resume_original_name
    ])

    if not profile_complete:
        return jsonify({
            "message": (
                "Please complete your student profile and upload "
                "your PDF resume before applying."
            ),
            "profile_incomplete": True
        }), 400

    job = db.session.get(Job, job_id)

    if not job:
        return jsonify({"message": "Job not found"}), 404

    if job.status != "open":
        return jsonify({
            "message": "This job is no longer accepting applications"
        }), 400

    if job.deadline and job.deadline < date.today():
        return jsonify({
            "message": "Application deadline has passed"
        }), 400

    existing_application = Application.query.filter_by(
        student_id=student_id,
        job_id=job_id
    ).first()

    if existing_application:
        return jsonify({
            "message": "You have already applied for this job"
        }), 409

    data = request.get_json(silent=True) or {}

    if not isinstance(data, dict):
        return jsonify({"message": "Invalid JSON request"}), 400

    cover_letter = data.get("cover_letter", "")

    if not isinstance(cover_letter, str):
        return jsonify({"message": "Invalid cover letter"}), 400

    if len(cover_letter) > 5000:
        return jsonify({"message": "Cover letter is too long"}), 400

    application = Application(
        student_id=student_id,
        job_id=job_id,
        cover_letter=cover_letter.strip() or None
    )

    db.session.add(application)

    try:
        db.session.commit()

    except IntegrityError:
        db.session.rollback()

        return jsonify({
            "message": "You have already applied for this job"
        }), 409

    return jsonify({
        "message": "Application submitted successfully",
        "application": {
            "id": application.id,
            "job_id": application.job_id,
            "status": application.status
        }
    }), 201


# =========================
# STUDENT MY APPLICATIONS
# =========================

@auth_bp.route("/my-applications", methods=["GET"])
@role_required("student")
def my_applications():

    student_id = int(get_jwt_identity())

    applications = Application.query.filter_by(
        student_id=student_id
    ).order_by(Application.applied_at.desc()).all()

    application_list = []

    for application in applications:

        job = db.session.get(Job, application.job_id)

        print(
          "PAYMENT DEBUG:",
          "Application ID:", application.id,
          "Job ID:", job.id if job else None,
          "Job Title:", job.title if job else None,
          "Job Type:", job.job_type if job else None,
          "Programme Fee:", job.programme_fee if job else None
        )

        if not job:
            continue

        recruiter = db.session.get(User, job.recruiter_id)

        company = Company.query.filter_by(
            recruiter_id=job.recruiter_id
        ).first()

        application_list.append({
            "application_id": application.id,
            "job_id": job.id,
            "job_title": job.title,
            "job_type": job.job_type,
            "programme_fee": str(job.programme_fee or Decimal("0.00")),
            "payment_status": (
                application.payment.status
                if application.payment
                else "unpaid"
            ),
            "company": company.name if company else None,
            "recruiter_name": recruiter.name if recruiter else None,
            "status": application.status,
            "cover_letter": application.cover_letter,
            "applied_at": application.applied_at.isoformat()
        })

    return jsonify({
        "total_applications": len(application_list),
        "applications": application_list
    }), 200


# =========================
# RECRUITER VIEW APPLICANTS
# =========================


@auth_bp.route("/jobs/<int:job_id>/applicants", methods=["GET"])
@role_required("recruiter")
def view_applicants(job_id):

    recruiter_id = int(get_jwt_identity())

    job = Job.query.filter_by(
        id=job_id,
        recruiter_id=recruiter_id
    ).first()

    if not job:
        return jsonify({
            "message": "Job not found or access denied"
        }), 404

    applications = Application.query.filter_by(
        job_id=job_id
    ).order_by(Application.applied_at.desc()).all()

    applicant_list = []

    for application in applications:

        student = db.session.get(User, application.student_id)

        if not student:
            continue

        # Retrieve payment associated with this application.
        payment = Payment.query.filter_by(
            application_id=application.id
        ).first()

        # Determine payment requirement and status.
        if job.job_type.lower() != "internship" or Decimal(
            str(job.programme_fee or "0.00")
        ) <= 0:
            payment_status = "not_required"
        elif payment and payment.status == "paid":
            payment_status = "paid"
        elif payment:
            payment_status = payment.status
        else:
            payment_status = "not_initiated"

        applicant_list.append({
            "application_id": application.id,
            "student_id": student.id,
            "student_name": student.name,
            "student_email": student.email,

            "cgpa": student.cgpa,
            "branch": student.branch,
            "college": student.college,
            "graduation_year": student.graduation_year,

            "technical_skills": student.technical_skills,
            "certifications": student.certifications,
            "projects": student.projects,

            "resume_available": bool(student.resume_filename),

            "resume_download_url": (
                f"/auth/applications/{application.id}/resume"
                if student.resume_filename else None
            ),

            "cover_letter": application.cover_letter,
            "status": application.status,
            "applied_at": (
                application.applied_at.isoformat()
                if application.applied_at else None
            ),

            # Payment information
            "payment_status": payment_status,
            "payment_amount": (
                str(payment.amount) if payment else
                str(job.programme_fee)
            ),
            "payment_id": payment.id if payment else None,
            "payment_date": (
                payment.paid_at.isoformat()
                if payment and payment.paid_at else None
            )
        })

    return jsonify({
        "job_id": job.id,
        "job_title": job.title,
        "total_applicants": len(applicant_list),
        "applicants": applicant_list
    }), 200



# =========================
# RECRUITER UPDATE APPLICATION STATUS
# =========================

@auth_bp.route(
    "/applications/<int:application_id>/status",
    methods=["PATCH"]
)
@role_required("recruiter")
def update_application_status(application_id):

    recruiter_id = int(get_jwt_identity())

    application = db.session.get(Application, application_id)

    if not application:
        return jsonify({
            "message": "Application not found"
        }), 404

    job = Job.query.filter_by(
        id=application.job_id,
        recruiter_id=recruiter_id
    ).first()

    if not job:
        return jsonify({"message": "Access denied"}), 403

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"message": "Invalid JSON request"}), 400

    new_status = data.get("status")

    allowed_statuses = [
        "pending",
        "shortlisted",
        "rejected",
        "accepted"
    ]

    if new_status not in allowed_statuses:
        return jsonify({
            "message": "Invalid application status"
        }), 400

    application.status = new_status
    db.session.commit()

    return jsonify({
        "message": "Application status updated successfully",
        "application_id": application.id,
        "status": application.status
    }), 200


# =========================
# RAZORPAY TEST PAYMENT
# =========================

def get_razorpay_client():
    key_id = current_app.config.get("RAZORPAY_KEY_ID")
    key_secret = current_app.config.get("RAZORPAY_KEY_SECRET")

    if not key_id or not key_secret:
        raise RuntimeError("Razorpay test credentials are not configured.")

    return razorpay.Client(auth=(key_id, key_secret))


# VERIFY PAYMENT
@auth_bp.route("/payments/verify", methods=["POST"])
@role_required("student")
def verify_payment():

    student_id = int(get_jwt_identity())

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"message": "Invalid request"}), 400

    application_id = data.get("application_id")
    order_id = data.get("razorpay_order_id")
    payment_id = data.get("razorpay_payment_id")
    signature = data.get("razorpay_signature")

    if (
        isinstance(application_id, bool)
        or not isinstance(application_id, int)
        or not all(isinstance(value, str) and value for value in [
            order_id, payment_id, signature
        ])
    ):
        return jsonify({"message": "Invalid payment details"}), 400

    application = db.session.get(Application, application_id)

    if not application or application.student_id != student_id:
        return jsonify({"message": "Application not found"}), 404

    job = db.session.get(Job, application.job_id)

    if (
        not job
        or application.status != "accepted"
        or job.job_type.lower() != "internship"
    ):
        return jsonify({"message": "Payment is not permitted"}), 400

    payment = Payment.query.filter_by(
        application_id=application.id
    ).first()

    if not payment or payment.razorpay_order_id != order_id:
        return jsonify({"message": "Payment order not found"}), 404

    if payment.status == "paid":
        return jsonify({"message": "Payment already verified"}), 200

    try:
        client = get_razorpay_client()

        client.utility.verify_payment_signature({
            "razorpay_order_id": order_id,
            "razorpay_payment_id": payment_id,
            "razorpay_signature": signature
        })

        # Confirm the actual payment status with Razorpay.
        payment_details = client.payment.fetch(payment_id)

        expected_amount = int(payment.amount * 100)

        if (
            payment_details.get("status") != "captured"
            or payment_details.get("order_id") != order_id
            or payment_details.get("amount") != expected_amount
            or payment_details.get("currency") != "INR"
        ):
            return jsonify({
                "message": "Payment has not been confirmed."
            }), 400

        payment.status = "paid"
        payment.razorpay_payment_id = payment_id
        payment.razorpay_signature = signature
        payment.paid_at = datetime.utcnow()

        db.session.commit()

        return jsonify({
            "message": "Payment verified successfully",
            "payment_status": "paid",
            "application_id": application.id
        }), 200

    except Exception:
        db.session.rollback()
        current_app.logger.exception("Payment verification failed")

        return jsonify({
            "message": "Payment verification failed."
        }), 400

@auth_bp.route("/payments/create-order", methods=["POST"])
@role_required("student")
def create_payment_order():

    student_id = int(get_jwt_identity())
    data = request.get_json() or {}

    try:
        application_id = int(data.get("application_id"))
    except (TypeError, ValueError):
        return jsonify({"message": "Invalid application ID."}), 400

    application = db.session.get(Application, application_id)

    if not application or application.student_id != student_id:
        return jsonify({"message": "Application not found."}), 404

    job = db.session.get(Job, application.job_id)

    if not job:
        return jsonify({"message": "Opportunity not found."}), 404

    if application.status != "accepted":
        return jsonify({"message": "Application must be accepted first."}), 400

    if str(job.job_type).lower() != "internship":
        return jsonify({"message": "Payment is only applicable to internships."}), 400

    fee = Decimal(str(job.programme_fee or "0.00"))

    if fee <= 0:
        return jsonify({"message": "This internship does not require payment."}), 400

    payment = Payment.query.filter_by(
        application_id=application.id
    ).first()

    if payment and payment.status == "paid":
        return jsonify({"message": "Payment is already completed."}), 400

    try:
        client = get_razorpay_client()

        if payment and payment.razorpay_order_id:
            order_id = payment.razorpay_order_id

        else:
            amount_paise = int(fee * 100)

            order = client.order.create({
                "amount": amount_paise,
                "currency": "INR",
                "receipt": f"application_{application.id}",
                "notes": {
                    "application_id": str(application.id),
                    "student_id": str(student_id)
                }
            })

            order_id = order["id"]

        if not payment:
            payment = Payment(
                application_id=application.id,
                amount=fee,
                status="pending"
            )
            db.session.add(payment)

        payment.amount = fee
        payment.razorpay_order_id = order_id

        db.session.commit()

        return jsonify({
            "key_id": current_app.config["RAZORPAY_KEY_ID"],
            "order_id": order_id,
            "amount": int(fee * 100),
            "currency": "INR",
            "application_id": application.id,
            "job_title": job.title
        }), 200

    except Exception:
        db.session.rollback()
        current_app.logger.exception("Payment order creation failed.")

        return jsonify({
            "message": "Unable to create payment order."
        }), 500

        
# =========================
# ADMIN MANAGEMENT ROUTES
# =========================

@auth_bp.route("/admin/users", methods=["GET"])
@role_required("admin")
def admin_get_users():

    users = User.query.order_by(User.created_at.desc()).all()

    return jsonify({
        "users": [
            {
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "role": user.role,
                "is_approved": user.is_approved,
                "is_active": user.is_active,
                "created_at": (
                    user.created_at.isoformat()
                    if user.created_at else None
                )
            }
            for user in users
        ]
    }), 200

@auth_bp.route("/admin/jobs", methods=["GET"])
@role_required("admin")
def admin_get_jobs():

    jobs = Job.query.order_by(Job.created_at.desc()).all()

    job_list = []

    for job in jobs:

        recruiter = db.session.get(User, job.recruiter_id)

        job_list.append({
            "id": job.id,
            "title": job.title,
            "description": job.description,
            "job_type": job.job_type,
            "programme_fee": str(job.programme_fee or Decimal("0.00")),
            "location": job.location,
            "status": job.status,
            "recruiter_name": recruiter.name if recruiter else None,
            "created_at": (
                job.created_at.isoformat()
                if job.created_at else None
            )
        })

    return jsonify({"jobs": job_list}), 200

# =========================
# ADMIN VIEW ALL APPLICATIONS
# =========================

@auth_bp.route("/admin/applications", methods=["GET"])
@role_required("admin")
def admin_get_applications():

    applications = Application.query.order_by(
        Application.applied_at.desc()
    ).all()

    application_list = []

    for application in applications:

        student = db.session.get(User, application.student_id)
        job = db.session.get(Job, application.job_id)

        if not student or not job:
            continue

        recruiter = db.session.get(User, job.recruiter_id)

        application_list.append({
            "application_id": application.id,

            # Student details
            "student_id": student.id,
            "student_name": student.name,
            "student_email": student.email,
            "cgpa": student.cgpa,
            "branch": student.branch,
            "college": student.college,
            "graduation_year": student.graduation_year,
            "technical_skills": student.technical_skills,
            "certifications": student.certifications,
            "projects": student.projects,

            # Opportunity details
            "job_id": job.id,
            "job_title": job.title,
            "job_type": job.job_type,
            "job_location": job.location,
            "recruiter_name": recruiter.name if recruiter else "Unknown",

            # Application details
            "cover_letter": application.cover_letter,
            "status": application.status,
            "applied_at": (
                application.applied_at.isoformat()
                if application.applied_at else None
            ),

            # Private resume access
            "resume_available": bool(student.resume_filename),
            "resume_download_url": (
                f"/auth/admin/applications/{application.id}/resume"
                if student.resume_filename else None
            )
        })

    return jsonify({
        "total_applications": len(application_list),
        "applications": application_list
    }), 200


# =========================
# ADMIN VIEW STUDENT RESUME
# =========================

@auth_bp.route(
    "/admin/applications/<int:application_id>/resume",
    methods=["GET"]
)
@role_required("admin")
def admin_download_applicant_resume(application_id):

    application = db.session.get(Application, application_id)

    if not application:
        return jsonify({"message": "Application not found"}), 404

    student = db.session.get(User, application.student_id)

    if not student or not student.resume_filename:
        return jsonify({"message": "Resume not available"}), 404

    upload_folder = current_app.config["RESUME_UPLOAD_FOLDER"]

    return send_from_directory(
        upload_folder,
        student.resume_filename,
        as_attachment=True,
        download_name=(
            student.resume_original_name or "Student_Resume.pdf"
        )
    )


@auth_bp.route("/admin/jobs/<int:job_id>/status", methods=["PATCH"])
@role_required("admin")
def admin_update_job_status(job_id):

    job = db.session.get(Job, job_id)

    if not job:
        return jsonify({"message": "Job not found"}), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"message": "Invalid request data"}), 400

    new_status = data.get("status")

    if new_status not in ["open", "closed"]:
        return jsonify({
            "message": "Status must be open or closed"
        }), 400

    job.status = new_status
    db.session.commit()

    return jsonify({
        "message": "Job status updated successfully",
        "job_id": job.id,
        "status": job.status
    }), 200

# =========================
# ADMIN ACCOUNT MANAGEMENT
# =========================

@auth_bp.route("/admin/users/<int:user_id>/status", methods=["PATCH"])
@role_required("admin")
def admin_update_user_status(user_id):

    admin_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)

    if not user:
        return jsonify({"message": "User not found"}), 404

    if user.id == admin_id:
        return jsonify({
            "message": "You cannot change your own account status."
        }), 403

    if user.role == "admin":
        return jsonify({
            "message": "Administrator accounts cannot be modified here."
        }), 403

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"message": "Invalid request data"}), 400

    action = data.get("action")

    if action == "approve":
        user.is_approved = True
        user.is_active = True
        message = "Account approved successfully."

    elif action == "suspend":
        user.is_active = False
        message = "Account suspended successfully."

    elif action == "reactivate":
        user.is_approved = True
        user.is_active = True
        message = "Account reactivated successfully."

    else:
        return jsonify({
            "message": "Invalid account action."
        }), 400

    db.session.commit()

    return jsonify({
        "message": message,
        "user": {
            "id": user.id,
            "is_approved": user.is_approved,
            "is_active": user.is_active
        }
    }), 200


# =========================
# ADMIN SAFE USER DELETION
# =========================

@auth_bp.route("/admin/users/<int:user_id>", methods=["DELETE"])
@role_required("admin")
def admin_delete_user(user_id):

    admin_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)

    if not user:
        return jsonify({"message": "User not found"}), 404

    if user.id == admin_id or user.role == "admin":
        return jsonify({
            "message": "Administrator accounts cannot be deleted here."
        }), 403

    # Protect existing platform records.
    has_applications = Application.query.filter(
        (Application.student_id == user.id)
    ).first()

    has_jobs = Job.query.filter_by(
        recruiter_id=user.id
    ).first()

    has_company = Company.query.filter_by(
        recruiter_id=user.id
    ).first()

    has_notifications = Notification.query.filter_by(
        user_id=user.id
    ).first()

    if any([
        has_applications,
        has_jobs,
        has_company,
        has_notifications
    ]):
        return jsonify({
            "message": (
                "This account has linked platform records. "
                "Suspend it instead of deleting it."
            )
        }), 409

    # Remove the user's private resume, if present.
    if user.resume_filename:
        import os

        resume_path = os.path.join(
            current_app.config["RESUME_UPLOAD_FOLDER"],
            user.resume_filename
        )

        if os.path.isfile(resume_path):
            os.remove(resume_path)

    db.session.delete(user)
    db.session.commit()

    return jsonify({
        "message": "User account deleted successfully."
    }), 200


# =========================
# ADMIN VIEW ALL PAYMENTS
# =========================

@auth_bp.route("/admin/payments", methods=["GET"])
@role_required("admin")
def admin_get_payments():

    payments = Payment.query.order_by(
        Payment.created_at.desc()
    ).all()

    payment_list = []

    for payment in payments:

        application = db.session.get(
            Application,
            payment.application_id
        )

        if not application:
            continue

        student = db.session.get(
            User,
            application.student_id
        )

        job = db.session.get(
            Job,
            application.job_id
        )

        if not student or not job:
            continue

        recruiter = db.session.get(
            User,
            job.recruiter_id
        )

        payment_list.append({
            # Payment details
            "payment_id": payment.id,
            "amount": str(payment.amount),
            "status": payment.status,
            "payment_provider": payment.payment_provider,
            "razorpay_order_id": payment.razorpay_order_id,
            "razorpay_payment_id": payment.razorpay_payment_id,

            "created_at": (
                payment.created_at.isoformat()
                if payment.created_at else None
            ),

            "paid_at": (
                payment.paid_at.isoformat()
                if payment.paid_at else None
            ),

            # Application details
            "application_id": application.id,
            "application_status": application.status,

            # Student details
            "student_id": student.id,
            "student_name": student.name,
            "student_email": student.email,

            # Internship details
            "job_id": job.id,
            "job_title": job.title,
            "job_type": job.job_type,

            # Recruiter details
            "recruiter_name": (
                recruiter.name if recruiter else "Unknown"
            )
        })

    return jsonify({
        "total_payments": len(payment_list),
        "total_amount_received": str(
            sum(
                (p.amount for p in payments if p.status == "paid"),
                Decimal("0.00")
            )
        ),
        "payments": payment_list
    }), 200
