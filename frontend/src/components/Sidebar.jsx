import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: '' },
    { name: 'Find Tickets', path: '/search', icon: '' },
    { name: 'My Bookings', path: '/my-bookings', icon: '' },
    { name: 'Profile', path: '/profile', icon: '' },
  ];

  // Add admin menu if user is admin
  if (user.role === 'admin') {
    menuItems.push({ name: 'Admin Panel', path: '/admin', icon: '' });
  }

  return (
    <div className="h-screen w-64 bg-blue-700 text-white flex flex-col">
      {/* User Profile Section */}
      <div className="p-6 border-b border-blue-600">
        <div className="flex items-center space-x-3">
          <div className="h-12 w-12 rounded-full bg-blue-500 flex items-center justify-center text-xl font-bold">
            {user.username ? user.username[0].toUpperCase() : 'U'}
          </div>
          <div>
            <h3 className="font-semibold text-white">{user.username || 'User'}</h3>
            <p className="text-xs text-blue-200">{user.email || 'user@example.com'}</p>
          </div>
        </div>
      </div>
      
      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
              location.pathname === item.path
                ? 'bg-blue-600 text-white font-medium'
                : 'text-blue-100 hover:bg-blue-600/50'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.name}</span>
          </Link>
        ))}
      </nav>
      
      {/* Logout Button */}
      <div className="p-4 border-t border-blue-600">
        <button 
          onClick={handleLogout}
          className="flex items-center space-x-3 px-4 py-3 w-full rounded-lg text-blue-100 hover:bg-blue-600/50 transition-colors"
        >
          <span></span>
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
