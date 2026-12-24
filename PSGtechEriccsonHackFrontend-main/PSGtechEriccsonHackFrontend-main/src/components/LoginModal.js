import React, { useState } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import "./LoginModal.css";

const LoginModal = ({ onClose, onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [mode, setMode] = useState("login");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [students, setStudents] = useState([
    { name: "", email: "", department: "", rollNumber: "", mobileNumber: "" },
    { name: "", email: "", department: "", rollNumber: "", mobileNumber: "" },
    { name: "", email: "", department: "", rollNumber: "", mobileNumber: "" },
  ]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (mode === "register") {
        const teamName = username.trim();
        if (!teamName) {
          setError("Team name is required");
          return;
        }
        if (password.length < 6) {
          setError("Password must be at least 6 characters");
          return;
        }
        if (password !== confirmPassword) {
          setError("Passwords do not match");
          return;
        }
        if (students.some(student =>
          !student.name.trim() ||
          !student.email.trim() ||
          !student.department.trim() ||
          !student.rollNumber.trim() ||
          !student.mobileNumber.trim()
        )) {
          setError("Please enter all three team member details");
          return;
        }

        const teamRef = doc(db, "teams", teamName);
        const teamDoc = await getDoc(teamRef);
        if (teamDoc.exists()) {
          setError("A team with this name already exists");
          return;
        }

        await setDoc(teamRef, {
          teamName,
          password,
          students: students.map(student => ({
            name: student.name.trim(),
            email: student.email.trim(),
            department: student.department,
            rollNumber: student.rollNumber.trim(),
            mobileNumber: student.mobileNumber.trim(),
          })),
          active: true,
          selected: false,
          registeredAt: serverTimestamp(),
        });
        onLogin(teamName);
        setError("");
        return;
      }

      const teamDoc = await getDoc(doc(db, "teams", username));
      if (teamDoc.exists()) {
        const team = teamDoc.data();
        if (team.active !== false && team.password === password) {
          onLogin(username);
          setError("");
          return;
        }
      }
      setError("Invalid username or password");
    } catch (err) {
      setError("Unable to verify team credentials");
      console.error("Team login error:", err);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{mode === "login" ? "Team Login" : "Register Team"}</h2>
          <button className="modal-close" onClick={onClose}>
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="alert alert-danger">{error}</div>}

          <div className="login-mode-tabs">
            <button
              type="button"
              className={mode === "login" ? "active" : ""}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              Login
            </button>
            <button
              type="button"
              className={mode === "register" ? "active" : ""}
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              Register
            </button>
          </div>

          <div className="form-group">
            <label>Team Name</label>
            <input
              type="text"
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter a unique team name"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your team password"
              required
            />
          </div>

          {mode === "register" && (
            <>
              <div className="form-group">
                <label>Confirm Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  required
                />
              </div>

              <div className="registration-members">
                <h3>Team Members</h3>
                {students.map((student, index) => (
                  <div className="registration-member" key={index}>
                    <h4>Member {index + 1}</h4>
                    <div className="form-group">
                      <label>Full Name</label>
                      <input
                        type="text"
                        className="form-control"
                        value={student.name}
                        onChange={(e) => {
                          const updated = [...students];
                          updated[index] = { ...updated[index], name: e.target.value };
                          setStudents(updated);
                        }}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Roll Number</label>
                      <input
                        type="text"
                        className="form-control"
                        value={student.rollNumber}
                        onChange={(e) => {
                          const updated = [...students];
                          updated[index] = { ...updated[index], rollNumber: e.target.value };
                          setStudents(updated);
                        }}
                        placeholder="Enter roll number"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Department</label>
                      <input
                        type="text"
                        className="form-control"
                        value={student.department}
                        onChange={(e) => {
                          const updated = [...students];
                          updated[index] = { ...updated[index], department: e.target.value };
                          setStudents(updated);
                        }}
                        placeholder="Enter department"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Mobile Number</label>
                      <input
                        type="tel"
                        className="form-control"
                        value={student.mobileNumber}
                        onChange={(e) => {
                          const updated = [...students];
                          updated[index] = { ...updated[index], mobileNumber: e.target.value };
                          setStudents(updated);
                        }}
                        placeholder="Enter mobile number"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Email ID</label>
                      <input
                        type="email"
                        className="form-control"
                        value={student.email}
                        onChange={(e) => {
                          const updated = [...students];
                          updated[index] = { ...updated[index], email: e.target.value };
                          setStudents(updated);
                        }}
                        placeholder="Enter email ID"
                        required
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {mode === "login" ? "Login" : "Register Team"}
            </button>
          </div>
        </form>

        <div className="login-info">
          <p>
            <strong>Note:</strong> Register once, then use the team name and password to login.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
