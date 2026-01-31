import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-gray-200 shadow-card sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <img src="/images/logo.png" alt="AroundU" className="h-8 w-auto" />
            </Link>
            <div className="hidden md:ml-8 md:flex md:gap-6">
              <Link
                to="/explore"
                className="text-charcoal hover:text-primary font-medium transition"
              >
                Explore
              </Link>
              {user && (
                <Link
                  to="/saved"
                  className="text-charcoal hover:text-primary font-medium transition"
                >
                  Saved
                </Link>
              )}
              {user?.role === 'organizer' && (
                <Link
                  to="/organizer"
                  className="text-charcoal hover:text-primary font-medium transition"
                >
                  Dashboard
                </Link>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-pearl transition"
                >
                  <span className="hidden sm:inline text-charcoal font-medium">
                    {user.name}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center text-secondary font-semibold">
                    {user.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                </button>
                {userMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setUserMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-1 w-48 py-2 bg-white rounded-xl shadow-card-hover border border-gray-100 z-20">
                      <Link
                        to="/profile"
                        className="block px-4 py-2 text-charcoal hover:bg-pearl"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        Profile
                      </Link>
                      <Link
                        to="/saved"
                        className="block px-4 py-2 text-charcoal hover:bg-pearl"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        Saved Events
                      </Link>
                      <Link
                        to="/reminders"
                        className="block px-4 py-2 text-charcoal hover:bg-pearl"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        Reminders
                      </Link>
                      {user.role === 'organizer' && (
                        <Link
                          to="/organizer"
                          className="block px-4 py-2 text-charcoal hover:bg-pearl"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          Organizer Dashboard
                        </Link>
                      )}
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50"
                      >
                        Log out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-charcoal hover:text-primary font-medium"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-dark transition"
                >
                  Sign up
                </Link>
              </>
            )}

            <button
              className="md:hidden p-2 rounded-lg hover:bg-pearl"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100">
            <Link to="/explore" className="block py-2 text-charcoal" onClick={() => setMenuOpen(false)}>
              Explore
            </Link>
            {user && (
              <>
                <Link to="/saved" className="block py-2 text-charcoal" onClick={() => setMenuOpen(false)}>
                  Saved
                </Link>
                <Link to="/profile" className="block py-2 text-charcoal" onClick={() => setMenuOpen(false)}>
                  Profile
                </Link>
                {user.role === 'organizer' && (
                  <Link to="/organizer" className="block py-2 text-charcoal" onClick={() => setMenuOpen(false)}>
                    Dashboard
                  </Link>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
