import { Link } from "react-router-dom";
import sports from "../data/sports";
import { placeholderStats, features } from "../data/siteInfo";
import "./Home.css";

export default function Home() {
  return (
    <main className="home">
      {/* 1. HERO */}
      <div className="hero">
        <div className="hero-left">
          <div className="hero-badge">
            <span>🔥 #1 Sports Platform Indonesia</span>
          </div>
          <h1>
            Find Your <span className="accent">Court,</span>
            <br />
            Find Your <span className="accent">Game</span>
          </h1>
          <p>
            Book sports courts, find playing partners, shop for equipment and
            get injury advice — all in one platform.
          </p>
          <div className="hero-btns">
            <Link to="/courts" className="btn btn-primary">
              Book Now →
            </Link>
            <Link to="/courts" className="btn-outline">
              Browse Courts
            </Link>
          </div>

          {/* 2. STATISTICS (frontend constants, NOT from the API) */}
          <div className="hero-stats">
            {placeholderStats.map((stat) => (
              <div className="stat-item" key={stat.label}>
                <div className="stat-num">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
          <p className="stats-note">
            * Demo figures from the design, not verified statistics.
          </p>
        </div>

        {/* 3. SPORTS: each card links to /courts?sport=... */}
        <div className="hero-visual">
          <div className="hero-card-grid">
            {sports.map((sport) => (
              <Link
                key={sport.name}
                to={`/courts?sport=${encodeURIComponent(sport.name)}`}
                className={`sport-card c-${sport.color}`}
              >
                <div className="sport-icon">{sport.icon}</div>
                <div className="sport-name">{sport.name}</div>
                <div className={`sport-price ${sport.color}`}>
                  Browse courts →
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="divider" />

      {/* 4. FEATURES (static text, as required) */}
      <section className="page-section">
        <p className="section-label">Why Sweatify?</p>
        <h2 className="section-title">
          Everything You Need
          <br />
          in One App
        </h2>
        <p className="section-sub">
          The most complete platform for sports lovers in Indonesia.
        </p>
        <div className="features-grid">
          {features.map((feature) => (
            <div className="feature-card" key={feature.title}>
              <div className={`feature-icon icon-${feature.color}`}>
                {feature.icon}
              </div>
              <div className="feature-title">{feature.title}</div>
              <div className="feature-desc">{feature.text}</div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
