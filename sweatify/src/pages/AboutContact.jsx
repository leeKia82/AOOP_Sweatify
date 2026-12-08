import { useState } from "react";
import useFetch from "../hooks/useFetch";
import {
  getTeamMembers,
  getContactSubjects,
  sendContactMessage,
  mapTeamMember,
  mapContactSubject,
  toList,
} from "../api/api";
import "./AboutContact.css";

const FALLBACK_SUBJECTS = [
  { value: "General Inquiry", label: "General Inquiry" },
  { value: "Court Booking Support", label: "Court Booking Support" },
  { value: "Venue Partnership", label: "Venue Partnership" },
  { value: "Community & Events", label: "Community & Events" },
];

export default function AboutContact() {
  const teamResult = useFetch(getTeamMembers, []);
  const subjectsResult = useFetch(getContactSubjects, []);

  const team = toList(teamResult.data).map(mapTeamMember);
  const apiSubjects = toList(subjectsResult.data).map(mapContactSubject);
  const subjects = apiSubjects.length > 0 ? apiSubjects : FALLBACK_SUBJECTS;

  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(null);

  const selectedSubject = form.subject || subjects[0]?.value || "General Inquiry";

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setSubmitError("Please fill in your name, email, and message.");
      return;
    }

    setSubmitting(true);
    try {
      await sendContactMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: selectedSubject,
        message: form.message.trim(),
      });
      setSubmitSuccess("Message sent! Our team will get back to you shortly.");
      setForm({ name: "", email: "", subject: selectedSubject, message: "" });
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page">
      {/* About Section */}
      <div className="section-label">About Sweatify</div>
      <h1 className="page-title">Built for Players, Powered by Community</h1>
      <p className="page-sub">
        Sweatify connects everyday athletes with local courts and active sports squads across six core disciplines.
      </p>

      <div className="about-mission-grid">
        <div className="about-box">
          <h2>Our Mission</h2>
          <p>
            Remove the friction of booking sports venues by bringing real-time court availability, transparent pricing, and instant digital payments into one place.
          </p>
        </div>
        <div className="about-box">
          <h2>Our Vision</h2>
          <p>
            Make active living effortless and social—so anyone can reserve a court in seconds or find sparring partners in their neighborhood.
          </p>
        </div>
      </div>

      {/* Founding Team Section */}
      <div className="section-label">The Builders</div>
      <h2 className="section-title" style={{ marginBottom: 24 }}>
        Founding Team
      </h2>

      {teamResult.loading ? (
        <div className="state-box" style={{ marginBottom: 48 }}>
          Loading team members...
        </div>
      ) : teamResult.error ? (
        <div className="state-box is-error" style={{ marginBottom: 48 }}>
          <p>Could not load team members: {teamResult.error}</p>
        </div>
      ) : team.length === 0 ? (
        <div className="state-box" style={{ marginBottom: 48 }}>
          <p>Sweatify Engineering & Product Team — AOOP Final Project.</p>
        </div>
      ) : (
        <div className="team-grid">
          {team.map((member) => {
            const initials = member.name
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();
            return (
              <article key={member.id} className="team-card">
                <div className="team-avatar">
                  {member.avatar ? (
                    <img src={member.avatar} alt={member.name} />
                  ) : (
                    initials
                  )}
                </div>
                <h3>{member.name}</h3>
                <div className="team-role">{member.role}</div>
                {member.bio && <p className="team-bio">{member.bio}</p>}
              </article>
            );
          })}
        </div>
      )}

      {/* Contact Section */}
      <div id="contact">
        <div className="section-label">Get in Touch</div>
        <h2 className="section-title">Contact Us</h2>
        <p className="section-sub" style={{ marginBottom: 28 }}>
          Have a question about bookings, partnerships, or communities? Send us a message and preview it before submitting.
        </p>

        <div className="contact-layout">
          <form className="contact-card" onSubmit={handleSubmit} noValidate>
            {submitSuccess && (
              <p className="alert-ok" style={{ marginBottom: 16 }}>
                {submitSuccess}
              </p>
            )}
            {submitError && (
              <p
                className="alert-error"
                style={{ marginBottom: 16 }}
                role="alert"
              >
                {submitError}
              </p>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="contact-name">
                Your Name
              </label>
              <input
                id="contact-name"
                type="text"
                className="form-input"
                placeholder="Enter your full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="contact-email">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="contact-subject">
                Subject
              </label>
              <select
                id="contact-subject"
                className="form-input"
                value={selectedSubject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              >
                {subjects.map((sub) => (
                  <option key={sub.value} value={sub.value}>
                    {sub.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="contact-message">
                Message
              </label>
              <textarea
                id="contact-message"
                rows="4"
                className="form-input"
                placeholder="Write your message here..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
            </div>

            <button
              type="submit"
              className="btn btn-lime btn-block"
              disabled={submitting}
            >
              {submitting ? "Sending..." : "Send Message"}
            </button>
          </form>

          {/* Submission Preview & Info */}
          <aside className="preview-card">
            <h3>Submission Preview</h3>
            <div className="preview-row">
              <span>From</span>
              <div>
                {form.name.trim() || "Your Name"}{" "}
                {form.email.trim() ? `(${form.email.trim()})` : ""}
              </div>
            </div>
            <div className="preview-row">
              <span>Subject</span>
              <div>{selectedSubject}</div>
            </div>
            <div className="preview-row">
              <span>Message</span>
              <div className="preview-message-box">
                {form.message.trim() || "Your message preview will appear here..."}
              </div>
            </div>
            <div className="preview-row" style={{ marginTop: 18, marginBottom: 0 }}>
              <span>Direct Support</span>
              <div>support@sweatify.id · Jakarta, Indonesia</div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}