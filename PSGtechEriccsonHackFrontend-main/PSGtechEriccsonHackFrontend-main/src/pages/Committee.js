import React from "react";
import "./Committee.css";

const committeeGroups = [
  {
    title: "Chief Patron",
    members: [
      "Shri L. Gopalakrishnan — Managing Trustee, PSG & Sons Charities Trust",
    ],
  },
  {
    title: "Patron",
    members: ["Dr. G. Thilagavathi — Principal, PSG CT"],
  },
  {
    title: "Conveners",
    members: [
      "Dr. V. Krishnaveni — Professor & Head, Department of ECE",
      "Dr. G. R. Karpagam — Director, AI Consortium",
    ],
  },
  {
    title: "Chief Guest",
    members: ["Mr. Ravichandran — Chennai Head, Ericsson India Private Limited"],
  },
  {
    title: "Guest of Honour",
    members: [
      "Ms. Rupa Deshmukh — Head of University Programs and Academia-Industry Relations, Ericsson India Private Limited",
    ],
  },
  {
    title: "Distinguished Jury Panel",
    members: [
      "Mr. P. V. K. Ravikumar — Senior Expert, Telecom Architectures, Ericsson India Private Limited",
      "Dr. R. M. Karthik — Senior Researcher, Ericsson India Private Limited",
      "Dr. M. Saravanan — Former Principal Researcher, Ericsson India Private Limited",
    ],
  },
  {
    title: "Organizing Coordinators",
    members: [
      "Dr. P. Visalakshi — Professor, Department of ECE",
      "Dr. R. Venkateswari — Associate Professor, Department of ECE",
    ],
  },
];

const Committee = () => (
  <main className="committee-page">
    <div className="container">
      <header className="committee-header">
        <p className="committee-eyebrow">AI-driven 6G Use Cases — Hackathon 2027</p>
        <h1>Committee</h1>
        <p>Meet the patrons, conveners, guests, jury, and organizing coordinators.</p>
      </header>

      <div className="committee-list">
        {committeeGroups.map((group, index) => (
          <section className="committee-group" key={group.title}>
            <div className="committee-order">{String(index + 1).padStart(2, "0")}</div>
            <div>
              <h2>{group.title}</h2>
              <ul>
                {group.members.map((member) => (
                  <li key={member}>{member}</li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>
    </div>
  </main>
);

export default Committee;
