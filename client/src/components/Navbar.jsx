import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import './Navbar.css';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/plan', label: 'Plan Journey' },
  { to: '/battery', label: 'Battery Health' },
  { to: '/saved', label: 'Saved Journeys' },
  { to: '/garage', label: 'My Vehicles' },
];

export default function Navbar() {
  const { pathname } = useLocation();

  return (
    <div className="navbar-wrapper">
      <nav className="navbar-capsule">
        <Link to="/" className="navbar-logo">
          <span className="logo-text">EV<span className="text-orange">Planner</span></span>
        </Link>
        <ul className="navbar-links">
          {NAV_LINKS.map(({ to, label }) => {
            const isActive = pathname === to;
            return (
              <li key={to} className="nav-item">
                <Link
                  to={to}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                >
                  {label}
                </Link>
                {isActive && (
                  <motion.div
                    className="nav-active-pill"
                    layoutId="activePill"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
