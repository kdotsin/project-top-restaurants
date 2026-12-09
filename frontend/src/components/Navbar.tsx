import { useContext, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import AuthContext from "../context/AuthContext.ts";

// NavLink tells us if its link is the current page, so we can make it glow
function linkClass({ isActive }: { isActive: boolean }) {
  if (isActive) {
    return "nav-link nav-link-active";
  }
  return "nav-link";
}

export default function Navbar() {
  const { user, token, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

  function toggleMenu() {
    setMenuOpen(!menuOpen);
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleLogout() {
    logout();
    closeMenu();
    navigate("/login");
  }

  return (
    <header className="border-b border-neon/40 bg-void/90 shadow-[0_0_16px_rgb(0_229_255/0.25)]">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-between px-4 py-3">
        <Link to="/" className="neon-title text-lg" onClick={closeMenu}>
          Top Restaurants
        </Link>

        {/* the menu button only shows on small screens */}
        <button
          type="button"
          className="rounded border border-neon/60 px-3 py-1 font-display text-xs tracking-widest text-neon md:hidden"
          onClick={toggleMenu}
          aria-expanded={menuOpen}
          aria-label="Toggle menu"
        >
          Menu
        </button>

        <ul className={`${menuOpen ? "flex" : "hidden"} w-full flex-col gap-1 pt-3 md:flex md:w-auto md:flex-row md:items-center md:pt-0`}>
          {token && (
            <>
              <li>
                <NavLink to="/" end className={linkClass} onClick={closeMenu}>
                  My Lists
                </NavLink>
              </li>
              <li>
                <NavLink to="/account" className={linkClass} onClick={closeMenu}>
                  {user ? user.username : "Account"}
                </NavLink>
              </li>
              <li>
                <button type="button" className="nav-link w-full text-left" onClick={handleLogout}>
                  Log Out
                </button>
              </li>
            </>
          )}

          {!token && (
            <>
              <li>
                <NavLink to="/login" className={linkClass} onClick={closeMenu}>
                  Log In
                </NavLink>
              </li>
              <li>
                <NavLink to="/register" className={linkClass} onClick={closeMenu}>
                  Register
                </NavLink>
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}
