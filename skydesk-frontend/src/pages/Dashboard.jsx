import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalBookings: 0,
    upcomingTrips: 0,
    totalSpent: 0,
    savedAmount: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    if (!user.username) {
      navigate('/login');
      return;
    }
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/bookings/user/${user.id}`);
      if (response.ok) {
        const bookings = await response.json();
        setRecentBookings(bookings.slice(0, 5));
        
        const upcoming = bookings.filter(b => 
          b.status === 'confirmed' && new Date(b.flight?.departureTime) > new Date()
        ).length;
        const total = bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
        
        setStats({
          totalBookings: bookings.length,
          upcomingTrips: upcoming,
          totalSpent: total,
          savedAmount: total * 0.15
        });
      }
    } catch (error) {
      // Use mock data if backend is not available
      console.log('Using mock data for dashboard');
      setTimeout(() => {
        setStats({
          totalBookings: 12,
          upcomingTrips: 3,
          totalSpent: 2450.00,
          savedAmount: 367.50
        });
        
        setRecentBookings([
          {
            id: 1,
            flight: {
              flightNumber: 'TF-101',
              origin: 'New York',
              destination: 'London',
              departureTime: '2025-12-15T10:00:00',
              airline: 'TicketFlow Airlines'
            },
            seatNumber: '12A',
            totalPrice: 450,
            status: 'confirmed',
            bookingDate: '2025-11-25'
          },
          {
            id: 2,
            flight: {
              flightNumber: 'TF-205',
              origin: 'Paris',
              destination: 'Tokyo',
              departureTime: '2025-12-20T14:30:00',
              airline: 'TicketFlow Airlines'
            },
            seatNumber: '8C',
            totalPrice: 890,
            status: 'confirmed',
            bookingDate: '2025-11-20'
          },
          {
            id: 3,
            flight: {
              flightNumber: 'TF-312',
              origin: 'Dubai',
              destination: 'Singapore',
              departureTime: '2025-11-10T08:00:00',
              airline: 'TicketFlow Airlines'
            },
            seatNumber: '15B',
            totalPrice: 620,
            status: 'completed',
            bookingDate: '2025-10-28'
          }
        ]);
      }, 1000);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner size="xl" text="Loading your dashboard..." />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <PageHeader
            title={`Welcome back, ${user.username}!`}
            subtitle="Here's an overview of your bookings and account"
          />

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Total Bookings"
              value={stats.totalBookings}
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                </svg>
              }
              trend="up"
              trendValue="+12%"
            />
            
            <StatCard
              title="Upcoming Trips"
              value={stats.upcomingTrips}
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              }
              trend="up"
              trendValue="+3"
            />
            
            <StatCard
              title="Total Spent"
              value={`$${stats.totalSpent.toFixed(2)}`}
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            />
            
            <StatCard
              title="Saved Amount"
              value={`$${stats.savedAmount.toFixed(2)}`}
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              }
              trend="up"
              trendValue="+15%"
            />
          </div>

          {/* Quick Actions */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={() => navigate('/search')}
                className="p-6 bg-white border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md smooth-transition text-left"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Find Tickets</h3>
                <p className="text-gray-600 text-sm">Search for your next adventure</p>
              </button>

              <button
                onClick={() => navigate('/my-bookings')}
                className="p-6 bg-white border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md smooth-transition text-left"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">My Bookings</h3>
                <p className="text-gray-600 text-sm">View and manage your trips</p>
              </button>

              <button
                onClick={() => navigate('/profile')}
                className="p-6 bg-white border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md smooth-transition text-left"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Profile Settings</h3>
                <p className="text-gray-600 text-sm">Update your information</p>
              </button>
            </div>
          </div>

          {/* Recent Bookings */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Recent Bookings</h2>
              <button 
                onClick={() => navigate('/my-bookings')}
                className="text-blue-600 hover:text-blue-700 font-semibold text-sm"
              >
                View All →
              </button>
            </div>

            {recentBookings.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No bookings yet</h3>
                <p className="text-gray-600 mb-6">Start your journey by booking your first ticket!</p>
                <button 
                  onClick={() => navigate('/search')}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold smooth-transition"
                >
                  Book Your First Ticket
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentBookings.map((booking) => (
                  <div 
                    key={booking.id} 
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-300 smooth-transition"
                  >
                    <div className="flex items-center space-x-4 flex-1">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <p className="font-semibold text-gray-900">
                            {booking.flight?.origin} → {booking.flight?.destination}
                          </p>
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${
                            booking.status === 'confirmed' 
                              ? 'bg-green-100 text-green-700' 
                              : booking.status === 'completed'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {booking.status.toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span>{booking.flight?.flightNumber}</span>
                          <span>•</span>
                          <span>Seat {booking.seatNumber}</span>
                          <span>•</span>
                          <span>{new Date(booking.flight?.departureTime).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-gray-900">${booking.totalPrice}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
