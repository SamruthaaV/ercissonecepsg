import { collection, deleteDoc, doc, getDocs, limit, query, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import { ADMIN_PASSWORD, VALIDATION_RULES } from "./constants";

export const seedFirebaseDefaults = async () => {
  await setDoc(doc(db, "settings", "main"), {
    adminPassword: ADMIN_PASSWORD,
    submissionDeadline: null,
    maxSelectedTeams: VALIDATION_RULES.MAX_SELECTED_TEAMS,
  }, { merge: true });

  if (!localStorage.getItem("registered_team_cleanup_done_v2")) {
    const teamSnapshot = await getDocs(collection(db, "teams"));
    await Promise.all(
      teamSnapshot.docs.map(teamDoc =>
        deleteDoc(teamDoc.ref).catch(() => undefined)
      )
    );

    const proposalSnapshot = await getDocs(collection(db, "proposals"));
    await Promise.all(
      proposalSnapshot.docs.map(proposalDoc =>
        deleteDoc(proposalDoc.ref).catch(() => undefined)
      )
    );

    localStorage.setItem("registered_team_cleanup_done_v2", "true");
  }

  const announcements = await getDocs(query(collection(db, "announcements"), limit(1)));
  if (announcements.empty) {
    await setDoc(doc(db, "announcements", "welcome"), {
      title: "Welcome",
      content: "Welcome to the AI-driven 6G Use Cases - Hackathon 2027.",
      priority: "medium",
      createdAt: new Date(),
    });
  }
};
