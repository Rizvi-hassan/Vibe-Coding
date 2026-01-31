import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-charcoal text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link to="/" className="inline-block">
              <img src="/images/logo.png" alt="AroundU" className="h-8 w-auto brightness-0 invert" />
            </Link>
            <p className="mt-3 text-gray-400 text-sm max-w-md">
              Discover events near you. Connect with your community through music, tech, sports, art, and more.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3">Explore</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/explore" className="text-gray-400 hover:text-accent transition">
                  All Events
                </Link>
              </li>
              <li>
                <Link to="/explore?featured=true" className="text-gray-400 hover:text-accent transition">
                  Featured
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3">Account</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/login" className="text-gray-400 hover:text-accent transition">
                  Log in
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-gray-400 hover:text-accent transition">
                  Sign up
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-700 text-center text-gray-500 text-sm">
          © {new Date().getFullYear()} AroundU. Built for discovery.
        </div>
      </div>
    </footer>
  );
}
