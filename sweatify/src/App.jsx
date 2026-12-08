import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Courts from "./pages/Courts";
import Booking from "./pages/Booking";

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

        {/* Your friend's part (replace SimplePage with their real page) */}
        <Route
          path="/profile"
          element={
            <RequireAuth>
              <SimplePage
                title="Profile"
                text="This page is built in a later step."
              />
            </RequireAuth>
          }
        />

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
