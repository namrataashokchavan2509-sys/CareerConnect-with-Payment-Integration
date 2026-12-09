
import {
  ArrowRight,
  Briefcase,
  Search,
  Users,
  GraduationCap,
  TrendingUp,
  MapPin,
  Building2,
  CheckCircle2,
  Menu
} from "lucide-react";

import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="home-page">

      {/* Navigation */}
      <nav className="home-navbar">
        <Link to="/" className="home-logo">
          Career<span>Connect</span>
        </Link>

        <div className="home-nav-links">
          <a href="#home">Home</a>
          <a href="#explore">Explore Jobs</a>
          <a href="#about">About Us</a>
          <a href="#how-it-works">How It Works</a>
        </div>

        <div className="home-nav-actions">
          <Link to="/login" className="nav-signin">
            Sign In
          </Link>

          <Link to="/register" className="nav-get-started">
            Get Started <ArrowRight size={16} />
          </Link>
        </div>

        <button className="mobile-menu" aria-label="Menu">
          <Menu />
        </button>
      </nav>

      {/* Hero */}
      <section className="home-hero" id="home">

        <div className="hero-content">

          <div className="hero-tag">
            <TrendingUp size={16} />
            Your future starts with one opportunity
          </div>

          <h1>
            Discover Your
            <span> Potential.</span>
            <br />
            Build Your
            <span> Future.</span>
          </h1>

          <p>
            Find meaningful jobs, discover exciting internships,
            connect with recruiters and take your career forward
            with CareerConnect.
          </p>

          <div className="hero-buttons">
            <Link to="/register" className="hero-primary-button">
              Get Started <ArrowRight size={18} />
            </Link>

            <a href="#about" className="hero-secondary-button">
              Explore More
            </a>
          </div>

          <div className="hero-trust">
            <CheckCircle2 size={17} />
            One platform for students and recruiters
          </div>

        </div>

        {/* Floating visual collage */}
        <div className="hero-visual">

          <div className="hero-image-main">
            <img
              src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900"
              alt="Professionals collaborating"
            />
          </div>

          <div className="floating-job-card">
            <div className="floating-icon">
              <Briefcase />
            </div>
            <div>
              <strong>Find Opportunities</strong>
              <p>Explore jobs and internships</p>
            </div>
          </div>

          <div className="floating-profile-card">
            <div className="profile-circle">
              <GraduationCap />
            </div>
            <div>
              <strong>Start Your Journey</strong>
              <p>Your next chapter begins here</p>
            </div>
          </div>

          <div className="floating-search-card">
            <Search size={19} />
            <span>Search your next opportunity</span>
          </div>

          <div className="hero-decoration hero-decoration-one"></div>
          <div className="hero-decoration hero-decoration-two"></div>

        </div>
      </section>

      {/* Feature strip */}
      <section className="home-features">
        <div>
          <Briefcase />
          <span>Job Opportunities</span>
        </div>

        <div>
          <GraduationCap />
          <span>Internship Discovery</span>
        </div>

        <div>
          <Users />
          <span>Recruiter Connections</span>
        </div>

        <div>
          <TrendingUp />
          <span>Career Growth</span>
        </div>
      </section>

      {/* Explore */}
      <section className="home-explore" id="explore">

        <div className="home-section-heading">
          <span>EXPLORE CAREERCONNECT</span>
          <h2>Opportunities are waiting for you.</h2>
          <p>
            Whether you're beginning your career or searching for
            talented candidates, CareerConnect brings opportunities
            closer.
          </p>
        </div>

        <div className="explore-cards">

          <div className="explore-card">
            <div className="explore-card-icon purple">
              <GraduationCap />
            </div>

            <h3>For Students</h3>
            <p>
              Discover internships and jobs, submit applications
              and monitor your application progress.
            </p>

            <Link to="/register">
              Join as a Student <ArrowRight size={16} />
            </Link>
          </div>

          <div className="explore-card">
            <div className="explore-card-icon blue">
              <Building2 />
            </div>

            <h3>For Recruiters</h3>
            <p>
              Publish job opportunities, manage postings and
              connect with aspiring candidates.
            </p>

            <Link to="/register">
              Join as a Recruiter <ArrowRight size={16} />
            </Link>
          </div>

          <div className="explore-card">
            <div className="explore-card-icon orange">
              <TrendingUp />
            </div>

            <h3>Career Growth</h3>
            <p>
              Take the next step in your professional journey
              with a platform designed around opportunities.
            </p>

            <Link to="/register">
              Start Exploring <ArrowRight size={16} />
            </Link>
          </div>

        </div>
      </section>

      {/* About */}
      <section className="home-about" id="about">

        <div className="about-image">
          <img
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900"
            alt="Students collaborating"
          />

          <div className="about-floating-label">
            <GraduationCap />
            <span>Learn. Discover. Grow.</span>
          </div>
        </div>

        <div className="about-content">
          <span>ABOUT CAREERCONNECT</span>

          <h2>
            Connecting ambition
            with opportunity.
          </h2>

          <p>
            CareerConnect is a smart job and internship management
            platform designed to bring students and recruiters
            together in one convenient digital space.
          </p>

          <p>
            Students can explore opportunities, apply for suitable
            positions and track their applications. Recruiters can
            publish opportunities and manage applications through
            their dedicated workspace.
          </p>

          <Link to="/register" className="about-button">
            Know More <ArrowRight size={17} />
          </Link>
        </div>

      </section>

      {/* How it works */}
      <section className="home-how" id="how-it-works">

        <div className="home-section-heading">
          <span>YOUR JOURNEY</span>
          <h2>Four steps. One new beginning.</h2>
          <p>
            Getting started with CareerConnect is simple.
          </p>
        </div>

        <div className="steps-grid">

          <div className="step-card">
            <div className="step-number">01</div>
            <Users />
            <h3>Create an Account</h3>
            <p>Register as a student or recruiter.</p>
          </div>

          <div className="step-card">
            <div className="step-number">02</div>
            <Search />
            <h3>Explore Opportunities</h3>
            <p>Discover relevant jobs and internships.</p>
          </div>

          <div className="step-card">
            <div className="step-number">03</div>
            <Briefcase />
            <h3>Apply or Recruit</h3>
            <p>Submit applications or publish openings.</p>
          </div>

          <div className="step-card">
            <div className="step-number">04</div>
            <TrendingUp />
            <h3>Track Your Progress</h3>
            <p>Stay updated through your dashboard.</p>
          </div>

        </div>
      </section>

      {/* Final CTA */}
      <section className="home-cta">
        <div>
          <span>YOUR NEXT OPPORTUNITY STARTS HERE</span>
          <h2>Ready to move your career forward?</h2>
          <p>Join CareerConnect and discover what's possible.</p>
        </div>

        <div className="cta-buttons">
          <Link to="/register">
            Create Account <ArrowRight size={17} />
          </Link>

          <Link to="/login">
            Sign In
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <div>
          <Link to="/" className="home-logo">
            Career<span>Connect</span>
          </Link>
          <p>Connecting talent with opportunity.</p>
        </div>

        <div className="footer-links">
          <a href="#home">Home</a>
          <a href="#explore">Explore</a>
          <a href="#about">About</a>
          <a href="#how-it-works">How It Works</a>
          <Link to="/login">Sign In</Link>
        </div>

        <p className="footer-copy">
          © 2026 CareerConnect. All rights reserved.
        </p>
      </footer>

    </div>
  );
}

export default Home;
