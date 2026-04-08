import React from 'react';
import { NavLink } from 'react-router-dom';
import { Heart, User, BarChart2, Utensils, Calendar, Flame, Activity } from 'lucide-react';

const Navbar = () => {
  const navItems = [
    { path: '/', icon: Heart, label: 'Home' },
    { path: '/analytics', icon: BarChart2, label: 'Analytics' },
    { path: '/food-analyzer', icon: Utensils, label: 'Food' },
    { path: '/meal-planner', icon: Calendar, label: 'Meals' },
    { path: '/calorie-checker', icon: Flame, label: 'Calories' },
    { path: '/fitness-progress', icon: Activity, label: 'Fitness' },
    { path: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <NavLink to="/" className="navbar-brand">
          <Heart size={24} />
          <span>Health Horizon</span>
        </NavLink>
        <div className="navbar-links">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
