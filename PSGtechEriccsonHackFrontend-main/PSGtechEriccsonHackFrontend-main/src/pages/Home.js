import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

const Home = ({ isLoggedIn, hasSubmittedProposal, onLoginClick, teamName }) => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState({});

  useEffect(() => {
    // Trigger animations on mount
    const timer = setTimeout(() => {
      setIsVisible({
        hero: true,
        features: true,
        timeline: true,
        cta: true,
      });
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  const features = [
    {
      icon: "",
      title: "Innovation First",
      description:
        "Push the boundaries of technology with cutting-edge solutions and creative thinking",
    },
    {
      icon: "",
      title: "Win Big",
      description:
        "Compete for exciting prizes and recognition from industry leaders",
    },
    {
      icon: "",
      title: "Learn & Grow",
      description:
        "Gain hands-on experience and mentorship from Ericsson experts",
    },
  ];

  const timeline = [
  {
    phase: "Phase 1",
    title: "Team Formation",
    //date: "Dec 17, 2026",
   description: [
      "Form a team of three final-year undergraduate students from any department.",
      "Multidisciplinary teams are encouraged, with preferably one ECE student in each team."
    ],
    icon: "",
  },
  // ...
    {
      phase: "Phase 2",
      title: "Problem Statement Announcement",
      date: "Dec 17, 2026",
      description:
        "Official problem statement released to all registered teams",
      icon: "",
    },
    {
      phase: "Phase 3",
      title: "Proposal Development",
      date: "Dec 17- Jan 04,2027",
      description:
        "Develop your innovative project proposal with detailed implementation plan",
      icon: "",
    },
    {
      phase: "Phase 4",
      title: "Proposal Submission",
      date: "04 Jan 2027",
      description:
        "Submit your finalized proposal for evaluation and team selection",
      icon: "",
    },
    {
      phase: "Phase 5",
      title: "Announcement of Selected Proposals",
      date: "Jan 11, 2027",
      description:
        "Expert evaluation of proposals and selection of 15 finalist teams",
      icon: "",
    },
    {
      phase: "Phase 6",
      title: "24-Hour Hackathon",
      date: "Jan 29-30, 2027",
      description:
        "Build your solution and present to the jury for final evaluation",
      icon: "",
    },
    {
      phase: "Phase 7",
      title: "Internship & Training",
      date: "Apr-May 2027",
      description:
        "Selected winners receive internship opportunities and advanced training",
      icon: "",
    },
  ];

  const stats = [
    { number: "30+", label: "Teams Competing" },
    { number: "15", label: "Finalist Teams" },
    { number: "24hrs", label: "Innovation Time" },
  ];

  const problemStatements = [
    {
      title: "Preventive Healthcare System",
      slug: "preventive-healthcare-system",
    },
    {
      title: "Digital Twin-Based Smart Transport System",
      slug: "digital-twin-smart-transport",
    },
    {
      title: "Immersive Communication",
      slug: "immersive-communication",
    },
    {
      title: "Indigenous Defence Solution",
      slug: "indigenous-defence-solution",
    },
    {
      title: "Mission-Critical 6G Networks for the Utility Sector",
      slug: "mission-critical-utility-networks",
    },
  ];

  // Determine which buttons to show based on user status
  const getPrimaryButton = () => {
    if (!isLoggedIn) {
      return {
        text: "Team Login",
        icon: "",
        action: () => onLoginClick(),
        className: "btn-primary",
      };
    } else if (!hasSubmittedProposal) {
      return {
        text: "Submit Proposal",
        icon: "",
        action: () => navigate("/submit-proposal"),
        className: "btn-primary",
      };
    } else {
      return {
        text: "Edit Proposal",
        icon: "",
        action: () => navigate("/submit-proposal"),
        className: "btn-primary",
      };
    }
  };

  const getSecondaryButton = () => {
    if (!isLoggedIn) {
      return {
        text: "View Selected Teams",
        action: () => navigate("/selected-teams"),
      };
    } else if (!hasSubmittedProposal) {
      return {
        text: "View Guidelines",
        action: () => navigate("/announcements"),
      };
    } else {
      return {
        text: "View Selected Teams",
        action: () => navigate("/selected-teams"),
      };
    }
  };

  const primaryBtn = getPrimaryButton();
  const secondaryBtn = getSecondaryButton();

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className={`hero-section ${isVisible.hero ? "visible" : ""}`}>
        <div className="hero-background">
          <div className="hero-pattern"></div>
          <div className="floating-shapes">
            <div className="shape shape-1"></div>
            <div className="shape shape-2"></div>
            <div className="shape shape-3"></div>
          </div>
        </div>

        <div className="hero-content">
          <div className="hero-badge">
            <span className="badge-icon"></span>
            <span>
              PSG College of Technology
              <br />
              Department of Electronics and Communication Engineering
              <br />
              in collaboration with Ericsson India Pvt. Ltd. and PSG-AI Consortium
              <br />
              presents
            </span>
          </div>

          <h1 className="hero-title">
            <span className="title-line">AI-driven 6G Use Cases</span>
            <span className="title-line highlight">Hackathon 2027</span>
          </h1>

          <p className="hero-description">
            Bring together innovation, AI and next-generation communication to explore real-world 6G applications.
            <br />
            An interdisciplinary hackathon where final-year students collaborate to build impactful solutions for the future of connectivity.
          </p>

          {/* Show welcome message if logged in */}
          {console.log(
            "Rendering Home with isLoggedIn:",
            isLoggedIn,
            "hasSubmittedProposal:",
            hasSubmittedProposal
          )}
          {isLoggedIn && (
            <div>
              {hasSubmittedProposal && (
                <span className="status-badge success">
                  Proposal Submitted
                </span>
              )}
            </div>
          )}

          <div className="hero-buttons">
            <button
              className={`btn ${primaryBtn.className} btn-large`}
              onClick={primaryBtn.action}
            >
              <span>{primaryBtn.text}</span>
              <span className="btn-icon">{primaryBtn.icon}</span>
            </button>
          </div>

          <div className="hero-stats">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="stat-item"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="stat-number">{stat.number}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

      </section>

      {/* Problem Domains Section */}
      <section className="problem-statements-section">
        <div className="section-container">
          <div className="section-header">
            <h2 className="section-title">Problem Domains</h2>
            <p className="section-description">
              Explore the five challenge themes for the hackathon
            </p>
          </div>

          <div className="problem-statements-grid">
            {problemStatements.map((statement) => (
              <article className="problem-statement-card" key={statement.slug}>
                <h3>{statement.title}</h3>
                <button
                  type="button"
                  className="problem-view-button"
                  onClick={() =>
                    navigate(`/problem-statements/${statement.slug}`)
                  }
                >
                  View Details
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Tools Section */}
      <section className="tools-section">
        <div className="section-container">
          <div className="section-header">
            <h2 className="section-title">Tools</h2>
            <p className="section-description">
              Technologies and platforms for building 6G use-case solutions
            </p>
          </div>

          <div className="tools-grid">
            {[
              "ns-3 (Terasim)",
              "OMNeT++",
              "Mininet",
              "MATLAB & Simulink - NYUSIM",
              "TETCOS NetSim",
              "NVIDIA Omniverse Digital Twin",
              "NVIDIA Sionna",
              "Eclipse SUMO",
            ].map((tool) => (
              <article className="tool-card" key={tool}>
                <h3>{tool}</h3>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section
        className={`features-section ${isVisible.features ? "visible" : ""}`}
      >
        <div className="section-container">
          <div className="section-header">
            {/* <span className="section-tag">Why Participate</span> */}
            <h2 className="section-title">Participate To</h2>
            <p className="section-description">
              Experience the perfect blend of learning, innovation, and
              competition
            </p>
          </div>

          <div className="features-grid">
            {features.map((feature, index) => (
              <div
                key={index}
                className="feature-card"
                style={{ animationDelay: `${index * 0.15}s` }}
              >
                <div className="feature-icon-wrapper">
                  <div className="feature-icon">{feature.icon}</div>
                  <div className="feature-icon-bg"></div>
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
                <div className="feature-arrow"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section
        className={`timeline-section ${isVisible.timeline ? "visible" : ""}`}
      >
        <div className="section-container">
          <div className="section-header">
            <span className="section-tag">Journey</span>
            <h2 className="section-title">Hackathon Timeline</h2>
            <p className="section-description">
              Your path from registration to victory
            </p>
          </div>

          <div className="timeline-wrapper">
            <div className="timeline-line"></div>
            {timeline.map((item, index) => (
              <div
                key={index}
                className={`timeline-item ${
                  index % 2 === 0 ? "left" : "right"
                }`}
                style={{ animationDelay: `${index * 0.2}s` }}
              >
                <div className="timeline-content">
                  <div className="timeline-icon">
                    <span>{item.icon}</span>
                  </div>
                  <div className="timeline-card">
                    <span className="timeline-phase">{item.phase}</span>
                    <h3 className="timeline-title">{item.title}</h3>
                    <span className="timeline-date">{item.date}</span>
                    <p className="timeline-description">{item.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      {/* // ...existing code... */}

      {/* Footer */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-top">
            <div className="footer-column">
              <h3 className="footer-logo">
                <span className="logo-icon"></span>
                AI-driven 6G Use Cases - Hackathon 2027
              </h3>
              <p className="footer-description">
                Empowering the next generation of innovators through
                collaborative technology challenges and real-world problem
                solving.
              </p>
            </div>

            <div className="footer-column">
              <h4 className="footer-heading">Quick Links</h4>
              <ul className="footer-links">
                <li>
                  <a href="/">Home</a>
                </li>
                <li>
                  <a href="/announcements">Announcements</a>
                </li>
                <li>
                  <a href="/selected-teams">Selected Teams</a>
                </li>
                {isLoggedIn && !hasSubmittedProposal && (
                  <li>
                    <a href="/submit-proposal">Submit Proposal</a>
                  </li>
                )}
              </ul>
            </div>

            <div className="footer-column">
              <h4 className="footer-heading">Contact</h4>
              <ul className="footer-contact">
                <li>
                  <span className="contact-icon"></span>
                  <span>24l266@psgtech.ac.in</span>
                </li>
                <li>
                  <span className="contact-icon"></span>
                  <span>+91 99441 36334</span>
                </li>
                <li>
                  <span className="contact-icon"></span>
                  <span>SUKESH NETAJI M A (ECE)</span>
                </li>
                <li className="contact-divider"></li>
                <li>
                  <span className="contact-icon"></span>
                  <span>23L147@psgtech.ac.in</span>
                </li>
                <li>
                  <span className="contact-icon"></span>
                  <span>+91 84382 46659</span>
                </li>
                <li>
                  <span className="contact-icon"></span>
                  <span>SAI KABILANE (ECE)</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <div className="footer-divider"></div>
            <div className="footer-bottom-content">
              <p className="footer-copyright">
                © 2024 Ericsson Hackathon. All rights reserved.
              </p>
              <div className="footer-bottom-links">
                <a href="#">Privacy Policy</a>
                <span className="separator"></span>
                <a href="#">Terms of Service</a>
                <span className="separator"></span>
                <a href="#">Cookie Policy</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
