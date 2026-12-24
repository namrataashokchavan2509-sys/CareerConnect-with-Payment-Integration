
import { useEffect, useState } from "react";
import {
  LogOut,
  Users,
  Briefcase,
  ShieldCheck,
  CreditCard,
  CheckCircle,
  Clock,
  IndianRupee,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function AdminDashboard() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [payments, setPayments] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState("0.00");
  const [expandedJobId, setExpandedJobId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");


const viewApplicantResume = async (applicant) => {
  if (!applicant.resume_available || !applicant.resume_download_url) {
    setError("Resume is not available for this applicant.");
    return;
  }

  // Open a tab immediately to avoid popup blocking.
  const previewWindow = window.open("about:blank", "_blank");

  if (!previewWindow) {
    setError("Please allow pop-ups to view the resume.");
    return;
  }

  setError("");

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


  const loadDashboard = async () => {
    try {
      const [
  usersResponse,
  jobsResponse,
  applicationsResponse,
  paymentsResponse
] = await Promise.all([
  api.get("/auth/admin/users"),
  api.get("/auth/admin/jobs"),
  api.get("/auth/admin/applications"),
  api.get("/auth/admin/payments"),
]);


      setUsers(usersResponse.data.users || []);
      setJobs(jobsResponse.data.jobs || []);
      setApplications(applicationsResponse.data.applications || []);
      console.log("ADMIN PAYMENT RESPONSE:", paymentsResponse.data);

setPayments(paymentsResponse.data.payments || []);

setTotalRevenue(
  paymentsResponse.data.total_amount_received || "0.00"
);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load administrator data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const updateJobStatus = async (job) => {
    setError("");
    setMessage("");

    try {
      const newStatus = job.status === "open" ? "closed" : "open";

      await api.patch(`/auth/admin/jobs/${job.id}/status`, {
        status: newStatus,
      });

      setMessage("Posting moderation completed successfully.");
      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update posting."
      );
    }
  };
  
const manageUser = async (user, action) => {
  setError("");
  setMessage("");

  try {
    const response = await api.patch(
      `/auth/admin/users/${user.id}/status`,
      { action }
    );

    setMessage(response.data.message);
    await loadDashboard();

  } catch (err) {
    setError(
      err.response?.data?.message ||
      "Unable to update user account."
    );
  }
};

const deleteUser = async (user) => {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${user.name}'s account?`
  );

  if (!confirmed) return;

  setError("");
  setMessage("");

  try {
    const response = await api.delete(
      `/auth/admin/users/${user.id}`
    );

    setMessage(response.data.message);
    await loadDashboard();

  } catch (err) {
    setError(
      err.response?.data?.message ||
      "Unable to delete user account."
    );
  }
};

const successfulPayments = payments.filter(
  (payment) => payment.status === "paid"
);

const pendingPayments = payments.filter(
  (payment) => payment.status === "pending"
);
  const logout = () => {
    localStorage.removeItem("careerconnect_token");
    localStorage.removeItem("careerconnect_user");
    navigate("/");
  };

  if (loading) {
    return <div className="dashboard-loading">Loading admin dashboard...</div>;
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>CareerConnect</h1>
          <p>Administration Panel</p>
        </div>

        <button className="logout-button" onClick={logout}>
          <LogOut size={17} /> Logout
        </button>
      </header>

      <main className="dashboard-content">
        <section className="welcome-section">
          <div>
            <p className="eyebrow">ADMINISTRATOR</p>
            <h2>Platform Overview</h2>
            <p>Monitor users and manage opportunities across CareerConnect.</p>
          </div>
          <ShieldCheck size={38} />
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <Users />
            <div>
              <h3>{users.length}</h3>
              <p>Registered Users</p>
            </div>
          </div>

          <div className="stat-card">
            <Briefcase />
            <div>
              <h3>{jobs.length}</h3>
              <p>Total Opportunities</p>
            </div>
          </div>

          <div className="stat-card">
            <Users />
            <div>
              <h3>{applications.length}</h3>
              <p>Total Applications</p>
            </div>
          </div>
        </section>
        <section className="stats-grid">
  <div className="stat-card">
    <div className="stat-icon">
      <CreditCard />
    </div>
    <div>
      <h3>Total Payments</h3>
      <p>{payments.length}</p>
    </div>
  </div>

  <div className="stat-card">
    <div className="stat-icon">
      <CheckCircle />
    </div>
    <div>
      <h3>Successful Payments</h3>
      <p>{successfulPayments.length}</p>
    </div>
  </div>

  <div className="stat-card">
    <div className="stat-icon">
      <Clock />
    </div>
    <div>
      <h3>Pending Payments</h3>
      <p>{pendingPayments.length}</p>
    </div>
  </div>

  <div className="stat-card">
    <div className="stat-icon">
      <IndianRupee />
    </div>
    <div>
      <h3>Total Revenue</h3>
      <p>
        ₹
        {Number(totalRevenue).toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </p>
    </div>
  </div>
</section>

        {error && <div className="error-message">{error}</div>}
        {message && <div className="success-message">{message}</div>}

        <section className="dashboard-section">
          <h2>Registered Users</h2>
          <p className="section-description">
            View student, recruiter and administrator accounts.
          </p>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Account Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  
<tr key={user.id}>
  <td>{user.name}</td>

  <td>{user.email}</td>

  <td>
    <span className={`status-badge ${user.role}`}>
      {user.role}
    </span>
  </td>

  <td>
    <span
      className={`status-badge ${
        !user.is_approved
          ? "pending"
          : !user.is_active
          ? "closed"
          : "open"
      }`}
    >
      {!user.is_approved
        ? "Pending Approval"
        : !user.is_active
        ? "Suspended"
        : "Approved"}
    </span>
  </td>

  <td>
    {user.role !== "admin" && (
      <div className="admin-user-actions">

        {!user.is_approved ? (
          <button
            className="primary-button"
            onClick={() => manageUser(user, "approve")}
          >
            Approve
          </button>
        ) : user.is_active ? (
          <button
            className="secondary-button"
            onClick={() => manageUser(user, "suspend")}
          >
            Suspend
          </button>
        ) : (
          <button
            className="primary-button"
            onClick={() => manageUser(user, "reactivate")}
          >
            Reactivate
          </button>
        )}

        <button
          className="secondary-button"
          onClick={() => deleteUser(user)}
        >
          Delete
        </button>

      </div>
    )}
  </td>
</tr>

                ))}

                {users.length === 0 && (
                  <tr>
                    <td colSpan="5">No users found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="dashboard-section">
          <h2>Opportunity Moderation</h2>
          <p className="section-description">
            Review job postings and manage their availability.
          </p>

          <div className="job-grid">
            {jobs.length === 0 ? (
              <p className="empty-state">No opportunities found.</p>
            ) : (
              jobs.map((job) => (
                <article className="job-card" key={job.id}>
                  <span className="job-type">{job.job_type}</span>
                  <h3>{job.title}</h3>
                  <p>{job.description}</p>
                  <p>Recruiter: {job.recruiter_name || "Not available"}</p>
                  {(() => {
                    const jobApplications = applications.filter(
                      (application) => application.job_id === job.id
                    );

                     return (
                      <div className="applicant-profile-details">
                        <h4>Applications: {jobApplications.length}</h4>

                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() =>
                            setExpandedJobId(
                              expandedJobId === job.id ? null : job.id
                            )
                          }
                        >
                          {expandedJobId === job.id
                            ? "Hide Applicants"
                            : `View Applicants (${jobApplications.length})`}
                        </button>

                        {expandedJobId === job.id && (
                          <div className="applicant-list">
                            {jobApplications.length === 0 ? (
                              <p>No students have applied yet.</p>
                            ) : (
                              jobApplications.map((applicant) => (
                                <div
                                  className="applicant-card"
                                  key={applicant.application_id}
                                >
                                  <h4>{applicant.student_name}</h4>
                                  <p>Email: {applicant.student_email}</p>
                                  <p>CGPA: {applicant.cgpa ?? "Not provided"}</p>
                                  <p>Branch: {applicant.branch || "Not provided"}</p>
                                  <p>College: {applicant.college || "Not provided"}</p>
                                  <p>
                                    Graduation Year: {applicant.graduation_year || "Not provided"}
                                  </p>
                                  <p>
                                    Skills: {applicant.technical_skills || "Not provided"}
                                  </p>
                                  <p>
                                    Certifications: {applicant.certifications || "Not provided"}
                                  </p>
                                  <p>
                                    Projects: {applicant.projects || "Not provided"}
                                  </p>
                                  <p>Application Status: {applicant.status}</p>
                                  <p>
                                    Cover Letter: {applicant.cover_letter || "Not provided"}
                                  </p>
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
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  <span className={`status-badge ${job.status}`}>
                    {job.status}
                  </span>

                  <button
                    className="secondary-button"
                    onClick={() => updateJobStatus(job)}
                  >
                    {job.status === "open" ? "Close Posting" : "Reopen Posting"}
                  </button>
                </article>
              ))
            )}
          </div>
        </section>
        
        {/* Payment Records */}
        <section className="dashboard-section">
          <h2>Payment Records</h2>
          <p className="section-description">
            View student payments and transaction details for all opportunities.
          </p>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Opportunity</th>
                  <th>Recruiter</th>
                  <th>Amount</th>
                  <th>Payment Status</th>
                  <th>Payment Date</th>
                  <th>Transaction ID</th>
                </tr>
              </thead>

              <tbody>
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan="7">No payment records found.</td>
                  </tr>
                ) : (
                  payments.map((payment) => (
                    <tr key={payment.payment_id}>
                      <td>
                        <strong>{payment.student_name}</strong>
                        <br />
                        <small>{payment.student_email}</small>
                      </td>

                      <td>
                        {payment.job_title}
                        <br />
                        <small>{payment.job_type}</small>
                      </td>

                      <td>{payment.recruiter_name}</td>

                      <td>
                        ₹
                        {Number(payment.amount || 0).toLocaleString(
                          "en-IN",
                          {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          }
                        )}
                      </td>

                      <td>
                        <span
                          className={`status-badge ${
                            payment.status === "paid"
                              ? "open"
                              : "pending"
                          }`}
                        >
                          {payment.status}
                        </span>
                      </td>

                      <td>
                        {payment.paid_at
                          ? new Date(payment.paid_at).toLocaleString()
                          : "Not completed"}
                      </td>

                      <td>
                        {payment.razorpay_payment_id || "Not available"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </div>
  );
}

export default AdminDashboard;
