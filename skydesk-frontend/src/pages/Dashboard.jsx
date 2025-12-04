import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plane, Ticket, DollarSign, TrendingUp, Search, Calendar, User, ArrowRight } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Sidebar from '../components/Sidebar';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalBookings: 0,
    upcomingTrips: 0,
    totalSpent: 0,
    savedAmount: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [bookingTrends, setBookingTrends] = useState([]);
  const [destinationData, setDestinationData] = useState([]);
  const [flightClassData, setFlightClassData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Professional blue color palette
  const COLORS = {
    primary: '#3B82F6',    // blue-500
    secondary: '#60A5FA',  // blue-400
    tertiary: '#2563EB',   // blue-600
    light: '#93C5FD',      // blue-300
    lighter: '#DBEAFE',    // blue-100
    accent: '#1D4ED8',     // blue-700
  };

  useEffect(() => {
    if (!user.username) {
      navigate('/login');
      return;
    }
    fetchDashboardData();
  }, []);

  const processBookingsData = (bookings) => {
    // Calculate stats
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

    // Process booking trends by month
    const monthlyData = {};
    bookings.forEach(booking => {
      const date = new Date(booking.bookingDate);
      const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { month: monthKey, bookings: 0, spending: 0 };
      }
      monthlyData[monthKey].bookings += 1;
      monthlyData[monthKey].spending += booking.totalPrice || 0;
    });
    
    const trends = Object.values(monthlyData).slice(-6);
    setBookingTrends(trends.length > 0 ? trends : [
      { month: 'No Data', bookings: 0, spending: 0 }
    ]);

    // Process destination data
    const destinations = {};
    bookings.forEach(booking => {
      const dest = booking.flight?.destination || 'Unknown';
      destinations[dest] = (destinations[dest] || 0) + 1;
    });
    
    const destArray = Object.entries(destinations)
      .map(([name, value], index) => ({
        name,
        value,
        color: [COLORS.primary, COLORS.secondary, COLORS.tertiary, COLORS.light, COLORS.lighter][index % 5]
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
    
    setDestinationData(destArray.length > 0 ? destArray : [
      { name: 'No Data', value: 1, color: COLORS.lighter }
    ]);

    // Process flight class data (if available in booking data)
    const classes = { 'Economy': 0, 'Business': 0, 'First Class': 0 };
    bookings.forEach(booking => {
      const seatClass = booking.seatClass || 'Economy';
      if (classes[seatClass] !== undefined) {
        classes[seatClass] += 1;
      }
    });
    
    const classArray = Object.entries(classes)
      .map(([className, count]) => ({ class: className, count }))
      .filter(item => item.count > 0);
    
    setFlightClassData(classArray.length > 0 ? classArray : [
      { class: 'No Data', count: 0 }
    ]);
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/bookings/user/${user.id}`);
      if (response.ok) {
        const bookings = await response.json();
        setRecentBookings(bookings.slice(0, 5));
        processBookingsData(bookings);
      } else {
        // If no bookings, show empty state
        setStats({
          totalBookings: 0,
          upcomingTrips: 0,
          totalSpent: 0,
          savedAmount: 0
        });
        setBookingTrends([{ month: 'No Data', bookings: 0, spending: 0 }]);
        setDestinationData([{ name: 'No Data', value: 1, color: COLORS.lighter }]);
        setFlightClassData([{ class: 'No Data', count: 0 }]);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Show empty state on error
      setStats({
        totalBookings: 0,
        upcomingTrips: 0,
        totalSpent: 0,
        savedAmount: 0
      });
      setBookingTrends([{ month: 'No Data', bookings: 0, spending: 0 }]);
      setDestinationData([{ name: 'No Data', value: 1, color: COLORS.lighter }]);
      setFlightClassData([{ class: 'No Data', count: 0 }]);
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
            title={`Welcome back, ${user.username}`}
            subtitle="Here's an overview of your travel analytics and bookings"
          />

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                  <Ticket className="w-6 h-6 text-white" />
                </div>
                {stats.totalBookings > 0 && (
                  <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded">
                    Active
                  </span>
                )}
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">Total Bookings</h3>
              <p className="text-3xl font-bold text-gray-900">{stats.totalBookings}</p>
              <p className="text-xs text-gray-500 mt-2">All time bookings</p>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                  <Plane className="w-6 h-6 text-white" />
                </div>
                {stats.upcomingTrips > 0 && (
                  <span className="text-xs font-semibold text-blue-500 bg-blue-50 px-2 py-1 rounded">
                    {stats.upcomingTrips} Active
                  </span>
                )}
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">Upcoming Trips</h3>
              <p className="text-3xl font-bold text-gray-900">{stats.upcomingTrips}</p>
              <p className="text-xs text-gray-500 mt-2">Confirmed flights</p>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">Total Spent</h3>
              <p className="text-3xl font-bold text-gray-900">${stats.totalSpent.toFixed(2)}</p>
              <p className="text-xs text-gray-500 mt-2">Lifetime spending</p>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                {stats.savedAmount > 0 && (
                  <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded">
                    15% Off
                  </span>
                )}
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">Saved Amount</h3>
              <p className="text-3xl font-bold text-gray-900">${stats.savedAmount.toFixed(2)}</p>
              <p className="text-xs text-gray-500 mt-2">Through deals</p>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Booking Trends Chart */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Booking Trends</h3>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={bookingTrends}>
                  <defs>
                    <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="month" stroke="#6B7280" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#6B7280" style={{ fontSize: '12px' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '8px' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="bookings" 
                    stroke={COLORS.primary} 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorBookings)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Spending Overview Chart - Enhanced with Line Chart */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Spending Overview</h3>
                <div className="text-sm text-gray-500">Last 6 months</div>
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={bookingTrends}>
                  <defs>
                    <linearGradient id="colorSpending" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.tertiary} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={COLORS.tertiary} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="month" stroke="#6B7280" style={{ fontSize: '12px' }} />
                  <YAxis stroke="#6B7280" style={{ fontSize: '12px' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '8px' }}
                    formatter={(value) => [`$${value}`, 'Spending']}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="spending" 
                    stroke={COLORS.tertiary} 
                    strokeWidth={3}
                    dot={{ fill: COLORS.tertiary, r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="spending" 
                    stroke="none"
                    fillOpacity={1} 
                    fill="url(#colorSpending)" 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Top Destinations Pie Chart */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Top Destinations</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={destinationData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => destinationData[0].name !== 'No Data' ? `${name} ${(percent * 100).toFixed(0)}%` : name}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {destinationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Flight Class Distribution - Enhanced with Donut Chart */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Flight Class Distribution</h3>
                <div className="text-sm text-gray-500">Total bookings</div>
              </div>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={flightClassData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="count"
                    label={({ class: className, percent }) => 
                      flightClassData[0].class !== 'No Data' 
                        ? `${className}: ${(percent * 100).toFixed(0)}%` 
                        : className
                    }
                  >
                    {flightClassData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={[COLORS.primary, COLORS.secondary, COLORS.light][index % 3]} 
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={() => navigate('/search')}
                className="p-6 bg-white border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all text-left group"
              >
                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-500 mb-4 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Find Tickets</h3>
                <p className="text-gray-600 text-sm mb-3">Search for your next adventure</p>
                <div className="flex items-center text-blue-500 text-sm font-medium">
                  <span>Get started</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </button>

              <button
                onClick={() => navigate('/my-bookings')}
                className="p-6 bg-white border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all text-left group"
              >
                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-500 mb-4 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                  <Calendar className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">My Bookings</h3>
                <p className="text-gray-600 text-sm mb-3">View and manage your trips</p>
                <div className="flex items-center text-blue-500 text-sm font-medium">
                  <span>View all</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </button>

              <button
                onClick={() => navigate('/profile')}
                className="p-6 bg-white border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all text-left group"
              >
                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-500 mb-4 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                  <User className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Profile Settings</h3>
                <p className="text-gray-600 text-sm mb-3">Update your information</p>
                <div className="flex items-center text-blue-500 text-sm font-medium">
                  <span>Manage</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </button>
            </div>
          </div>

          {/* Recent Bookings */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Recent Bookings</h2>
              <button 
                onClick={() => navigate('/my-bookings')}
                className="text-blue-500 hover:text-blue-500 font-semibold text-sm flex items-center gap-1"
              >
                View All
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {recentBookings.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <Ticket className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No bookings yet</h3>
                <p className="text-gray-600 mb-6">Start your journey by booking your first ticket</p>
                <button 
                  onClick={() => navigate('/search')}
                  className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-500 font-semibold transition-colors"
                >
                  Book Your First Ticket
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentBookings.map((booking) => (
                  <div 
                    key={booking.id} 
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-center space-x-4 flex-1">
                      <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-500">
                        <Plane className="w-6 h-6" />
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
                              ? 'bg-blue-100 text-blue-500'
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
                      <p className="text-xs text-gray-500">Total Price</p>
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
