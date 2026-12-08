import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Courts from "./pages/Courts";
import Booking from "./pages/Booking";
import PaymentConfirmation from "./pages/PaymentConfirmation";
import Profile from "./pages/Profile";
import AdminCourts from "./pages/AdminCourts";
import Communities from "./pages/Communities";
import AdminCommunities from "./pages/AdminCommunities";
import AboutContact from "./pages/AboutContact";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

// A page wrapped in <RequireAuth> can only be opened when logged in.
// Otherwise the user is sent to /login, and after logging in comes back here.
function RequireAuth({ children }) {
  const { isLoggedIn } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}

function RequireAdmin({ children }) {
  const { isLoggedIn, isAdmin, authLoading } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (authLoading) {
    return (
      <main className="page">
        <div className="state-box">Checking permissions...</div>
      </main>
    );
  }
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  return children;
}

// Small temporary page for parts that are not built yet.
function SimplePage({ title, text }) {
  return (
    <main className="page">
      <h1 className="page-title">{title}</h1>
      <p className="page-sub">{text}</p>
    </main>
  );
}

// Each <Route> says: "when the URL is this path, show this page".
// When your friend adds a page, they add ONE new <Route> line here.
export default function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        {/* Step 2: Login and Sign Up */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Step 3: Browse and Search Courts.
            Step 4: the Booking popup is a CHILD route, so the court list
            stays visible behind it. :id is the court's id from the API. */}
        <Route path="/courts" element={<Courts />}>
          <Route
            path=":id/book"
            element={
              <RequireAuth>
                <Booking />
              </RequireAuth>
            }
          />
        </Route>

        <Route
          path="/bookings/:id/confirmation"
          element={
            <RequireAuth>
              <PaymentConfirmation />
            </RequireAuth>
          }
        />

        {/* Your friend's part (replace SimplePage with their real page) */}
        <Route
          path="/profile"
          element={
            <RequireAuth>
              <Profile />
            </RequireAuth>
          }
        />

        <Route path="/communities" element={<Communities />} />

        <Route
          path="/admin/courts"
          element={
            <RequireAdmin>
              <AdminCourts />
            </RequireAdmin>
          }
        />

        <Route
          path="/admin/communities"
          element={
            <RequireAdmin>
              <AdminCommunities />
            </RequireAdmin>
          }
        />

        <Route path="/about" element={<AboutContact />} />
        <Route path="/contact" element={<AboutContact />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Anything else */}
        <Route
          path="*"
          element={
            <SimplePage
              title="404 - Page not found"
              text="This page does not exist."
            />
          }
        />
      </Routes>

      <Footer />
    </>
  );
}
