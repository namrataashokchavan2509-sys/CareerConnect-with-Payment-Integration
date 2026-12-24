
import { useEffect, useState } from "react";
import {
  Briefcase,
  FileText,
  LogOut,
  MapPin,
  UserRound,
  GraduationCap,
  Code,
  Award,
  FolderKanban,
  Save,
  X,
  Send,
  Upload,
  Download
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const emptyProfile = {
  cgpa: "",
  branch: "",
  college: "",
  graduation_year: "",
  technical_skills: "",
  certifications: "",
  projects: ""
};

function StudentDashboard({ page = "dashboard" }) {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [profile, setProfile] = useState(emptyProfile);

  const [loading, setLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [resumeUploaded, setResumeUploaded] = useState(false);
  const [resumeOriginalName, setResumeOriginalName] = useState("");
  const [resumeUploading, setResumeUploading] = useState(false);
  const [profilePrompt, setProfilePrompt] = useState("");
  const [processingPayment, setProcessingPayment] = useState(null);

  const [selectedJob, setSelectedJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [submittingApplication, setSubmittingApplication] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const user = JSON.parse(
    localStorage.getItem("careerconnect_user") || "{}"
  );

  const internships = jobs.filter(
  (job) =>
    String(job.job_type).toLowerCase() === "internship"
);

const jobOpportunities = jobs.filter(
  (job) =>
    String(job.job_type).toLowerCase() !== "internship"
);

const displayedJobs =
  page === "internships"
    ? internships
    : page === "jobs"
      ? jobOpportunities
      : [];

  const loadDashboard = async () => {
    try {
      setError("");

      const [
        jobsResponse,
        applicationsResponse,
        profileResponse
      ] = await Promise.all([
        api.get("/auth/jobs"),
        api.get("/auth/my-applications"),
        api.get("/auth/profile")
      ]);
      console.log("JOBS:", jobsResponse.data);
      console.log("APPLICATIONS:", applicationsResponse.data);
      console.table(
  applicationsResponse.data.applications.map((app) => ({
    application_id: app.application_id,
    job_title: app.job_title,
    job_type: app.job_type,
    programme_fee: app.programme_fee,
    status: app.status,
    payment_status: app.payment_status
  }))
);
      console.log("PROFILE:", profileResponse.data);
      setJobs(jobsResponse.data.jobs || []);
      console.log(
  "MY APPLICATIONS RESPONSE:",
  applicationsResponse.data
);

console.log(
  "JOBS RESPONSE:",
  jobsResponse.data
);

setApplications(
  applicationsResponse.data.applications || []
);

      const savedProfile = profileResponse.data.user;
      setProfileSaved(
  savedProfile.cgpa !== null &&
  savedProfile.cgpa !== undefined &&
  Number(savedProfile.cgpa) >= 0 &&
  Number(savedProfile.cgpa) <= 10 &&
  Boolean(savedProfile.branch?.trim()) &&
  Boolean(savedProfile.college?.trim()) &&
  Boolean(savedProfile.graduation_year) &&
  Boolean(savedProfile.technical_skills?.trim())
);
      setResumeUploaded(savedProfile.resume_uploaded || false);
      setResumeOriginalName(savedProfile.resume_original_name || "");

      setProfile({
        cgpa: savedProfile.cgpa ?? "",
        branch: savedProfile.branch || "",
        college: savedProfile.college || "",
        graduation_year: savedProfile.graduation_year ?? "",
        technical_skills: savedProfile.technical_skills || "",
        certifications: savedProfile.certifications || "",
        projects: savedProfile.projects || ""
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleProfileChange = (event) => {
  const { name, value } = event.target;

  setProfile((previous) => ({
    ...previous,
    [name]: value
  }));

  setProfileSaved(false);
};

  const saveProfile = async (event) => {
  event.preventDefault();

  setError("");
  setMessage("");

  try {
    setProfileSaving(true);

    const payload = {
      ...profile,
      cgpa: profile.cgpa === "" ? null : Number(profile.cgpa),
      graduation_year:
        profile.graduation_year === ""
          ? null
          : Number(profile.graduation_year)
    };

    const response = await api.put("/auth/profile", payload);
    const saved = response.data.user;

    const updatedProfile = {
      cgpa: saved.cgpa ?? "",
      branch: saved.branch || "",
      college: saved.college || "",
      graduation_year: saved.graduation_year ?? "",
      technical_skills: saved.technical_skills || "",
      certifications: saved.certifications || "",
      projects: saved.projects || ""
    };

    setProfile(updatedProfile);

    const complete =
      updatedProfile.cgpa !== "" &&
      Number(updatedProfile.cgpa) >= 0 &&
      Number(updatedProfile.cgpa) <= 10 &&
      Boolean(updatedProfile.branch.trim()) &&
      Boolean(updatedProfile.college.trim()) &&
      Boolean(updatedProfile.graduation_year) &&
      Boolean(updatedProfile.technical_skills.trim());

    setProfileSaved(complete);

    if (complete && resumeUploaded && selectedJob) {
      setProfileOpen(false);
      setProfilePrompt("");
      setMessage("Profile completed! Now submit your application.");
    } else if (complete && !resumeUploaded) {
      setProfilePrompt(
        "Your academic profile is saved. Please upload your PDF resume to continue."
      );
      setMessage("Profile saved successfully!");
    } else {
      setMessage("Your student profile has been saved successfully!");
    }

  } catch (err) {
    setError(
      err.response?.data?.message ||
      "Unable to save your profile."
    );
  } finally {
    setProfileSaving(false);
  }
};

  const uploadResume = async (event) => {
  const file = event.target.files?.[0];

  if (!file) return;

  setError("");
  setMessage("");

  if (
    file.type !== "application/pdf" ||
    !file.name.toLowerCase().endsWith(".pdf")
  ) {
    setError("Please select a valid PDF resume.");
    event.target.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    setError("Resume size must not exceed 5 MB.");
    event.target.value = "";
    return;
  }

  const formData = new FormData();
  formData.append("resume", file);

  try {
    setResumeUploading(true);

    const response = await api.post(
  "/auth/profile/resume",
  formData
);

    setResumeUploaded(true);
setResumeOriginalName(
  response.data.resume_original_name
);

if (profileSaved && selectedJob) {
  setProfileOpen(false);
  setProfilePrompt("");
  setMessage(
    "Your profile and resume are ready! Now submit your application."
  );
} else {
  setMessage("Your PDF resume has been uploaded successfully!");
}
  } catch (err) {
    console.log("Resume upload error:", err.response?.data);
    console.log("HTTP status:", err.response?.status);
    setError(
      err.response?.data?.message ||
      "Unable to upload your resume."
    );
  } finally {
    setResumeUploading(false);
    event.target.value = "";
  }
};
const openApplicationForm = (job) => {
  const profileComplete =
    profileSaved &&
    profile.cgpa !== "" &&
    Number(profile.cgpa) >= 0 &&
    Number(profile.cgpa) <= 10 &&
    profile.branch.trim() &&
    profile.college.trim() &&
    profile.graduation_year !== "" &&
    profile.technical_skills.trim() &&
    resumeUploaded;

  setError("");
  setMessage("");

  if (!profileComplete) {
    // Preserve the job the student wants to apply for.
    setSelectedJob(job);

    setProfilePrompt(
      "Complete and save your academic details, then upload your PDF resume to continue applying."
    );

    setProfileOpen(true);
    return;
  }

  setProfilePrompt("");
  setSelectedJob(job);
  setCoverLetter("");
};

const submitApplication = async (event) => {
  event.preventDefault();

  setError("");
  setMessage("");

  if (!selectedJob) {
    setError("Please select an opportunity first.");
    return;
  }

  if (
    !profileSaved ||
    profile.cgpa === "" ||
    Number(profile.cgpa) < 0 ||
    Number(profile.cgpa) > 10 ||
    !profile.branch.trim() ||
    !profile.college.trim() ||
    !profile.graduation_year ||
    !profile.technical_skills.trim() ||
    !resumeUploaded
  ) {
    setError(
      "Please complete your profile and upload your PDF resume before applying."
    );

    setProfilePrompt(
      "Complete all required profile details and upload your PDF resume."
    );

    setProfileOpen(true);
    return;
  }

  if (!coverLetter.trim()) {
    setError("Please write a cover letter before applying.");
    return;
  }

  try {
    setSubmittingApplication(true);

    await api.post(
      `/auth/jobs/${selectedJob.id}/apply`,
      {
        cover_letter: coverLetter.trim()
      }
    );

    setSelectedJob(null);
    setCoverLetter("");

    setMessage(
      "Your application has been submitted successfully!"
    );

    await loadDashboard();

  } catch (err) {
    if (err.response?.data?.profile_incomplete) {
      setProfileSaved(false);
      setProfilePrompt(
        "Please complete your profile and upload your PDF resume."
      );
      setProfileOpen(true);
    }

    setError(
      err.response?.data?.message ||
      "Unable to submit your application."
    );

  } finally {
    setSubmittingApplication(false);
  }
};

  const handlePayment = async (application) => {
  setError("");
  setMessage("");

  try {
    setProcessingPayment(application.application_id);

    // Create a payment order through Flask.
    const response = await api.post(
      "/auth/payments/create-order",
      {
        application_id: application.application_id
      }
    );

    const order = response.data;

    // Load Razorpay Checkout.
    if (!window.Razorpay) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = resolve;
        script.onerror = reject;
        document.body.appendChild(script);
      });
    }

    const options = {
      key: order.key_id,
      amount: order.amount,
      currency: order.currency,
      name: "CareerConnect",
      description: `Internship Fee - ${order.job_title}`,
      order_id: order.order_id,

      handler: async function (paymentResponse) {
        try {
          const verification = await api.post(
            "/auth/payments/verify",
            {
              application_id: application.application_id,
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature
            }
          );

          setMessage(
            verification.data.message ||
            "Payment successful!"
          );

          await loadDashboard();

        } catch (err) {
          setError(
            err.response?.data?.message ||
            "Payment verification failed. Please contact support."
          );
        } finally {
          setProcessingPayment(null);
        }
      },

      modal: {
        ondismiss: () => {
          setProcessingPayment(null);
        }
      },

      theme: {
        color: "#7c3aed"
      }
    };

    const checkout = new window.Razorpay(options);

    checkout.on("payment.failed", function () {
      setError("Payment was unsuccessful. You can try again.");
      setProcessingPayment(null);
    });

    checkout.open();

  } catch (err) {
    setError(
      err.response?.data?.message ||
      "Unable to start payment."
    );

    setProcessingPayment(null);
  }
};

  const logout = () => {
    localStorage.removeItem("careerconnect_token");
    localStorage.removeItem("careerconnect_user");
    navigate("/");
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
  <div>
    <h1>CareerConnect</h1>
    <p>Student Workspace</p>
  </div>

  <div className="dashboard-header-actions">
    <button
      type="button"
      className="profile-icon-button"
      onClick={() => {
        setProfilePrompt("");
        setProfileOpen(true);
      }}
      title="My Profile"
      aria-label="Open My Profile"
    >
      <UserRound size={21} />
    </button>

    <button className="logout-button" onClick={logout}>
      <LogOut size={17} />
      Logout
    </button>
  </div>
</header>

<nav className="student-navigation">
  <button
    type="button"
    className={page === "dashboard" ? "active" : ""}
    onClick={() => navigate("/student-dashboard")}
  >
    Dashboard
  </button>

  <button
    type="button"
    className={page === "internships" ? "active" : ""}
    onClick={() => navigate("/student/internships")}
  >
    <GraduationCap size={17} />
    Internships
  </button>

  <button
    type="button"
    className={page === "jobs" ? "active" : ""}
    onClick={() => navigate("/student/jobs")}
  >
    <Briefcase size={17} />
    Jobs
  </button>

  <button
    type="button"
    onClick={() => {
      setProfilePrompt("");
      setProfileOpen(true);
    }}
  >
    <UserRound size={17} />
    My Profile
  </button>
</nav>

      <main className="dashboard-content">

        <section className="welcome-section">
          <div>
            <p className="eyebrow">STUDENT DASHBOARD</p>
            <h2>Welcome, {user.name || "Student"}!</h2>
            <p>
              Discover opportunities and take the next step
              in your career.
            </p>
          </div>
        </section>
      {page === "dashboard" && (
        <section className="stats-grid">
          <div className="stat-card">
            <Briefcase />
            <div>
              <h3>{jobs.length}</h3>
              <p>Available Opportunities</p>
            </div>
          </div>

          <div className="stat-card">
            <FileText />
            <div>
              <h3>{applications.length}</h3>
              <p>My Applications</p>
            </div>
          </div>
        </section>
      )}

        {error && (
          <div className="error-message">{error}</div>
        )}

        {message && (
          <div className="success-message">{message}</div>
        )}

        
{/* STUDENT PROFILE DRAWER */}

{profileOpen && (
  <div
    className="student-profile-overlay"
    onClick={() => setProfileOpen(false)}
  >
    <aside
      className="student-profile-drawer"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="student-profile-drawer-header">
        <div>
          <p className="eyebrow">CAREERCONNECT</p>
          <h2>My Student Profile</h2>
          <p>Manage your academic and professional details.</p>
        </div>

        <button
          type="button"
          className="profile-close-button"
          onClick={() => setProfileOpen(false)}
          aria-label="Close profile"
        >
          <X size={22} />
        </button>
      </div>

      <div className="student-profile-drawer-body">

        {profilePrompt && (
          <div className="profile-completion-prompt">
            {profilePrompt}
          </div>
        )}

        {error && (
          <div className="error-message">{error}</div>
        )}

        {message && (
          <div className="success-message">{message}</div>
        )}

        <form onSubmit={saveProfile}>
          <div className="profile-form-grid">

            <div className="profile-field">
              <label>CGPA *</label>
              <input
                type="number"
                name="cgpa"
                min="0"
                max="10"
                step="0.01"
                value={profile.cgpa}
                onChange={handleProfileChange}
                placeholder="Example: 8.50"
                required
              />
            </div>

            <div className="profile-field">
              <label>Branch / Department *</label>
              <input
                type="text"
                name="branch"
                value={profile.branch}
                onChange={handleProfileChange}
                placeholder="Computer Science"
                maxLength="150"
                required
              />
            </div>

            <div className="profile-field full-width">
              <label>College Name *</label>
              <input
                type="text"
                name="college"
                value={profile.college}
                onChange={handleProfileChange}
                placeholder="Enter your college"
                maxLength="200"
                required
              />
            </div>

            <div className="profile-field full-width">
              <label>Graduation Year *</label>
              <input
                type="number"
                name="graduation_year"
                min="2000"
                max="2100"
                value={profile.graduation_year}
                onChange={handleProfileChange}
                placeholder="Example: 2027"
                required
              />
            </div>

            <div className="profile-field full-width">
              <label>
                <Code size={16} /> Technical Skills *
              </label>
              <textarea
                name="technical_skills"
                value={profile.technical_skills}
                onChange={handleProfileChange}
                placeholder="Java, Python, React, SQL, HTML, CSS..."
                rows="3"
                maxLength="5000"
                required
              />
            </div>

            <div className="profile-field full-width">
              <label>
                <Award size={16} /> Certifications
              </label>
              <textarea
                name="certifications"
                value={profile.certifications}
                onChange={handleProfileChange}
                placeholder="Mention your courses and certifications"
                rows="3"
                maxLength="5000"
              />
            </div>

            <div className="profile-field full-width">
              <label>
                <FolderKanban size={16} /> Projects
              </label>
              <textarea
                name="projects"
                value={profile.projects}
                onChange={handleProfileChange}
                placeholder="Describe your academic or personal projects"
                rows="3"
                maxLength="5000"
              />
            </div>

          </div>

          <button
            type="submit"
            className="primary-button profile-save-button"
            disabled={profileSaving}
          >
            <Save size={17} />
            {profileSaving ? "Saving..." : "Save Profile"}
          </button>
        </form>

        <div className="profile-resume-upload">
          <h3>
            <FileText size={19} /> Resume (PDF)
          </h3>

          <p>
            Upload your latest resume. PDF only, maximum 5 MB.
          </p>

          {resumeUploaded ? (
            <div className="resume-upload-success">
              <FileText size={20} />
              <span>{resumeOriginalName}</span>
              <span className="resume-status">Uploaded</span>
            </div>
          ) : (
            <p className="resume-missing">
              No resume uploaded yet.
            </p>
          )}

          <label className="resume-upload-button">
            <Upload size={17} />
            {resumeUploading
              ? "Uploading..."
              : resumeUploaded
                ? "Replace Resume"
                : "Upload PDF Resume"}

            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={uploadResume}
              disabled={resumeUploading}
              hidden
            />
          </label>
        </div>

      </div>
    </aside>
  </div>
)}


        {/* INTERNSHIP / JOB OPPORTUNITIES */}

{(page === "internships" || page === "jobs") && (
  <section className="dashboard-section">
    <div className="section-heading">
      <div>
        <p className="eyebrow">
          {page === "internships"
            ? "CAREERCONNECT INTERNSHIPS"
            : "CAREERCONNECT JOBS"}
        </p>

        <h2>
          {page === "internships"
            ? "Internship Opportunities"
            : "Job Opportunities"}
        </h2>

        <p>
          {page === "internships"
            ? "Explore internships and gain practical experience."
            : "Discover job opportunities that match your skills."}
        </p>
      </div>
    </div>

    <div className="job-grid">
      {displayedJobs.length === 0 ? (
        <p className="empty-state">
          No {page === "internships" ? "internships" : "jobs"}
          {" "}available right now.
        </p>
      ) : (
        displayedJobs.map((job) => {
          const alreadyApplied = applications.some(
            (application) =>
              String(application.job_id) === String(job.id)
          );

          return (
            <article className="job-card" key={job.id}>
              <span className="job-type">
                {job.job_type}
              </span>

              <h3>{job.title}</h3>

              <p className="company-name">
                {job.company || job.company_name || "Company"}
              </p>

              <p className="job-description">
                {job.description}
              </p>
              {page === "internships" && (
  <div className="programme-fee">
    <strong>Programme Fee:</strong>{" "}
    {Number(job.programme_fee || 0) === 0
      ? "Free"
      : `₹${Number(job.programme_fee).toFixed(2)}`}
  </div>
)}
              <div className="job-location">
                <MapPin size={16} />
                {job.location || "Location not specified"}
              </div>

              <button
                type="button"
                className="primary-button"
                disabled={alreadyApplied}
                onClick={() => openApplicationForm(job)}
              >
                {alreadyApplied
                  ? "Already Applied"
                  : "Apply Now"}
              </button>
            </article>
          );
        })
      )}
    </div>
  </section>
)}

        {/* APPLICATION FORM */}

        
{selectedJob && (page === "internships" || page === "jobs") && (
  <div className="application-modal-overlay" onClick={() => setSelectedJob(null)}>
    <div
      className="application-modal"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="application-modal-header">
        <div>
          <h2>Apply for Opportunity</h2>
          <p>{selectedJob.title}</p>
        </div>

        <button
          type="button"
          className="modal-close-button"
          onClick={() => setSelectedJob(null)}
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={submitApplication}>
        <label htmlFor="coverLetter">Cover Letter</label>

        <textarea
          id="coverLetter"
          value={coverLetter}
          onChange={(e) => setCoverLetter(e.target.value)}
          placeholder="Explain why you are suitable for this opportunity..."
          rows={7}
          required
        />

        <div className="application-modal-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => setSelectedJob(null)}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-button"
            disabled={submittingApplication}
          >
            {submittingApplication ? "Submitting..." : "Submit Application"}
          </button>
        </div>
      </form>
    </div>
  </div>
)}

        
        {page === "dashboard" && (
        <>
        {/* MY APPLICATIONS */}

        <section className="dashboard-section">
          <h2>My Applications</h2>

          <p className="section-description">
            Keep track of your submitted applications.
          </p>

          <div className="application-list">
            {applications.length === 0 ? (
              <p className="empty-state">
                You haven't applied for any opportunities yet.
              </p>
            ) : (
              applications.map((application) => (
                <div
                  className="application-card"
                  key={
                    application.application_id ||
                    application.id
                  }
                >
                  <div>
                    <h3>{application.job_title}</h3>
                    {application.job_type === "internship" && (
  <p className="application-fee">
    <strong>Programme Fee:</strong>{" "}
    {Number(application.programme_fee || 0) === 0
      ? "Free"
      : `₹${Number(application.programme_fee).toFixed(2)}`}
  </p>
)}
                    <p>
                      Applied on:{" "}
                      {application.applied_at
                        ? new Date(
                            application.applied_at
                          ).toLocaleDateString()
                        : "Date unavailable"}
                    </p>
                  </div>

                  <div className="application-card-actions">

  <span className={`status-badge ${application.status}`}>
    {application.status}
  </span>

  {application.job_type === "internship" &&
    application.status === "accepted" &&
    Number(application.programme_fee || 0) > 0 && (

      application.payment_status === "paid" ? (

        <span className="payment-success">
          Payment Successful
        </span>

      ) : (

        <button
          type="button"
          className="primary-button pay-now-button"
          disabled={
            processingPayment === application.application_id
          }
          onClick={() => handlePayment(application)}
        >
          {processingPayment === application.application_id
            ? "Processing..."
            : "Pay Now"}
        </button>

      )
  )}

</div>
                </div>
              ))
            )}
          </div>
        </section>
        </>
        )}

      </main>
    </div>
  );
}

export default StudentDashboard;
