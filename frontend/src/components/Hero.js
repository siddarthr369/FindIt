import React from "react";

function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <p className="tagline">
          YOUR COMMUNITY LOST & FOUND
        </p>

        <h1>
          Lost something?
          <br />
          <span>Let's find it.</span>
        </h1>

        <p className="hero-description">
          Lost or found something on campus?
          FindIt helps connect people and bring
          lost belongings back home.
        </p>

        <div className="hero-buttons">
          <button className="lost-btn">
            I Lost Something
          </button>

          <button className="found-btn">
            I Found Something
          </button>
        </div>
      </div>

      <div className="hero-image">
        <div className="image-card">
          <div className="image-emoji">🎒</div>
          <h3>Lost Items?</h3>
          <p>Someone might have found them!</p>
          <span className="success-label">
            Together, we can recover.
          </span>
        </div>
      </div>
    </section>
  );
}

export default Hero;