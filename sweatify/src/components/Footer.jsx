import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <div className="footer-logo">
            Sweat<span>ify</span>
          </div>
          <div className="footer-desc">
            Platform olahraga #1 Indonesia. Booking court, beli equipment, cari teman main, dan konsultasi dokter — all
            in one.
          </div>
          <div className="footer-socials">
            <span className="social-pill">📸</span>
            <span className="social-pill">🐦</span>
            <span className="social-pill">🎵</span>
            <span className="social-pill">▶️</span>
          </div>
        </div>

        <div className="footer-col">
          <h4>Platform</h4>
          <Link to="/courts">Book Court</Link>
          {/* <span>Shop</span> */}
          <span>Community</span>
          {/* <span>Konsultasi</span> */}
        </div>

        <div className="footer-col">
          <h4>Support</h4>
          <span>About Us</span>
          <span>Contact</span>
          {/* <span>Feedback</span>
          <span>FAQ</span> */}
        </div>

        <div className="footer-col">
          <h4>Legal</h4>
          <span>Syarat &amp; Ketentuan</span>
          <span>Kebijakan Privasi</span>
          <span>Cookie Policy</span>
          <span>Refund Policy</span>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-copy">© 2026 Sweatify. All rights reserved.</div>
        <div className="footer-badges">
          <div className="footer-badge">📲 App Store</div>
          <div className="footer-badge">🤖 Google Play</div>
        </div>
      </div>
    </footer>
  );
}