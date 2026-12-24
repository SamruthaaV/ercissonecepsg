import React, { useState, useEffect } from 'react';
import { collection, getDocs, limit, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import './SelectedTeams.css';

const SelectedTeams = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSelectedTeams();
    const unsubscribeTeams = onSnapshot(
      query(collection(db, 'teams'), where('selected', '==', true)),
      () => fetchSelectedTeams()
    );
    const unsubscribeProposals = onSnapshot(
      query(collection(db, 'proposals'), where('status', '==', 'selected')),
      () => fetchSelectedTeams()
    );
    return () => {
      unsubscribeTeams();
      unsubscribeProposals();
    };
  }, []);

  const fetchSelectedTeams = async () => {
    try {
      setLoading(true);
      const proposalSnapshot = await getDocs(
        query(collection(db, 'proposals'), where('status', '==', 'selected'), limit(15))
      );
      const selectedTeamSnapshot = await getDocs(
        query(collection(db, 'teams'), where('selected', '==', true))
      );

      const proposalTeams = proposalSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      const teamSelections = selectedTeamSnapshot.docs.map(doc => ({
        id: doc.id,
        teamName: doc.id,
        ...doc.data(),
      }));
      const selectedTeamNames = new Set(teamSelections.map(team => team.teamName));

      const mergedTeams = [];
      const seen = new Set();

      proposalTeams.forEach(proposal => {
        if (!seen.has(proposal.teamName)) {
          seen.add(proposal.teamName);
          mergedTeams.push(proposal);
        }
      });

      for (const teamSelection of teamSelections) {
        if (seen.has(teamSelection.teamName)) continue;
        seen.add(teamSelection.teamName);
        mergedTeams.push({
          id: teamSelection.id,
          teamName: teamSelection.teamName,
          projectTitle: 'Hackathon Finalist',
          projectLogo: teamSelection.projectLogo || '',
          students: teamSelection.students || [],
          status: 'selected',
        });
      }

      for (const proposal of proposalTeams) {
        if (!selectedTeamNames.has(proposal.teamName)) {
          selectedTeamNames.add(proposal.teamName);
        }
      }

      setTeams(mergedTeams.slice(0, 15));
      setError('');
    } catch (err) {
      setError('Failed to load selected teams. Please try again later.');
      console.error('Error fetching teams:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="selected-teams-page">
        <div className="container">
          <div className="loading">
            <div className="spinner"></div>
            <p>Loading selected teams...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="selected-teams-page">
      <div className="container">
        <div className="page-header">
          <h1>Selected Teams</h1>
          <p className="page-subtitle">
            Congratulations to the {teams.length} teams advancing to the hackathon!
          </p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <div className="teams-container">
          {teams.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"></div>
              <h3>No teams selected yet</h3>
              <p>Selected teams will appear here once the evaluation is complete</p>
            </div>
          ) : (
            <div className="teams-grid">
              {teams.map((team) => (
                <div key={team.id || team.teamName} className="team-card">
                  <div className="team-logo-container">
                    {team.projectLogo ? (
                      <img 
                        src={team.projectLogo} 
                        alt={`${team.teamName} logo`}
                        className="team-logo"
                      />
                    ) : (
                      <div className="team-logo-placeholder">
                        {team.teamName.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <h3 className="team-name">{team.teamName}</h3>
                  <h4 className="project-title">{team.projectTitle}</h4>
                  <div className="team-members">
                    <div className="members-header">
                      <span className="members-icon"></span>
                      <span>Team Members</span>
                    </div>
                    <ul className="members-list">
                      {(team.students || []).map((student, idx) => (
                        <li key={idx} className="member-item">
                          <span className="member-name">{student.name}</span>
                          <span className={`member-dept dept-${student.department.toLowerCase()}`}>
                            {student.department}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="team-badge">
                    <span className="badge-icon"></span>
                    <span>Selected for Hackathon</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SelectedTeams;