import React, { useState, useEffect } from "react";
import { ADMIN_PASSWORD } from "../constants";
import "./AdminPanel.css";
import { jsPDF } from "jspdf";
import {
  collection,
  getDocs,
  query,
  orderBy,
  addDoc,
  serverTimestamp,
  doc,
  updateDoc,
  deleteDoc,
  limit,
  where,
  setDoc,
} from "firebase/firestore";
import { db } from "../firebase";

const AdminPanel = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState("proposals");
  const [teamRows, setTeamRows] = useState([]);
  const [selectedCount, setSelectedCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Announcement form
  const [announcementForm, setAnnouncementForm] = useState({
    title: "",
    content: "",
    priority: "medium",
  });
  const [announcements, setAnnouncements] = useState([]);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);

  // Deadline form
  const [deadline, setDeadline] = useState("");
  const [currentDeadline, setCurrentDeadline] = useState(null);

  // Check for stored admin session on mount
  useEffect(() => {
    const storedAuth = localStorage.getItem("hackathon_admin_auth");
    if (storedAuth === "true") {
      setAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      fetchProposals();
      fetchSettings();
      fetchSelectedCount();
      fetchAnnouncements();
    }
  }, [authenticated]);

  const downloadProposalPDF = (proposal) => {
    const data = proposal.proposal || proposal;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const maxWidth = pageWidth - 2 * margin;
    let yPosition = margin;

    // Helper function to add text with word wrap
    const addText = (text, fontSize = 12, isBold = false) => {
      doc.setFontSize(fontSize);
      doc.setFont(undefined, isBold ? "bold" : "normal");
      const lines = doc.splitTextToSize(text, maxWidth);

      lines.forEach((line) => {
        if (yPosition > pageHeight - margin) {
          doc.addPage();
          yPosition = margin;
        }
        doc.text(line, margin, yPosition);
        yPosition += fontSize * 0.5;
      });
      yPosition += 5;
    };

    // Title
    doc.setFontSize(18);
    doc.setFont(undefined, "bold");
    doc.text(data.projectTitle || "", margin, yPosition);
    yPosition += 15;

    // Status badge
    doc.setFontSize(10);
    doc.setFont(undefined, "normal");
    doc.text(`Status: ${(data.status || "submitted").toUpperCase()}`, margin, yPosition);
    yPosition += 15;

    // Team Information
    addText("TEAM INFORMATION", 14, true);
    addText(`Team Name: ${data.teamName || ""}`, 12);
    addText(`Problem Statement: ${data.selectedProblemStatement || "Not selected"}`, 12);
    if (data.reportFileUrl) {
      addText(`Idea Report: ${data.reportFileUrl}`, 11);
    }

    addText("Team Members:", 12, true);
    (data.students || []).forEach((student) => {
      addText(
        `• ${student.name} (${student.department}) - ${student.email} - Roll: ${student.rollNumber || "Not provided"} - Mobile: ${student.mobileNumber || "Not provided"}`,
        11
      );
    });

    // Team Composition
    addText("TEAM COMPOSITION", 14, true);
    addText(data.teamComposition || "", 11);

    // Problem Statement
    addText("PROBLEM STATEMENT", 14, true);
    addText(data.problemStatement || "", 11);

    // Tools & Methodology
    addText("TOOLS & METHODOLOGY", 14, true);
    addText(data.toolsAndMethodology || "", 11);

    // Implementation Plan
    addText("IMPLEMENTATION PLAN", 14, true);
    addText(data.implementationPlan || "", 11);

    // Project Flow Slides
    addText("PROJECT FLOW SLIDES", 14, true);
    addText(data.projectFlowSlides || "", 11);

    // Expected Results
    addText("EXPECTED RESULTS", 14, true);
    addText(data.expectedResults || "", 11);

    // Additional Details
    if (data.additionalDetails) {
      addText("ADDITIONAL DETAILS", 14, true);
      addText(data.additionalDetails, 11);
    }

    // Submission Details
    addText("SUBMISSION DETAILS", 14, true);
    addText(
      `Submitted: ${data.submittedAt?.toDate ? data.submittedAt.toDate().toLocaleString() : new Date(data.submittedAt).toLocaleString()}`,
      11
    );

    // Save PDF
    doc.save(`${data.teamName || "Team"}_Proposal.pdf`);
  };
  const handleLogin = (e) => {
    e.preventDefault();

    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true);
      localStorage.setItem("hackathon_admin_auth", "true");
      setError("");
    } else {
      setError("Invalid admin password");
    }
  };

  const handleLogout = () => {
    setAuthenticated(false);
    localStorage.removeItem("hackathon_admin_auth");
    setPassword("");
  };

  const fetchProposals = async () => {
    try {
      setLoading(true);
      const proposalSnapshot = await getDocs(
        query(collection(db, "proposals"), orderBy("submittedAt", "desc"))
      );
      const submittedProposals = proposalSnapshot.docs.map(proposalDoc => ({
        id: proposalDoc.id,
        _id: proposalDoc.id,
        ...proposalDoc.data(),
      }));

      const teamSnapshot = await getDocs(collection(db, "teams"));
      const teamRecords = teamSnapshot.docs.map(teamDoc => ({
        id: teamDoc.id,
        ...teamDoc.data(),
      }));
      const proposalByTeam = new Map(
        submittedProposals.map(proposal => [proposal.teamName, proposal])
      );

      const rows = teamRecords
        .sort((a, b) => a.teamName.localeCompare(b.teamName))
        .map(team => {
          const proposal = proposalByTeam.get(team.teamName);
          return {
            ...(proposal || {}),
            id: proposal?.id || team.id,
            _id: proposal?.id || team.id,
            teamName: team.teamName,
            projectTitle: proposal?.projectTitle || "Proposal not submitted",
            students: proposal?.students || team.students || [],
            status: team.selected || proposal?.status === "selected"
              ? "selected"
              : (proposal?.status || "submitted"),
            proposal: proposal || null,
            registeredEmails: [
              ...(team.registeredEmails || []),
              ...(team.students?.map(student => student.email).filter(Boolean) || []),
              ...(proposal?.students?.map(student => student.email).filter(Boolean) || []),
            ].filter((email, index, emails) => emails.indexOf(email) === index),
            teamRecord: team,
          };
        });

      const teamNames = new Set(teamRecords.map(team => team.teamName));
      const extraProposals = submittedProposals
        .filter(proposal => !teamNames.has(proposal.teamName))
        .map(proposal => ({
          ...proposal,
          id: proposal.id,
          _id: proposal.id,
          registeredEmails: proposal.students?.map(student => student.email).filter(Boolean) || [],
        }));

      const allRows = [...rows, ...extraProposals];
      setTeamRows(allRows);
    } catch (err) {
      setError("Failed to fetch proposals");
    } finally {
      setLoading(false);
    }
  };

  const fetchSelectedCount = async () => {
    try {
      const teamSnapshot = await getDocs(
        query(collection(db, "teams"), where("selected", "==", true))
      );
      const proposalSnapshot = await getDocs(
        query(collection(db, "proposals"), where("status", "==", "selected"))
      );
      const selectedTeams = new Set(teamSnapshot.docs.map(doc => doc.id));
      proposalSnapshot.docs.forEach(doc => {
        const teamName = doc.data().teamName;
        if (teamName) selectedTeams.add(teamName);
      });
      setSelectedCount(selectedTeams.size);
    } catch (err) {
      console.error("Error fetching selected count:", err);
    }
  };

  const fetchSettings = async () => {
    try {
      const snapshot = await getDocs(query(collection(db, "settings"), limit(1)));
      if (!snapshot.empty) {
        const settings = snapshot.docs[0].data();
        const deadlineValue = settings.submissionDeadline?.toDate
          ? settings.submissionDeadline.toDate()
          : settings.submissionDeadline
            ? new Date(settings.submissionDeadline)
            : null;
        setCurrentDeadline(deadlineValue);
        setDeadline(
          deadlineValue ? deadlineValue.toISOString().slice(0, 16) : ""
        );
      }
    } catch (err) {
      console.error("Error fetching settings:", err);
    }
  };

  const handleToggleSelection = async (teamRow) => {
    const currentStatus = teamRow.status;
    const proposal = teamRow.proposal;
    const proposalId = proposal?.id;
    const teamName = teamRow.teamName;

    // Show confirmation dialog
    const confirmMessage =
      currentStatus === "selected"
        ? "Are you sure you want to deselect this team?"
        : "Are you sure you want to select this team for the hackathon?";

    if (!window.confirm(confirmMessage)) {
      return;
    }

    try {
      setLoading(true);
      const newStatus = currentStatus === "selected" ? "submitted" : "selected";

      if (newStatus === "selected" && selectedCount >= 15) {
        setError("Maximum of 15 teams can be selected");
        setLoading(false);
        return;
      }

      await setDoc(
        doc(db, "teams", teamName),
        { teamName, selected: newStatus === "selected" },
        { merge: true }
      );

      if (proposalId) {
        await updateDoc(doc(db, "proposals", proposalId), {
          status: newStatus,
        });
      }

      if (newStatus === "selected") {
        const recipients = teamRow.registeredEmails || [];
        if (recipients.length > 0) {
          await addDoc(collection(db, "mail"), {
            to: recipients,
            message: {
              subject: "Congratulations - You have been selected!",
              text: `Dear ${teamName}, congratulations! Your team has been selected for the AI-driven 6G Use Cases - Hackathon 2027.`,
              html: `<p>Dear <strong>${teamName}</strong>,</p><p>Congratulations! Your team has been selected for the <strong>AI-driven 6G Use Cases - Hackathon 2027</strong>.</p><p>We look forward to seeing your team participate.</p>`,
            },
          });
        } else {
          setSuccess(
            `Team ${teamName} selected, but no registered email address was found`
          );
        }
      }

      if (newStatus === "selected") {
        setSuccess(`Team ${teamName} selected successfully`);
      } else {
        setSuccess(`Team ${teamName} deselected successfully`);
      }
      await fetchProposals();
      await fetchSelectedCount();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to toggle selection");
      setTimeout(() => setError(""), 5000);
    } finally {
      setLoading(false);
    }
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      if (editingAnnouncement) {
        await updateDoc(doc(db, "announcements", editingAnnouncement.id), {
          title: announcementForm.title,
          content: announcementForm.content,
          priority: announcementForm.priority,
          updatedAt: serverTimestamp(),
        });
        setSuccess("Announcement updated successfully!");
        setEditingAnnouncement(null);
      } else {
        await addDoc(collection(db, "announcements"), {
          ...announcementForm,
          createdAt: serverTimestamp(),
        });
        setSuccess("Announcement posted successfully!");
      }
      setAnnouncementForm({ title: "", content: "", priority: "medium" });
      await fetchAnnouncements();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to post announcement");
    } finally {
      setLoading(false);
    }
  };

  const fetchAnnouncements = async () => {
    try {
      const snapshot = await getDocs(
        query(collection(db, "announcements"), orderBy("createdAt", "desc"))
      );
      setAnnouncements(
        snapshot.docs.map(announcementDoc => ({
          id: announcementDoc.id,
          ...announcementDoc.data(),
        }))
      );
    } catch (err) {
      console.error("Error fetching announcements:", err);
    }
  };

  const startEditingAnnouncement = (announcement) => {
    setEditingAnnouncement(announcement);
    setAnnouncementForm({
      title: announcement.title,
      content: announcement.content,
      priority: announcement.priority || "medium",
    });
  };

  const cancelEditingAnnouncement = () => {
    setEditingAnnouncement(null);
    setAnnouncementForm({ title: "", content: "", priority: "medium" });
  };

  const deleteAnnouncement = async (announcement) => {
    if (!window.confirm(`Delete "${announcement.title}"?`)) return;
    try {
      setLoading(true);
      await deleteDoc(doc(db, "announcements", announcement.id));
      setAnnouncements(current =>
        current.filter(item => item.id !== announcement.id)
      );
      if (editingAnnouncement?.id === announcement.id) {
        cancelEditingAnnouncement();
      }
      setSuccess("Announcement deleted successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to delete announcement");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateDeadline = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const snapshot = await getDocs(query(collection(db, "settings"), limit(1)));
      const deadlineValue = new Date(deadline);
      if (snapshot.empty) {
        await addDoc(collection(db, "settings"), {
          submissionDeadline: deadlineValue,
          adminPassword: ADMIN_PASSWORD,
        });
      } else {
        await updateDoc(snapshot.docs[0].ref, {
          submissionDeadline: deadlineValue,
          adminPassword: ADMIN_PASSWORD,
        });
      }
      setSuccess("Deadline updated successfully!");
      setCurrentDeadline(deadline);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to update deadline");
    } finally {
      setLoading(false);
    }
  };

  const viewProposalDetails = (proposal) => {
    const data = proposal.proposal || proposal;
    const slideLink = data.projectFlowSlides?.startsWith("http")
      ? data.projectFlowSlides
      : data.projectFlowSlides
        ? `https://${data.projectFlowSlides}`
        : "";
    const escapeHtml = (value) => String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
    const win = window.open("", "_blank");
    win.document.write(`
      <html>
        <head>
          <title>${escapeHtml(data.teamName)} - Proposal</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; max-width: 900px; margin: 0 auto; }
            h1 { color: #0066cc; }
            h2 { color: #333; margin-top: 30px; border-bottom: 2px solid #eee; padding-bottom: 10px; }
            .section { margin-bottom: 25px; }
            .label { font-weight: bold; color: #666; }
            .logo { max-width: 200px; margin: 20px 0; }
            .student { background: #f5f5f5; padding: 15px; margin: 10px 0; border-radius: 8px; }
            .badge { display: inline-block; padding: 5px 12px; border-radius: 15px; font-size: 12px; }
            .status-selected { background: #28a745; color: white; }
            .status-submitted { background: #ffc107; color: #333; }
          </style>
        </head>
        <body>
          <h1>${escapeHtml(data.projectTitle)}</h1>
          <p><span class="badge status-${
            data.status
          }">${(data.status || "submitted").toUpperCase()}</span></p>
          
          ${
            data.projectLogo
              ? `<img src="${escapeHtml(data.projectLogo)}" class="logo" alt="Logo">`
              : ""
          }
          
          <h2>Team Information</h2>
          <div class="section">
            <p><span class="label">Team Name:</span> ${escapeHtml(data.teamName)}</p>
            <h3>Members:</h3>
            ${(data.students || [])
              .map(
                (s) => `
              <div class="student">
                <strong>${s.name}</strong> (${s.department})<br>
                ${s.email}<br>
                Roll Number: ${s.rollNumber || "Not provided"}<br>
                Mobile Number: ${s.mobileNumber || "Not provided"}
              </div>
            `
              )
              .join("")}
          </div>

          <h2>Selected Problem Statement</h2>
          <div class="section">
            <p>${escapeHtml(data.selectedProblemStatement || "Not selected")}</p>
          </div>

          <h2>Two-Page Idea Report</h2>
          <div class="section">
            ${data.reportFileUrl
              ? `<a href="${escapeHtml(data.reportFileUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(data.reportFileName || "View report")}</a>`
              : "<p>Not uploaded</p>"}
          </div>

          <h2>Team Composition</h2>
          <div class="section">
            <p>${escapeHtml(data.teamComposition)}</p>
          </div>

          <h2>Problem Statement</h2>
          <div class="section">
            <p>${escapeHtml(data.problemStatement)}</p>
          </div>

          <h2>Tools & Methodology</h2>
          <div class="section">
            <p>${escapeHtml(data.toolsAndMethodology)}</p>
          </div>

          <h2>Implementation Plan</h2>
          <div class="section">
            <p>${escapeHtml(data.implementationPlan)}</p>
          </div>

          <h2>Project Flow Slides</h2>
          <div class="section">
            ${slideLink ? `<a href="${escapeHtml(slideLink)}" target="_blank" rel="noopener noreferrer">${escapeHtml(data.projectFlowSlides)}</a>` : "<p>Not provided</p>"}
          </div>

          <h2>Expected Results</h2>
          <div class="section">
            <p>${escapeHtml(data.expectedResults)}</p>
          </div>

          ${
            data.additionalDetails
              ? `
            <h2>Additional Details</h2>
            <div class="section">
              <p>${escapeHtml(data.additionalDetails)}</p>
            </div>
          `
              : ""
          }

          <h2>Submission Details</h2>
          <div class="section">
            <p><span class="label">Submitted:</span> ${new Date(
              data.submittedAt?.toDate ? data.submittedAt.toDate().toLocaleString() : new Date(data.submittedAt).toLocaleString()
            ).toLocaleString()}</p>
          </div>
        </body>
      </html>
    `);
  };

  if (!authenticated) {
    return (
      <div className="admin-panel">
        <div className="admin-login-container">
          <div className="admin-login-card">
            <h2>Admin Login</h2>
            <form onSubmit={handleLogin}>
              {error && <div className="alert alert-danger">{error}</div>}
              <div className="form-group">
                <label>Admin Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary btn-block">
                Login
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="container">
        <div className="admin-header">
          <h1>Admin Panel</h1>
          <button onClick={handleLogout} className="btn btn-secondary">
            Logout
          </button>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="admin-tabs">
          <button
            className={`tab-btn ${activeTab === "proposals" ? "active" : ""}`}
            onClick={() => setActiveTab("proposals")}
          >
            Teams ({teamRows.length})
          </button>
          <button
            className={`tab-btn ${
              activeTab === "announcements" ? "active" : ""
            }`}
            onClick={() => setActiveTab("announcements")}
          >
            Post Announcement
          </button>
          <button
            className={`tab-btn ${activeTab === "deadline" ? "active" : ""}`}
            onClick={() => setActiveTab("deadline")}
          >
            Manage Deadline
          </button>
        </div>

        <div className="admin-content">
          {activeTab === "proposals" && (
            <div className="proposals-section">
              <div className="selection-header">
                <h2>Team Selection for Hackathon</h2>
                <div className="selection-info">
                  <span className="selection-count">
                    Selected: {selectedCount}/15
                  </span>
                </div>
              </div>

              {loading ? (
                <div className="loading">
                  <div className="spinner"></div>
                  <p>Loading proposals...</p>
                </div>
              ) : (
                <div className="proposals-grid">
                  {teamRows.map((proposal) => (
                    <div
                      key={proposal.teamName}
                      className={`proposal-card ${
                        proposal.status === "selected" ? "selected" : ""
                      }`}
                    >
                      <div className="proposal-header">
                        <div>
                          <h3>{proposal.teamName}</h3>
                          <p className="project-title">
                            {proposal.projectTitle}
                          </p>
                        </div>
                        <span className={`status-badge ${proposal.status}`}>
                          {proposal.status}
                        </span>
                      </div>

                      <div className="proposal-students">
                        {proposal.students.length > 0 ? proposal.students.map((student, idx) => (
                          <div key={idx} className="student-tag">
                            {student.name} ({student.department})
                          </div>
                        )) : (
                          <div className="student-tag">No proposal submitted</div>
                        )}
                      </div>

                      <div className="proposal-actions">
                        <button
                          onClick={() => viewProposalDetails(proposal)}
                          className="btn btn-sm btn-primary"
                          disabled={!proposal.proposal}
                        >
                          View Details
                        </button>
                        <button
                          onClick={() => downloadProposalPDF(proposal)}
                          className="btn btn-sm btn-info"
                          disabled={!proposal.proposal}
                        >
                          Download PDF
                        </button>
                        <button
                          onClick={() => handleToggleSelection(proposal)}
                          className={`btn btn-sm ${
                            proposal.status === "selected"
                              ? "btn-danger"
                              : "btn-success"
                          }`}
                          disabled={
                            loading ||
                            (proposal.status !== "selected" &&
                              selectedCount >= 15)
                          }
                        >
                          {proposal.status === "selected"
                            ? "Deselect"
                            : "Select"}
                        </button>
                      </div>

                      <div className="proposal-date">
                        Submitted:{" "}
                        {proposal.submittedAt?.toDate
                          ? proposal.submittedAt.toDate().toLocaleDateString()
                          : proposal.submittedAt
                            ? new Date(proposal.submittedAt).toLocaleDateString()
                            : "Not submitted"}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "announcements" && (
            <div className="announcements-section">
              <h2>{editingAnnouncement ? "Edit Announcement" : "Post New Announcement"}</h2>
              <form
                onSubmit={handlePostAnnouncement}
                className="announcement-form"
              >
                <div className="form-group">
                  <label>Title *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={announcementForm.title}
                    onChange={(e) =>
                      setAnnouncementForm({
                        ...announcementForm,
                        title: e.target.value,
                      })
                    }
                    placeholder="Announcement title"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Content *</label>
                  <textarea
                    className="form-control"
                    value={announcementForm.content}
                    onChange={(e) =>
                      setAnnouncementForm({
                        ...announcementForm,
                        content: e.target.value,
                      })
                    }
                    placeholder="Announcement content"
                    rows="6"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Priority</label>
                  <select
                    className="form-control"
                    value={announcementForm.priority}
                    onChange={(e) =>
                      setAnnouncementForm({
                        ...announcementForm,
                        priority: e.target.value,
                      })
                    }
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading
                    ? (editingAnnouncement ? "Updating..." : "Posting...")
                    : (editingAnnouncement ? "Update Announcement" : "Post Announcement")}
                </button>
                {editingAnnouncement && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={cancelEditingAnnouncement}
                    style={{ marginLeft: "12px" }}
                  >
                    Cancel
                  </button>
                )}
              </form>

              <div className="announcement-management">
                <h3>Existing Announcements</h3>
                {announcements.length === 0 ? (
                  <p className="announcement-empty">No announcements posted yet.</p>
                ) : (
                  <div className="announcement-list-admin">
                    {announcements.map(announcement => (
                      <div className="announcement-admin-card" key={announcement.id}>
                        <div className="announcement-admin-main">
                          <span className={`priority-badge ${announcement.priority || "medium"}`}>
                            {(announcement.priority || "medium").toUpperCase()}
                          </span>
                          <h4>{announcement.title}</h4>
                          <p>{announcement.content}</p>
                        </div>
                        <div className="announcement-admin-actions">
                          <button
                            type="button"
                            className="btn btn-sm btn-info"
                            onClick={() => startEditingAnnouncement(announcement)}
                            disabled={loading}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => deleteAnnouncement(announcement)}
                            disabled={loading}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "deadline" && (
            <div className="deadline-section">
              <h2>Manage Submission Deadline</h2>

              {currentDeadline && (
                <div className="current-deadline">
                  <p>
                    <strong>Current Deadline:</strong>
                  </p>
                  <p className="deadline-date">
                    {new Date(currentDeadline).toLocaleString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              )}

              <form onSubmit={handleUpdateDeadline} className="deadline-form">
                <div className="form-group">
                  <label>New Deadline *</label>
                  <input
                    type="datetime-local"
                    className="form-control"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? "Updating..." : "Update Deadline"}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
