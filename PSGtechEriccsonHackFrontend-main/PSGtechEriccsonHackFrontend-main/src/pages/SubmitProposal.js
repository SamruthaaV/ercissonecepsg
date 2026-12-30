import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../constants';
import { addDoc, collection, doc, getDoc, getDocs, limit, query, where, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { storage } from '../firebase';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import './SubmitProposal.css';

const SubmitProposal = ({ teamName, onSubmitSuccess }) => {
  const [formData, setFormData] = useState({
    teamName: teamName,
    students: [
      { name: '', email: '', department: '', rollNumber: '', mobileNumber: '' },
      { name: '', email: '', department: '', rollNumber: '', mobileNumber: '' },
      { name: '', email: '', department: '', rollNumber: '', mobileNumber: '' }
    ],
    projectTitle: '',
    problemDomain: '',
    reportFileUrl: '',
    reportFileName: '',
    projectLogo: '',
    projectLogoPublicId: '',
    teamComposition: '',
    problemStatement: '',
    problemPotential: '',
    toolsAndMethodology: '',
    implementationPlan: '',
    projectFlowSlides: '',
    expectedResults: '',
    additionalDetails: '',
    architectureDiagramIncluded: false,
    selectedProblemStatement: ''
  });

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [reportUploading, setReportUploading] = useState(false);
  const [reportUploadProgress, setReportUploadProgress] = useState(0);
  const [existingProposalId, setExistingProposalId] = useState(null);
  const [submissionLocked, setSubmissionLocked] = useState(false);
  const [deadline, setDeadline] = useState(null);
  const [loadingProposal, setLoadingProposal] = useState(true);

  // Load deadline and existing proposal
  useEffect(() => {
    const loadProposal = async () => {
      try {
        const settingsSnapshot = await getDocs(query(collection(db, 'settings'), limit(1)));
        if (!settingsSnapshot.empty) {
          const settings = settingsSnapshot.docs[0].data();
          const deadlineValue = settings.submissionDeadline?.toDate
            ? settings.submissionDeadline.toDate()
            : settings.submissionDeadline
              ? new Date(settings.submissionDeadline)
              : null;
          setDeadline(deadlineValue);
          setSubmissionLocked(Boolean(deadlineValue && deadlineValue.getTime() < Date.now()));
        }

        const teamSnapshot = await getDoc(doc(db, 'teams', teamName));
        const registeredStudents = teamSnapshot.exists()
          ? (teamSnapshot.data().students || [])
          : [];

        const proposalSnapshot = await getDocs(
          query(collection(db, 'proposals'), where('teamName', '==', teamName), limit(1))
        );
        if (!proposalSnapshot.empty) {
          const proposalDoc = proposalSnapshot.docs[0];
          setExistingProposalId(proposalDoc.id);
          setFormData({
            ...proposalDoc.data(),
            teamName,
            problemPotential: proposalDoc.data().problemPotential || '',
            architectureDiagramIncluded: proposalDoc.data().architectureDiagramIncluded || false,
            students: registeredStudents.length ? registeredStudents : proposalDoc.data().students,
          });
        } else {
          const savedData = localStorage.getItem(`proposal_draft_${teamName}`);
          if (savedData) {
            const parsedData = JSON.parse(savedData);
            setFormData({
              ...parsedData,
              teamName,
              problemPotential: parsedData.problemPotential || '',
              architectureDiagramIncluded: parsedData.architectureDiagramIncluded || false,
              students: registeredStudents.length ? registeredStudents : parsedData.students,
            });
          } else if (registeredStudents.length) {
            setFormData(prev => ({ ...prev, teamName, students: registeredStudents }));
          }
        }
      } catch (err) {
        setError('Unable to load proposal details');
        console.error('Error loading proposal:', err);
      } finally {
        setLoadingProposal(false);
      }
    };
    loadProposal();
  }, [teamName]);

  // Save to localStorage on change
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      localStorage.setItem(`proposal_draft_${teamName}`, JSON.stringify(formData));
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [formData, teamName]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size (5MB)
    if (file.size > 5000000) {
      setError('Image size should be less than 5MB');
      return;
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Please upload a valid image file (JPEG, PNG, GIF, or WebP)');
      return;
    }

    try {
      setUploading(true);
      setError('');
      setUploadProgress(0);

      // Create form data
      const uploadFormData = new FormData();
      uploadFormData.append('logo', file);
      uploadFormData.append('teamName', teamName);

      // Upload to backend API
      const response = await axios.post(
        `${API_BASE_URL}/upload/logo`,
        uploadFormData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(percentCompleted);
          }
        }
      );

      if (response.data.success) {
        setFormData(prev => ({
          ...prev,
          projectLogo: response.data.data.url,
          projectLogoPublicId: response.data.data.publicId
        }));
        setSuccess('Logo uploaded successfully!');
        setTimeout(() => setSuccess(''), 3000);
      }

    } catch (err) {
      console.error('Upload error:', err);
      setError(err.response?.data?.message || 'Failed to upload logo. Please try again.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleRemoveLogo = async () => {
    if (formData.projectLogoPublicId) {
      try {
        await axios.delete(`${API_BASE_URL}/upload/logo`, {
          data: { publicId: formData.projectLogoPublicId }
        });
      } catch (err) {
        console.error('Error deleting logo:', err);
      }
    }

    setFormData(prev => ({
      ...prev,
      projectLogo: '',
      projectLogoPublicId: ''
    }));
  };

  const handleReportUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedTypes = [
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowedTypes.includes(file.type) &&
        !file.name.toLowerCase().endsWith(".doc") &&
        !file.name.toLowerCase().endsWith(".docx")) {
      setError("Please upload a Word document (.doc or .docx)");
      e.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("The report must be 10MB or smaller");
      e.target.value = "";
      return;
    }

    try {
      setReportUploading(true);
      setReportUploadProgress(30);
      setError("");
      const safeTeamName = teamName.replace(/[^a-zA-Z0-9_-]/g, "_");
      const reportRef = ref(storage, `proposal-reports/${safeTeamName}/${Date.now()}_${file.name}`);
      await uploadBytes(reportRef, file, { contentType: file.type });
      setReportUploadProgress(100);
      const url = await getDownloadURL(reportRef);
      setFormData(prev => ({
        ...prev,
        reportFileUrl: url,
        reportFileName: file.name,
      }));
      setSuccess("Two-page idea report uploaded successfully");
    } catch (err) {
      setError("Failed to upload the Word report");
      console.error("Report upload error:", err);
    } finally {
      setReportUploading(false);
      setTimeout(() => setReportUploadProgress(0), 500);
    }
  };

  const validateForm = () => {
    // Check all students have data
    for (let student of formData.students) {
      if (!student.name || !student.email || !student.department ||
          !student.rollNumber || !student.mobileNumber) {
        return 'Please fill in all student details';
      }
      if (!/\S+@\S+\.\S+/.test(student.email)) {
        return 'Please enter valid email addresses';
      }
    }

    // Check required fields
    if (!formData.projectTitle || !formData.problemStatement || 
        !formData.problemPotential ||
        !formData.toolsAndMethodology || !formData.implementationPlan ||
        !formData.selectedProblemStatement ||
        !formData.projectFlowSlides || !formData.expectedResults ||
        !formData.reportFileUrl || !formData.architectureDiagramIncluded) {
      return 'Please fill in all required fields';
    }

    // Check Google Sheets/Docs link format
    if (!formData.projectFlowSlides.includes('docs.google.com')) {
      return 'Please provide a valid Google Docs/Slides link for project flow slides';
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let deadlineLocked = submissionLocked;
    try {
      const settingsSnapshot = await getDocs(query(collection(db, 'settings'), limit(1)));
      if (!settingsSnapshot.empty) {
        const settings = settingsSnapshot.docs[0].data();
        const liveDeadline = settings.submissionDeadline?.toDate
          ? settings.submissionDeadline.toDate()
          : settings.submissionDeadline
            ? new Date(settings.submissionDeadline)
            : null;
        deadlineLocked = Boolean(liveDeadline && liveDeadline.getTime() < Date.now());
        setSubmissionLocked(deadlineLocked);
      }
    } catch (err) {
      console.error('Unable to verify deadline:', err);
    }

    if (deadlineLocked) {
      setError('Proposal submission and editing are locked because the deadline has passed');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      if (existingProposalId) {
        await updateDoc(doc(db, 'proposals', existingProposalId), {
          ...formData,
          status: 'submitted',
          updatedAt: serverTimestamp(),
        });
        setSuccess('Proposal updated successfully!');
      } else {
        await addDoc(collection(db, 'proposals'), {
          ...formData,
          status: 'submitted',
          submittedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setSuccess('Proposal submitted successfully! Redirecting...');
      }
      
      localStorage.removeItem(`proposal_draft_${teamName}`);
      
      setTimeout(() => {
        onSubmitSuccess();
      }, 2000);

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit proposal. Please try again.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="submit-proposal-page">
      <div className="container">
        <div className="page-header">
          <h1>{existingProposalId ? 'Edit Proposal' : 'Submit Proposal'}</h1>
          <p className="page-subtitle">Team: {teamName}</p>
          {deadline && (
            <p className="draft-info">
              Deadline: {deadline.toLocaleString()}
            </p>
          )}
          {!submissionLocked && (
            <p className="draft-info">Your progress is automatically saved</p>
          )}
        </div>

        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
        {submissionLocked && (
          <div className="alert alert-danger">
            Proposal submission and editing are locked because the deadline has passed.
          </div>
        )}

        <section className="proposal-template-guide" aria-labelledby="proposal-template-title">
          <div className="proposal-template-heading">
            <div>
              <p className="proposal-template-kicker">Submission requirements</p>
              <h2 id="proposal-template-title">Word report & presentation outline</h2>
            </div>
            <span className="proposal-template-limit">2-page Word report · Up to 5 slides</span>
          </div>
          <a
            className="proposal-template-download"
            href="/Proposal-Template.rtf"
            download
          >
            Download Word-compatible report template
          </a>
          <p>
            The Word report is the primary basis for proposal assessment. Keep it to two pages
            and use these sections:
          </p>
          <ol className="proposal-template-sections">
            <li><strong>Problem Statement:</strong> Briefly describe the selected problem within its theme.</li>
            <li><strong>Problem Potential:</strong> Explain the real-world scale and market demand, using numbers where available.</li>
            <li><strong>Solution Brief:</strong> Explain your communication-technology solution and how it may combine with AI, 6G, or other emerging technologies.</li>
            <li><strong>Technology Brief:</strong> List the technologies, models, simulators, and tools planned for the demonstration.</li>
          </ol>
          <p className="proposal-template-note">
            Include a clearly labelled architecture diagram. Use no more than five slides for
            the architecture, system flow, and relevant articles, publications, or research.
          </p>
        </section>

        <form onSubmit={handleSubmit} className="proposal-form">
          <fieldset disabled={submissionLocked || loadingProposal} style={{ border: 0, margin: 0, padding: 0 }}>
          {/* Team Members Section */}
          <div className="form-section">
            <h2 className="section-title">Team Members</h2>
            <p className="section-description">
              Team member details are registered and locked
            </p>
            
            {formData.students.map((student, index) => (
              <div key={index} className="student-card">
                <h4>Member {index + 1}</h4>
                <div className="grid grid-2">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={student.name}
                      readOnly
                      disabled
                      placeholder="Enter student name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      className="form-control"
                      value={student.email}
                      readOnly
                      disabled
                      placeholder="student@psgtech.ac.in"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Department *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={student.department}
                    disabled
                    required
                  />
                </div>

                <div className="grid grid-2">
                  <div className="form-group">
                    <label>Roll Number *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={student.rollNumber || ""}
                      readOnly
                      disabled
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Mobile Number *</label>
                    <input
                      type="tel"
                      className="form-control"
                      value={student.mobileNumber || ""}
                      readOnly
                      disabled
                      required
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Project Details Section */}
          <div className="form-section">
            <h2 className="section-title">Project Details</h2>

            <div className="form-group">
              <label>Problem Domain *</label>
              <select
                className="form-control"
                name="selectedProblemStatement"
                value={formData.selectedProblemStatement}
                onChange={handleInputChange}
                required
              >
                <option value="">Select a problem statement</option>
                <option value="Preventive Healthcare System">Preventive Healthcare System</option>
                <option value="Digital Twin-Based Smart Transport System">Digital Twin-Based Smart Transport System</option>
                <option value="Immersive Communication">Immersive Communication</option>
                <option value="Indigenous Defence Solution">Indigenous Defence Solution</option>
                <option value="Mission-Critical 6G Networks for the Utility Sector">Mission-Critical 6G Networks for the Utility Sector</option>
              </select>
            </div>

            <div className="form-group">
              <label>Problem Statement *</label>
              <input
                type="text"
                className="form-control"
                name="projectTitle"
                value={formData.projectTitle}
                onChange={handleInputChange}
                placeholder="Enter the problem statement for your proposed solution"
                required
              />
            </div>

            <div className="form-group">
              <label>Two-Page Idea Report (Word Document) *</label>
              <p className="field-hint">
                Upload a two-page report of your idea in .doc or .docx format (maximum 10MB).
              </p>
              <input
                type="file"
                className="form-control"
                accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleReportUpload}
                disabled={reportUploading}
                required={!formData.reportFileUrl}
              />
              {reportUploading && (
                <div className="upload-status">
                  <div className="upload-progress">
                    <div className="upload-spinner"></div>
                    <span>Uploading report... {reportUploadProgress}%</span>
                  </div>
                </div>
              )}
              {formData.reportFileUrl && (
                <div className="report-uploaded">
                  <a href={formData.reportFileUrl} target="_blank" rel="noopener noreferrer">
                    {formData.reportFileName || "View uploaded report"}
                  </a>
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Project Logo</label>
              <input
                type="file"
                className="form-control"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={handleLogoUpload}
                disabled={uploading}
              />
              
              {uploading && (
                <div className="upload-status">
                  <div className="upload-progress">
                    <div className="upload-spinner"></div>
                    <span>Uploading... {uploadProgress}%</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                </div>
              )}
              
              {formData.projectLogo && (
                <div className="logo-preview">
                  <img 
                    src={formData.projectLogo} 
                    alt="Project logo" 
                    className="uploaded-logo"
                  />
                  <button
                    type="button"
                    className="remove-logo-btn"
                    onClick={handleRemoveLogo}
                    disabled={uploading}
                  >
                    Remove
                  </button>
                </div>
              )}
              
              <p className="field-hint">
                Upload your team/project logo (max 5MB, JPEG/PNG/GIF/WebP)
              </p>
            </div>

            <div className="form-group">
              <label>Team Composition *</label>
              <textarea
                className="form-control"
                name="teamComposition"
                value={formData.teamComposition}
                onChange={handleInputChange}
                placeholder="Describe how your team's diverse skills complement each other..."
                rows="4"
                required
              />
            </div>
          </div>

          {/* Problem & Solution Section */}
          <div className="form-section">
            <h2 className="section-title">Problem & Solution</h2>
            
            <div className="form-group">
              <label>Problem Statement *</label>
              <textarea
                className="form-control"
                name="problemStatement"
                value={formData.problemStatement}
                onChange={handleInputChange}
                placeholder="Briefly describe the selected problem statement within its theme..."
                rows="4"
                required
              />
            </div>

            <div className="form-group">
              <label>Problem Potential *</label>
              <textarea
                className="form-control"
                name="problemPotential"
                value={formData.problemPotential || ''}
                onChange={handleInputChange}
                placeholder="Describe the real-world scale of the problem and expected market demand. Include supporting numbers where available..."
                rows="4"
                required
              />
            </div>

            <div className="form-group">
              <label>Technology Brief *</label>
              <textarea
                className="form-control"
                name="toolsAndMethodology"
                value={formData.toolsAndMethodology}
                onChange={handleInputChange}
                placeholder="List the technologies, models, simulators, and tools you plan to use for your demonstration..."
                rows="4"
                required
              />
            </div>

            <div className="form-group">
              <label>Solution Brief *</label>
              <textarea
                className="form-control"
                name="implementationPlan"
                value={formData.implementationPlan}
                onChange={handleInputChange}
                placeholder="Explain how you will solve the selected problem using communication technology, potentially combined with AI, 6G, or other emerging technologies..."
                rows="5"
                required
              />
            </div>

            <label className="architecture-confirmation">
              <input
                type="checkbox"
                name="architectureDiagramIncluded"
                checked={Boolean(formData.architectureDiagramIncluded)}
                onChange={handleInputChange}
                required
              />
              <span>I have included a labelled architecture diagram in the Word report and presentation slides. *</span>
            </label>
          </div>

          {/* Project Flow & Results Section */}
          <div className="form-section">
            <h2 className="section-title">Project Flow & Results</h2>
            
            <div className="form-group">
              <label>Presentation Slides (Google Slides Link, maximum 5) *</label>
              <input
                type="url"
                className="form-control"
                name="projectFlowSlides"
                value={formData.projectFlowSlides}
                onChange={handleInputChange}
                placeholder="https://docs.google.com/presentation/d/..."
                required
              />
              <p className="field-hint">
                Share up to 5 slides covering the solution architecture, system flow, and relevant supporting articles, publications, or research.
              </p>
            </div>

            <div className="form-group">
              <label>Expected Results *</label>
              <textarea
                className="form-control"
                name="expectedResults"
                value={formData.expectedResults}
                onChange={handleInputChange}
                placeholder="Describe the expected outcomes and impact of your project..."
                rows="6"
                required
              />
            </div>

            <div className="form-group">
              <label>Additional Details</label>
              <textarea
                className="form-control"
                name="additionalDetails"
                value={formData.additionalDetails}
                onChange={handleInputChange}
                placeholder="Any additional information you'd like to share..."
                rows="4"
              />
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="submit" 
              className="btn btn-primary btn-lg"
              disabled={submitting || uploading}
            >
              {submitting
                ? (existingProposalId ? 'Updating Proposal...' : 'Submitting Proposal...')
                : (existingProposalId ? 'Update Proposal' : 'Submit Proposal')}
            </button>
          </div>
          </fieldset>
        </form>
      </div>
    </div>
  );
};

export default SubmitProposal;