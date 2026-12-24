import React from "react";
import { Link, useParams } from "react-router-dom";
import "./ProblemStatementDetail.css";

const problemStatements = {
  "preventive-healthcare-system": {
    title: "Preventive Healthcare System",
    coordinator: {
      name: "Dr. L. Thulasimani",
      phone: "9443654012",
      email: "ltm.ece@psgtech.ac.in",
    },
    paragraphs: [
      "The impending 6G mobile communication standard has a great deal of potential to speed up the digital transformation of the healthcare industry. Specifically, the collection of information from wearable sensors may improve the effectiveness of preventative healthcare measures.",
      "Create a wearable healthcare system with 6G capabilities to monitor chronic patients in real time. This will allow for continuous health tracking with precise location, early identification of critical conditions with precise KPIs, and proactive healthcare management. Solutions may make use of edge computing, real-time data analytics, ultra-low latency, and high-reliability networking.",
      "AI is used by wearables and 6G-enabled health devices to process biometric data and produce useful insights. Personalized dietary, exercise, and medication management suggestions could help patients better manage chronic illnesses and enhance their general quality of life.",
      "Improved quality, decreased latency, reliable connectivity, patient data security, and system resilience should remain top priorities.",
    ],
  },
  "digital-twin-smart-transport": {
    title: "Digital Twin-Based Smart Transport System",
    coordinator: {
      name: "Dr. K. V. Anusuya",
      phone: "98439 69627",
      email: "kva.ece@psgtech.ac.in",
    },
    paragraphs: [
      "By connecting a virtual digital environment to the real world, digital twins make it easier to monitor and operate systems and change or customize their features using a programmed approach.",
      "Create a digital twin application that addresses a practical issue in India, particularly with regard to the smart transportation system. Create a city-based structure with several districts, important crossroads, and several arterial roadways.",
      "Construct 6G integrated sensing and communication base stations and digital twin models to identify an accident quickly, clear it efficiently, predict traffic delays, and reroute vehicles. The system should handle up to approximately 1000 cars per square kilometer with sensing delays of 1–5 seconds.",
      "Anonymized tracking should protect personal privacy. Precise trajectory tracking and collision prevention can reduce collision rates and improve traffic flow for connected and autonomous vehicles and vulnerable road users.",
    ],
  },
  "immersive-communication": {
    title: "Immersive Communication",
    coordinator: {
      name: "Dr. R. Venkateswari",
      phone: "8220299909",
      email: "rvi.ece@psgtech.ac.in",
    },
    paragraphs: [
      "Use cases for immersive communication combine information, overlays, and digital objects with the physical world. The adoption of these use cases is anticipated to accelerate with new devices such as thin, lightweight AR glasses.",
      "Holographic Conferencing: Create real-time holographic meetings with synchronized speech and gesture to produce a strong sensation of presence and natural engagement.",
      "Spatial Collaboration: Enable users to manipulate shared 3D models using haptic feedback for design, engineering, and prototyping. Engineers and architects could collaboratively improve virtual building models and quickly assess layout and construction changes.",
      "Cloud Gaming and Streaming: Build experiences that automatically adapt to network conditions for smooth, low-latency, high-resolution games and immersive media, even in congested areas.",
      "Education and Guided Tours: Use AI-mediated interactive experiences and immersive reality tours for hands-on learning, virtual laboratories, and historical exploration.",
    ],
  },
  "indigenous-defence-solution": {
    title: "Indigenous Defence Solution",
    coordinator: {
      name: "Dr. P. Visalakshi",
      phone: "9952718215",
      email: "spv.ece@psgtech.ac.in",
    },
    paragraphs: [
      "During emergencies, 6G can dynamically adjust to prioritize emergency communications and guarantee continuous connectivity for first responders.",
      "A sovereign solution is required during conflict where the global internet is unavailable. National telecommunications networks should enable geographic coverage, while 6G deep sensing and positioning capabilities accurately locate objects, devices, movement, temperature, and velocity.",
      "Telecommunication towers can function as sensors in their surroundings. A mesh of sensing silos can provide comprehensive geographic vision, while defense and intelligence services use dedicated, secure APIs for deeper insights.",
      "Where satellite and GPS data are available, selectively integrate sensing and positioning data. Operators can provide defense applications with real-time raw sensor data and pre-processed AI inference, including face and image recognition, current coordinates, and expected movement.",
      "The solution should support seamless coverage, satellite backup, AI-powered self-healing, automated observability, SLA prediction, UAV swarms, sensor networks, real-time disaster mapping, intruder detection, and survivor location.",
    ],
  },
  "mission-critical-utility-networks": {
    title: "Mission-Critical 6G Networks for the Utility Sector",
    coordinator: {
      name: "Dr. S. Mohandass",
      phone: "9965506820",
      email: "smd.ece@psgtech.ac.in",
    },
    paragraphs: [
      "Beyond 5G's URLLC ambitions, mission-critical 6G networks should support sub-millisecond latency, 99.99999% reliability, AI-driven self-healing, and integrated sensing and non-terrestrial connectivity for power grids.",
      "Reliability depends on seamless service continuity across networks and interoperability with non-3GPP technologies. 6G can help power grids avert outages and preserve grid stability through real-time monitoring and control.",
      "AI Self-Healing and Automation: Network AI models should predict failures, modify slices, and restore links without human assistance.",
      "Sensing and Positioning: Networks should act as sensors and highly accurate trackers to enable autonomous mapping and faster responses.",
      "Multi-Layer Continuity: Integration across low-Earth-orbit satellites, drones, HAPS, and terrestrial cells should maintain critical connectivity in remote or damaged locations.",
      "Utilities should gather continuous telemetry from substations, smart meters, and distributed energy resources to identify voltage decreases or load imbalances early and initiate automated changes.",
      "End-to-end SLAs should guarantee essential-service prioritization and observable parameters for provider-customer agreements. Automation, rapid coverage restoration, and consistent SLA performance should build operational trust.",
    ],
  },
};

const ProblemStatementDetail = () => {
  const { slug } = useParams();
  const statement = problemStatements[slug];

  if (!statement) {
    return (
      <main className="problem-detail-page">
        <div className="problem-detail-container">
          <h1>Problem statement not found</h1>
          <Link className="problem-back-link" to="/#problem-statements">
            Back to problem statements
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="problem-detail-page">
      <div className="problem-detail-container">
        <Link className="problem-back-link" to="/#problem-statements">
          Back to problem statements
        </Link>
        <h1>{statement.title}</h1>
        <div className="problem-detail-content">
          {statement.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        <aside className="problem-coordinator">
          <h2>Project Coordinator</h2>
          <p><strong>{statement.coordinator.name}</strong></p>
          <p>Contact Number - {statement.coordinator.phone}</p>
          <p>
            Email ID -{" "}
            <a href={`mailto:${statement.coordinator.email}`}>
              {statement.coordinator.email}
            </a>
          </p>
        </aside>
      </div>
    </main>
  );
};

export default ProblemStatementDetail;
