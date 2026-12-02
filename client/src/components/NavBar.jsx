// client/src/components/NavBar.jsx
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth-context";

const linkClass = ({ isActive }) =>
  `text-sm ${isActive ? "font-semibold text-indigo-600" : "text-gray-600"}`;

export function NavBar() {
  const { isSignedIn, user, signOut } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    signOut();
    navigate("/");
  }

  return (
    <nav className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
      <div className="flex items-center gap-2">
        {/* Exercise 1: Brand Icon */}
        <svg
          className="w-6 h-6 text-indigo-600"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M21.731 2.269a2.625 2.625 0 00-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 000-3.712zM19.513 8.199l-3.712-3.712-8.4 8.4a5.25 5.25 0 00-1.32 2.214l-.8 2.685a.75.75 0 00.933.933l2.685-.8a5.25 5.25 0 002.214-1.32l8.4-8.4z" />
        </svg>
        <span className="font-bold text-lg">Inkwell</span>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
        <NavLink to="/" className={linkClass}>
          Feed
        </NavLink>
        {isSignedIn ? (
          <>
            <NavLink to="/write" className={linkClass}>
              Write
            </NavLink>
            <span className="text-sm text-gray-600">
              Signed in as {user.displayName}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="text-sm text-gray-600 underline min-h-[44px]"
            >
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={linkClass}>
              Log in
            </NavLink>
            <NavLink to="/register" className={linkClass}>
              Register
            </NavLink>
          </>
        )}
      </div>
    </nav>
  );
}