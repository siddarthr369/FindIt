import React from "react";

function HowItWorks() {
  const steps = [
    { icon: "📝", title: "Report", description: "Report the item you lost or found." },
    { icon: "🔍", title: "Search", description: "Search for matching items." },
    { icon: "🤝", title: "Connect", description: "Connect with the owner or finder." },
    { icon: "🎉", title: "Recover", description: "Verify and get your belongings back." }
  ];

  return (
    <section className="how-section" id="how">
      <h2>How FindIt Works</h2>

      <p className="section-description">
        Getting your belongings back is simple.
      </p>

      <div className="steps">
        {steps.map((step) => (
          <div className="step-card" key={step.title}>
            <div className="step-icon">{step.icon}</div>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default HowItWorks;