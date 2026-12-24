
import { useEffect, useState } from "react";
import {
  Briefcase,
  LogOut,
  PlusCircle,
  Trash2,
  Users,
  ChevronDown,
  ChevronUp,
  Mail,
  CalendarDays,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function RecruiterDashboard() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [expandedJobId, setExpandedJobId] = useState(null);
  const [applicantsByJob, setApplicantsByJob] = useState({});
  const [loadingApplicantsFor, setLoadingApplicantsFor] = useState(null);
  const [updatingApplication, setUpdatingApplication] = useState(null);
  const [showOpportunityForm, setShowOpportunityForm] = useState(false);

  const [formData, setFormData] = useState({
  title: "",
  description: "",
  job_type: "internship",
  programme_fee: "0",
  location: "",
  skills_required: "",
  deadline: "",
});

  const user = JSON.parse(
    localStorage.getItem("careerconnect_user") || "{}"
  );
   
  const viewApplicantResume = async (applicant) => {
    if (!applicant.resume_available || !applicant.resume_download_url) {
      setError("Resume is not available for this applicant.");
      return;
   }

  // Open a tab immediately so the browser does not block the PDF preview.
  const previewWindow = window.open("about:blank", "_blank");

  if (!previewWindow) {
    setError("Please allow pop-ups to view the resume.");
    return;
  }

  try {
    const response = await api.get(
      applicant.resume_download_url,
      { responseType: "blob" }
    );

    const pdfBlob = new Blob([response.data], {
      type: "application/pdf",
    });

    const resumeUrl = URL.createObjectURL(pdfBlob);

    previewWindow.location.href = resumeUrl;

    window.setTimeout(() => {
      URL.revokeObjectURL(resumeUrl);
    }, 60000);

  } catch (err) {
    previewWindow.close();

    setError(
      err.response?.data?.message ||
      "Unable to open this student's resume."
    );
  }
  };

  const loadJobs = async () => {
    try {
      const response = await api.get("/auth/my-jobs");
      setJobs(response.data.jobs || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your job postings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

 const handleChange = (e) => {
  const { name, value } = e.target;

  setFormData((previous) => ({
    ...previous,
    [name]: value,
  }));
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await api.post("/auth/jobs", formData);

      setMessage("Opportunity created successfully!");

      setFormData({
        title: "",
        description: "",
        job_type: "internship",
        location: "",
        skills_required: "",
        deadline: "",
      });

      await loadJobs();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create opportunity."
      );
    }
  };

  const toggleStatus = async (job) => {
    setError("");
    setMessage("");

    try {
      const newStatus = job.status === "open" ? "closed" : "open";

      await api.patch(`/auth/jobs/${job.id}/status`, {
        status: newStatus,
      });

      setMessage("Opportunity status updated!");
      await loadJobs();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update opportunity status."
      );
    }
  };

  const deleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this opportunity?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      await api.delete(`/auth/jobs/${jobId}`);

      if (expandedJobId === jobId) {
        setExpandedJobId(null);
      }

      setMessage("Opportunity deleted successfully!");
      await loadJobs();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete opportunity."
      );
    }
  };

  const toggleApplicants = async (jobId) => {
    setError("");
    setMessage("");

    if (expandedJobId === jobId) {
      setExpandedJobId(null);
      return;
    }

    setExpandedJobId(jobId);
    setLoadingApplicantsFor(jobId);

    try {
      const response = await api.get(
        `/auth/jobs/${jobId}/applicants`
      );

      setApplicantsByJob((previous) => ({
        ...previous,
        [jobId]: response.data.applicants || [],
      }));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load applicants."
      );
    } finally {
      setLoadingApplicantsFor(null);
    }
  };

  const handleApplicantStatusChange = (jobId, applicationId, newStatus) => {
    setApplicantsByJob((previous) => ({
      ...previous,
      [jobId]: (previous[jobId] || []).map((applicant) =>
        applicant.application_id === applicationId
          ? { ...applicant, status: newStatus }
          : applicant
      ),
    }));
  };

  const updateApplicantStatus = async (jobId, applicant) => {
    setError("");
    setMessage("");
    setUpdatingApplication(applicant.application_id);

    try {
      const response = await api.patch(
        `/auth/applications/${applicant.application_id}/status`,
        {
          status: applicant.status,
        }
      );

      setMessage(
        response.data.message || "Application status updated successfully!"
      );

      // Refresh applicants to confirm the saved status.
      const refreshed = await api.get(
        `/auth/jobs/${jobId}/applicants`
      );

      setApplicantsByJob((previous) => ({
        ...previous,
        [jobId]: refreshed.data.applicants || [],
      }));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update application status."
      );

      // Reload the original saved status if the update failed.
      try {
        const refreshed = await api.get(
          `/auth/jobs/${jobId}/applicants`
        );

        setApplicantsByJob((previous) => ({
          ...previous,
          [jobId]: refreshed.data.applicants || [],
        }));
      } catch {
        // Keep the original error message.
      }
    } finally {
      setUpdatingApplication(null);
    }
  };

  const logout = () => {
    localStorage.removeItem("careerconnect_token");
    localStorage.removeItem("careerconnect_user");
    navigate("/");
  };

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>CareerConnect</h1>
          <p>Recruiter Workspace</p>
        </div>

        <button className="logout-button" onClick={logout}>
          <LogOut size={17} /> Logout
        </button>
      </header>

      <main className="dashboard-content">
        <section className="welcome-section">
          <div>
            <p className="eyebrow">RECRUITER DASHBOARD</p>
            <h2>Welcome, {user.name || "Recruiter"}!</h2>
            <p>
              Publish opportunities and connect with talented candidates.
            </p>
          </div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <Briefcase />
            <div>
              <h3>{jobs.length}</h3>
              <p>Your Opportunities</p>
            </div>
          </div>
        </section>

        {error && <div className="error-message">{error}</div>}
        {message && <div className="success-message">{message}</div>}

        
<section className="dashboard-section">
  <div className="section-heading">
    <div>
      <h2>Publish an Opportunity</h2>
      <p>Add a new job or internship for students.</p>
    </div>

    <button
      type="button"
      className="secondary-button"
      onClick={() =>
        setShowOpportunityForm((previous) => !previous)
      }
    >
      <PlusCircle size={18} />
      {showOpportunityForm
        ? "Cancel"
        : "Post New Opportunity"}
    </button>
  </div>

  {showOpportunityForm && (
    <form className="job-form" onSubmit={handleSubmit}>
      <label>Opportunity Title</label>
      <input
        name="title"
        value={formData.title}
        onChange={handleChange}
        placeholder="e.g. Python Developer Intern"
        maxLength={150}
        required
      />

      <label>Description</label>
      <textarea
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder="Describe the opportunity and responsibilities"
        rows={4}
        required
      />

      <label>Opportunity Type</label>
      <select
        name="job_type"
        value={formData.job_type}
        onChange={handleChange}
      >
        <option value="internship">Internship</option>
        <option value="full-time">Full-time</option>
        <option value="part-time">Part-time</option>
        <option value="contract">Contract</option>
      </select>
      {formData.job_type === "internship" && (
  <>
    <label>Programme Fee (₹)</label>
    <input
      type="number"
      name="programme_fee"
      value={formData.programme_fee}
      onChange={handleChange}
      min="0"
      max="99999999.99"
      step="0.01"
      placeholder="Enter internship programme fee"
      required
    />
    <small>
      This fee will be displayed to students before they apply.
    </small>
  </>
)}

      <label>Location</label>
      <input
        name="location"
        value={formData.location}
        onChange={handleChange}
        placeholder="e.g. Bengaluru / Remote"
      />

      <label>Required Skills</label>
      <input
        name="skills_required"
        value={formData.skills_required}
        onChange={handleChange}
        placeholder="e.g. Python, SQL, React"
      />

      <label>Application Deadline</label>
      <input
        type="date"
        name="deadline"
        value={formData.deadline}
        onChange={handleChange}
      />

      <button type="submit" className="primary-button">
        Publish Opportunity
      </button>
    </form>
  )}
</section>

        <section className="dashboard-section">
          <h2>Manage Your Opportunities</h2>

          <div className="job-grid">
            {jobs.length === 0 ? (
              <p className="empty-state">
                You haven't published any opportunities yet.
              </p>
            ) : (
              jobs.map((job) => (
                <article
  className={`job-card ${
    expandedJobId === job.id ? "job-card-expanded" : ""
  }`}
  key={job.id}
>
                  <span className="job-type">{job.job_type}</span>

                  <h3>{job.title}</h3>
                  <p>{job.description}</p>
                  {job.job_type === "internship" && (
  <p>
    <strong>Programme Fee:</strong>{" "}
    ₹{Number(job.programme_fee || 0).toFixed(2)}
  </p>
)}
                  <p className="job-location">{job.location}</p>

                  <span className={`status-badge ${job.status}`}>
                    {job.status}
                  </span>

                  <div className="job-actions">
                    <button
                      className="secondary-button"
                      onClick={() => toggleStatus(job)}
                    >
                      {job.status === "open"
                        ? "Close Posting"
                        : "Reopen Posting"}
                    </button>

                    <button
                      className="delete-button"
                      onClick={() => deleteJob(job.id)}
                      aria-label="Delete opportunity"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <button
                    className="secondary-button"
                    onClick={() => toggleApplicants(job.id)}
                    style={{ width: "100%", marginTop: "12px" }}
                  >
                    <Users size={17} />
                    {expandedJobId === job.id
                      ? "Hide Applicants"
                      : "View Applicants"}
                    {expandedJobId === job.id
                      ? <ChevronUp size={17} />
                      : <ChevronDown size={17} />}
                  </button>

                  {expandedJobId === job.id && (
                    <div className="applicants-section">
                      <h3>Applicants</h3>

                      {loadingApplicantsFor === job.id ? (
                        <p>Loading applicants...</p>
                      ) : (applicantsByJob[job.id] || []).length === 0 ? (
                        <p className="empty-state">
                          No students have applied for this opportunity yet.
                        </p>
                      ) : (
                        (applicantsByJob[job.id] || []).map((applicant) => (
                         
<div
  className="applicant-card"
  key={applicant.application_id}
>
  <h4>{applicant.student_name}</h4>

  <p>
    <Mail size={15} />
    {applicant.student_email}
  </p>

  <p>
    <CalendarDays size={15} />
    {new Date(applicant.applied_at).toLocaleString()}
  </p>
    {/* Payment Information */}
  <div className="applicant-profile-details">
    <h5>Payment Information</h5>

    <div className="applicant-detail-grid">
      <div>
        <span>Payment Status</span>
        <strong
          className={`payment-status-text ${applicant.payment_status}`}
        >
          {applicant.payment_status === "paid"
            ? "Paid"
            : applicant.payment_status === "pending"
            ? "Pending"
            : applicant.payment_status === "not_initiated"
            ? "Not Initiated"
            : applicant.payment_status === "not_required"
            ? "Not Required"
            : applicant.payment_status || "Unknown"}
        </strong>
      </div>

      <div>
        <span>Programme Fee</span>
        <strong>
          ₹{Number(applicant.payment_amount || 0).toFixed(2)}
        </strong>
      </div>

      <div>
        <span>Payment Date</span>
        <strong>
          {applicant.payment_date
            ? new Date(applicant.payment_date).toLocaleString()
            : "Not Paid"}
        </strong>
      </div>
    </div>
  </div>
  {/* Academic Profile */}
  <div className="applicant-profile-details">
    <h5>Academic Profile</h5>

    <div className="applicant-detail-grid">
      <div>
        <span>CGPA</span>
        <strong>{applicant.cgpa ?? "Not provided"}</strong>
      </div>

      <div>
        <span>Branch</span>
        <strong>{applicant.branch || "Not provided"}</strong>
      </div>

      <div>
        <span>College</span>
        <strong>{applicant.college || "Not provided"}</strong>
      </div>

      <div>
        <span>Graduation Year</span>
        <strong>{applicant.graduation_year ?? "Not provided"}</strong>
      </div>
    </div>
  </div>

  {/* Technical Profile */}
  <div className="applicant-profile-details">
    <h5>Technical Skills</h5>
    <p>
      {applicant.technical_skills || "Not provided"}
    </p>
  </div>

  <div className="applicant-profile-details">
    <h5>Certifications</h5>
    <p>
      {applicant.certifications || "Not provided"}
    </p>
  </div>

  <div className="applicant-profile-details">
    <h5>Projects</h5>
    <p>
      {applicant.projects || "Not provided"}
    </p>
  </div>
  
{/* Student Resume */}
<div className="applicant-profile-details">
  <h5>Student Resume</h5>

  {applicant.resume_available ? (
    <button
      type="button"
      className="primary-button"
      onClick={() => viewApplicantResume(applicant)}
    >
      View Resume (PDF)
    </button>
  ) : (
    <p>Resume not uploaded.</p>
  )}
</div>

  {/* Cover Letter */}
  <div className="applicant-cover-letter">
    <strong>Cover Letter</strong>
    <p>
      {applicant.cover_letter ||
        "No cover letter provided."}
    </p>
  </div>

  {/* Application Status */}
  <label>Application Status</label>

  <select
    value={applicant.status}
    onChange={(e) =>
      handleApplicantStatusChange(
        job.id,
        applicant.application_id,
        e.target.value
      )
    }
  >
    <option value="pending">Pending</option>
    <option value="shortlisted">Shortlisted</option>
    <option value="rejected">Rejected</option>
    <option value="accepted">Accepted</option>
  </select>

  <button
    className="primary-button"
    onClick={() =>
      updateApplicantStatus(job.id, applicant)
    }
    disabled={
      updatingApplication === applicant.application_id
    }
  >
    {updatingApplication === applicant.application_id
      ? "Saving..."
      : "Save Status"}
  </button>
</div>

                        ))
                      )}
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default RecruiterDashboard;

