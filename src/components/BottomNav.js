import React from 'react';
import { NavLink } from 'react-router-dom';
import { Heart, User, BarChart2, Utensils, Calendar, Flame, Activity } from 'lucide-react';

const BottomNav = () => {
  const navItems = [
    { path: '/', icon: Heart, label: 'Home' },
    { path: '/analytics', icon: BarChart2, label: 'Stats' },
    { path: '/food-analyzer', icon: Utensils, label: 'Food' },
    { path: '/meal-planner', icon: Calendar, label: 'Meals' },
    { path: '/fitness-progress', icon: Activity, label: 'Fitness' },
    { path: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <nav className="bottom-nav">
      <div className="bottom-nav-content">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
          >
            <item.icon size={22} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
