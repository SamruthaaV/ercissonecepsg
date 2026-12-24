// API Configuration
// export const API_BASE_URL =
// process.env.REACT_APP_API_URL || "http://localhost:5000/api";
export const API_BASE_URL = "https://ps-gtech-ericcson-backend.vercel.app/api";

export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCRcYjLrzshssmqTBrxgnFgl61KzJcVdU8",
  authDomain: "ericsson-hackathon-63f00.firebaseapp.com",
  projectId: "ericsson-hackathon-63f00",
  storageBucket: "ericsson-hackathon-63f00.firebasestorage.app",
  messagingSenderId: "695299479598",
  appId: "1:695299479598:web:f76fbd4c3d7ab7f00fe7bf",
  measurementId: "G-25GG0RDPNR",
};

// Admin Configuration
export const ADMIN_PASSWORD = "Psgece_1234";

// Department List
export const DEPARTMENTS = ["ECE", "CSE", "RAE"];

// Team Credentials (Pre-registered teams)
// ...existing code...

// Team Credentials (Pre-registered teams)
export const TEAM_CREDENTIALS = [];

// ...existing code...

// Cloudinary Configuration
export const CLOUDINARY_CONFIG = {
  cloudName: "drvtankdr",
  uploadPreset: "hackathon_logos",
  folder: "hackathon-logos",
};

// Priority Levels for Announcements
export const PRIORITY_LEVELS = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
};

// Proposal Status
export const PROPOSAL_STATUS = {
  DRAFT: "draft",
  SUBMITTED: "submitted",
  SELECTED: "selected",
  REJECTED: "rejected",
};

// Form Validation Rules
export const VALIDATION_RULES = {
  MAX_FILE_SIZE: 5000000, // 5MB
  ALLOWED_IMAGE_TYPES: [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "image/webp",
  ],
  MIN_TEAM_MEMBERS: 3,
  MAX_TEAM_MEMBERS: 3,
  MAX_SELECTED_TEAMS: 15,
};

// Route Paths
export const ROUTES = {
  HOME: "/",
  ANNOUNCEMENTS: "/announcements",
  SELECTED_TEAMS: "/selected-teams",
  SUBMIT_PROPOSAL: "/submit-proposal",
  ADMIN: "/admin",
};
