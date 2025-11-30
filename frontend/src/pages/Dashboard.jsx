import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalBookings: 0,
    upcomingTrips: 0,
    totalSpent: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (!user.id) {
      navigate('/login');
      return;
    }
    fetchUserBookings();
  }, []);

  const fetchUserBookings = async () => {
    try {
      const response = await fetch(`http://localhost:8080/api/bookings/user/${user.id}`);
      if (response.ok) {
        const bookings = await response.json();
        setRecentBookings(bookings.slice(0, 5));
        
        // Calculate stats
        const upcoming = bookings.filter(b => 
          b.status === 'confirmed' && new Date(b.flight?.departureTime) > new Date()
        ).length;
        const total = bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
        
        setStats({
          totalBookings: bookings.length,
          upcomingTrips: upcoming,
          totalSpent: total
        });
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-8 py-6">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back, {user.username}!</p>
        </header>

        <main className="p-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Bookings</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalBookings}</p>
                </div>
                <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">🎫</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Upcoming Trips</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.upcomingTrips}</p>
                </div>
                <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">✈️</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Spent</p>
                  <p className="text-3xl font-bold text-gray-900">${stats.totalSpent.toFixed(2)}</p>
                </div>
                <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">💰</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button 
                onClick={() => navigate('/search')}
                className="flex items-center space-x-3 p-4 border-2 border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
              >
                <span className="text-2xl">🔍</span>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Find Tickets</p>
                  <p className="text-sm text-gray-600">Search for flights</p>
                </div>
              </button>

              <button 
                onClick={() => navigate('/my-bookings')}
                className="flex items-center space-x-3 p-4 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <span className="text-2xl">📋</span>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">My Bookings</p>
                  <p className="text-sm text-gray-600">View your tickets</p>
                </div>
              </button>

              <button 
                onClick={() => navigate('/profile')}
                className="flex items-center space-x-3 p-4 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <span className="text-2xl">👤</span>
                <div className="text-left">
                  <p className="font-semibold text-gray-900">Profile</p>
                  <p className="text-sm text-gray-600">Manage account</p>
                </div>
              </button>
            </div>
          </div>

          {/* Recent Bookings */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Bookings</h2>
            {recentBookings.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">No bookings yet</p>
                <button 
                  onClick={() => navigate('/search')}
                  className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Book Your First Ticket
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {recentBookings.map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center space-x-4">
                      <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <span>✈️</span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {booking.flight?.origin} → {booking.flight?.destination}
                        </p>
                        <p className="text-sm text-gray-600">
                          {booking.flight?.flightNumber} • Seat {booking.seatNumber}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">${booking.totalPrice}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        booking.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {booking.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
