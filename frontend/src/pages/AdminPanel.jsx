import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import Toast from '../components/Toast';

const AdminPanel = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  
  const [stats, setStats] = useState({
    totalBookings: 1247,
    totalRevenue: 458920,
    activeFlights: 45,
    totalUsers: 3892
  });

  const [routes, setRoutes] = useState([
    { id: 1, origin: 'New York', destination: 'London', basePrice: 450, distance: '3459 miles', active: true },
    { id: 2, origin: 'Paris', destination: 'Tokyo', basePrice: 890, distance: '6194 miles', active: true },
    { id: 3, origin: 'Dubai', destination: 'Singapore', basePrice: 620, distance: '3255 miles', active: true },
    { id: 4, origin: 'Los Angeles', destination: 'Sydney', basePrice: 1050, distance: '7488 miles', active: false }
  ]);

  const [promotions, setPromotions] = useState([
    { id: 1, code: 'WINTER25', discount: 25, expiryDate: '2025-12-31', active: true, uses: 145 },
    { id: 2, code: 'EARLY15', discount: 15, expiryDate: '2025-12-15', active: true, uses: 89 },
    { id: 3, code: 'SAVE20', discount: 20, expiryDate: '2025-11-30', active: false, uses: 234 }
  ]);

  const [flights, setFlights] = useState([
    { id: 1, flightNumber: 'TF-101', route: 'New York → London', departureTime: '2025-12-15T10:00:00', status: 'scheduled' },
    { id: 2, flightNumber: 'TF-205', route: 'Paris → Tokyo', departureTime: '2025-12-20T14:30:00', status: 'scheduled' },
    { id: 3, flightNumber: 'TF-312', route: 'Dubai → Singapore', departureTime: '2025-12-18T08:00:00', status: 'scheduled' }
  ]);

  const [tickets, setTickets] = useState([
    { id: 1, user: 'John Doe', subject: 'Booking Issue', status: 'open', priority: 'high', date: '2025-11-28' },
    { id: 2, user: 'Jane Smith', subject: 'Refund Request', status: 'in-progress', priority: 'medium', date: '2025-11-27' },
    { id: 3, user: 'Bob Johnson', subject: 'Flight Change', status: 'resolved', priority: 'low', date: '2025-11-26' }
  ]);

  const [newRoute, setNewRoute] = useState({
    origin: '',
    destination: '',
    basePrice: '',
    distance: ''
  });

  const [newPromo, setNewPromo] = useState({
    code: '',
    discount: '',
    expiryDate: ''
  });

  useEffect(() => {
    if (!user.id || user.role !== 'admin') {
      navigate('/dashboard');
      setToast({ message: 'Access denied. Admin privileges required.', type: 'error' });
    }
  }, []);

  const handleAddRoute = () => {
    if (!newRoute.origin || !newRoute.destination || !newRoute.basePrice) {
      setToast({ message: 'Please fill all required fields', type: 'error' });
      return;
    }

    const route = {
      id: routes.length + 1,
      ...newRoute,
      basePrice: parseFloat(newRoute.basePrice),
      active: true
    };

    setRoutes([...routes, route]);
    setNewRoute({ origin: '', destination: '', basePrice: '', distance: '' });
    setToast({ message: 'Route added successfully!', type: 'success' });
  };

  const handleAddPromotion = () => {
    if (!newPromo.code || !newPromo.discount || !newPromo.expiryDate) {
      setToast({ message: 'Please fill all required fields', type: 'error' });
      return;
    }

    const promo = {
      id: promotions.length + 1,
      ...newPromo,
      discount: parseFloat(newPromo.discount),
      active: true,
      uses: 0
    };

    setPromotions([...promotions, promo]);
    setNewPromo({ code: '', discount: '', expiryDate: '' });
    setToast({ message: 'Promotion created successfully!', type: 'success' });
  };

  const handleCancelFlight = (flightId) => {
    setFlights(flights.map(f => 
      f.id === flightId ? { ...f, status: 'cancelled' } : f
    ));
    setToast({ message: 'Flight cancelled. All passengers will be notified and refunded.', type: 'success' });
  };

  const handleUpdateTicket = (ticketId, newStatus) => {
    setTickets(tickets.map(t => 
      t.id === ticketId ? { ...t, status: newStatus } : t
    ));
    setToast({ message: 'Ticket status updated', type: 'success' });
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'routes', label: 'Routes & Pricing' },
    { id: 'promotions', label: 'Promotions' },
    { id: 'schedule', label: 'Flight Schedule' },
    { id: 'support', label: 'Customer Support' }
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <PageHeader
            title="Admin Panel"
            subtitle="Manage your ticket system operations"
          />

          {/* Tabs */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 mb-8">
            <div className="flex items-center space-x-2 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-2 rounded-lg font-semibold smooth-transition whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Total Bookings"
                  value={stats.totalBookings}
                  icon={
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                    </svg>
                  }
                  trend="up"
                  trendValue="+18%"
                />
                
                <StatCard
                  title="Total Revenue"
                  value={`$${(stats.totalRevenue / 1000).toFixed(1)}K`}
                  icon={
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  }
                  trend="up"
                  trendValue="+24%"
                />
                
                <StatCard
                  title="Active Flights"
                  value={stats.activeFlights}
                  icon={
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  }
                />
                
                <StatCard
                  title="Total Users"
                  value={stats.totalUsers}
                  icon={
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  }
                  trend="up"
                  trendValue="+12%"
                />
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { label: 'Add New Route', action: () => setActiveTab('routes') },
                    { label: 'Create Promotion', action: () => setActiveTab('promotions') },
                    { label: 'View Support Tickets', action: () => setActiveTab('support') }
                  ].map((action, index) => (
                    <button
                      key={index}
                      onClick={action.action}
                      className="p-6 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md smooth-transition text-left"
                    >
                      <p className="font-bold text-gray-900">{action.label}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Routes Tab */}
          {activeTab === 'routes' && (
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Add New Route</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <input
                    type="text"
                    placeholder="Origin City"
                    value={newRoute.origin}
                    onChange={(e) => setNewRoute({ ...newRoute, origin: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 smooth-transition"
                  />
                  <input
                    type="text"
                    placeholder="Destination City"
                    value={newRoute.destination}
                    onChange={(e) => setNewRoute({ ...newRoute, destination: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 smooth-transition"
                  />
                  <input
                    type="number"
                    placeholder="Base Price ($)"
                    value={newRoute.basePrice}
                    onChange={(e) => setNewRoute({ ...newRoute, basePrice: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 smooth-transition"
                  />
                  <button onClick={handleAddRoute} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold smooth-transition">
                    Add Route
                  </button>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Existing Routes</h3>
                <div className="space-y-4">
                  {routes.map((route) => (
                    <div key={route.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-300 smooth-transition">
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 text-lg">{route.origin} → {route.destination}</h4>
                        <p className="text-sm text-gray-600">{route.distance}</p>
                      </div>
                      <div className="text-right mr-6">
                        <p className="text-2xl font-bold text-gray-900">${route.basePrice}</p>
                        <p className="text-sm text-gray-500">Base Price</p>
                      </div>
                      <span className={`px-4 py-2 rounded font-semibold ${route.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {route.active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Promotions Tab */}
          {activeTab === 'promotions' && (
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Create New Promotion</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <input
                    type="text"
                    placeholder="Promo Code"
                    value={newPromo.code}
                    onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 smooth-transition"
                  />
                  <input
                    type="number"
                    placeholder="Discount %"
                    value={newPromo.discount}
                    onChange={(e) => setNewPromo({ ...newPromo, discount: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 smooth-transition"
                  />
                  <input
                    type="date"
                    value={newPromo.expiryDate}
                    onChange={(e) => setNewPromo({ ...newPromo, expiryDate: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 smooth-transition"
                  />
                  <button onClick={handleAddPromotion} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold smooth-transition">
                    Create Promotion
                  </button>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Active Promotions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {promotions.map((promo) => (
                    <div key={promo.id} className="p-6 border border-gray-200 rounded-lg hover:border-blue-300 smooth-transition">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <code className="text-xl font-bold text-blue-600">{promo.code}</code>
                          <p className="text-sm text-gray-600 mt-1">Expires: {new Date(promo.expiryDate).toLocaleDateString()}</p>
                        </div>
                        <span className={`px-3 py-1 rounded text-sm font-semibold ${promo.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                          {promo.active ? 'Active' : 'Expired'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-3xl font-bold text-gray-900">{promo.discount}%</p>
                          <p className="text-sm text-gray-500">Discount</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-900">{promo.uses}</p>
                          <p className="text-sm text-gray-500">Times Used</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Schedule Tab */}
          {activeTab === 'schedule' && (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Flight Schedule Management</h3>
              <div className="space-y-4">
                {flights.map((flight) => (
                  <div key={flight.id} className="flex items-center justify-between p-6 border border-gray-200 rounded-lg hover:border-blue-300 smooth-transition">
                    <div className="flex items-center space-x-6">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 text-lg">{flight.flightNumber}</h4>
                        <p className="text-gray-600">{flight.route}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(flight.departureTime).toLocaleString('en-US', { 
                            month: 'short', 
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className={`px-4 py-2 rounded font-semibold capitalize ${
                        flight.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                        flight.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {flight.status}
                      </span>
                      {flight.status === 'scheduled' && (
                        <button
                          onClick={() => handleCancelFlight(flight.id)}
                          className="px-4 py-2 border-2 border-red-500 text-red-500 rounded-lg font-semibold hover:bg-red-50 smooth-transition"
                        >
                          Cancel Flight
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Support Tab */}
          {activeTab === 'support' && (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Customer Support Tickets</h3>
              <div className="space-y-4">
                {tickets.map((ticket) => (
                  <div key={ticket.id} className="p-6 border border-gray-200 rounded-lg hover:border-blue-300 smooth-transition">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h4 className="font-bold text-gray-900 text-lg">{ticket.subject}</h4>
                          <span className={`px-3 py-1 rounded text-xs font-semibold ${
                            ticket.priority === 'high' ? 'bg-red-100 text-red-700' :
                            ticket.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {ticket.priority} priority
                          </span>
                        </div>
                        <p className="text-gray-600">From: {ticket.user}</p>
                        <p className="text-sm text-gray-500">{new Date(ticket.date).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <select
                          value={ticket.status}
                          onChange={(e) => handleUpdateTicket(ticket.id, e.target.value)}
                          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 smooth-transition"
                        >
                          <option value="open">Open</option>
                          <option value="in-progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                          <option value="closed">Closed</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default AdminPanel;
