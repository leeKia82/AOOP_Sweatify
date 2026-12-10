import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

const CART_COUNT = 3;

const NAV_LINKS = [
  { label: "Home", to: "/", end: true },
  { label: "Book Court", to: "/courts" },
  { label: "Community", to: "/communities" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export default function Navbar() {
  const { isLoggedIn, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleLogout() {
    logout();
    closeMenu();
    navigate("/");
  }

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo" onClick={closeMenu}>
        Sweat<span>ify</span>
      </Link>

      <div className={`nav-links ${menuOpen ? "open" : ""}`}>
        {NAV_LINKS.map((item) =>
          item.to ? (
            <NavLink key={item.label} to={item.to} end={item.end} onClick={closeMenu}>
              {item.label}
            </NavLink>
          ) : (
            <span key={item.label} title="Coming soon">
              {item.label}
            </span>
          )
        )}
      </div>

      <div className="nav-actions">
        {/* <span className="cart-icon" title="Cart">
          🛒<span className="cart-badge">{CART_COUNT}</span>
        </span> */}

        {isLoggedIn ? (
          <>
            {isAdmin && (
              <Link to="/admin/courts" className="btn btn-ghost" onClick={closeMenu}>
                Admin
              </Link>
            )}
            <Link to="/profile" className="btn btn-ghost" onClick={closeMenu}>
              Profile
            </Link>
            <button type="button" className="btn btn-lime" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost" onClick={closeMenu}>
              Masuk
            </Link>
            <Link to="/register" className="btn btn-lime" onClick={closeMenu}>
              Daftar
            </Link>
          </>
        )}

        <button
          type="button"
          className="burger"
          aria-label="Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  );
}