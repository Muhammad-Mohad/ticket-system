import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart3, 
  Map, 
  Plane, 
  Tag, 
  Shield, 
  FileText, 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  Filter,
  Users,
  DollarSign,
  TrendingUp,
  Calendar,
  Ticket,
  UserCheck,
  Clock,
  CheckCircle2
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import PageHeader from '../components/PageHeader';
import Select from '../components/ui/Select';
import Toast from '../components/Toast';

const API_URL = `${import.meta.env.VITE_API_URL}/admin`;

const AdminPanel = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalRevenue: 0,
    activeFlights: 0,
    totalUsers: 0
  });

  const [routes, setRoutes] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [flights, setFlights] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [flightPerformance, setFlightPerformance] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [supportStaff, setSupportStaff] = useState([]);

  // Form States
  const [newRoute, setNewRoute] = useState({
    origin: '', destination: '', distanceKm: '', estimatedDurationMinutes: ''
  });

  const [newPromo, setNewPromo] = useState({
    code: '', description: '', discountType: 'percentage', discountValue: '',
    minPurchaseAmount: '', maxDiscountAmount: '', validFrom: '', validUntil: '', usageLimit: ''
  });

  const [newFlight, setNewFlight] = useState({
    flightNumber: '', origin: '', destination: '', departureTime: '', arrivalTime: '',
    price: '', totalSeats: '', availableSeats: '', aircraftType: 'Boeing 737', airline: 'SkyDesk Airlines'
  });

  const [newPolicy, setNewPolicy] = useState({
    policyName: '', description: '', hoursBeforeDeparture: '', refundPercentage: '', cancellationFee: ''
  });

  // Editing States
  const [editingRoute, setEditingRoute] = useState(null);
  const [editingFlight, setEditingFlight] = useState(null);
  const [editingPromo, setEditingPromo] = useState(null);
  const [editingPolicy, setEditingPolicy] = useState(null);

  useEffect(() => {
    if (!user.id || user.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadRoutes(),
        loadPromotions(),
        loadFlights(),
        loadPolicies(),
        loadStatistics(),
        loadTickets(),
        loadSupportStaff()
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
      setToast({ message: 'Error loading data', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const loadRoutes = async () => {
    try {
      const response = await fetch(`${API_URL}/routes`);
      if (response.ok) setRoutes(await response.json());
    } catch (error) { console.error(error); }
  };

  const loadPromotions = async () => {
    try {
      const response = await fetch(`${API_URL}/discounts`);
      if (response.ok) setPromotions(await response.json());
    } catch (error) { console.error(error); }
  };

  const loadFlights = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/flights/all`);
      if (response.ok) {
        const data = await response.json();
        setFlights(data);
        setStats(prev => ({ ...prev, activeFlights: data.length }));
      }
    } catch (error) { console.error(error); }
  };

  const loadPolicies = async () => {
    try {
      const response = await fetch(`${API_URL}/policies/cancellation`);
      if (response.ok) setPolicies(await response.json());
    } catch (error) { console.error(error); }
  };

  const loadStatistics = async () => {
    try {
      const endDate = new Date().toISOString();
      const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      
      const response = await fetch(`${API_URL}/statistics/bookings?startDate=${startDate}&endDate=${endDate}`);
      if (response.ok) {
        const data = await response.json();
        setStats(prev => ({
          ...prev,
          totalBookings: data.total_bookings || 0,
          totalRevenue: data.total_revenue || 0
        }));
      }

      const perfResponse = await fetch(`${API_URL}/reports/flight-performance`);
      if (perfResponse.ok) setFlightPerformance(await perfResponse.json());
    } catch (error) { console.error(error); }
  };

  // Handlers (Simplified for brevity, assuming backend handles validation errors gracefully)
  const handleAddRoute = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/routes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Admin-Id': user.id },
        body: JSON.stringify({ ...newRoute, isActive: true })
      });
      if (response.ok) {
        setToast({ message: 'Route added successfully!', type: 'success' });
        setNewRoute({ origin: '', destination: '', distanceKm: '', estimatedDurationMinutes: '' });
        loadRoutes();
      }
    } catch (error) { setToast({ message: 'Failed to add route', type: 'error' }); }
    setLoading(false);
  };

  const handleAddFlight = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/flights`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Admin-Id': user.id },
        body: JSON.stringify({ ...newFlight, availableSeats: newFlight.totalSeats })
      });
      if (response.ok) {
        setToast({ message: 'Flight added successfully!', type: 'success' });
        setNewFlight({ ...newFlight, flightNumber: '', price: '', totalSeats: '' });
        loadFlights();
      }
    } catch (error) { setToast({ message: 'Failed to add flight', type: 'error' }); }
    setLoading(false);
  };

  const handleAddPromotion = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/discounts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Admin-Id': user.id },
        body: JSON.stringify({ ...newPromo, isActive: true })
      });
      if (response.ok) {
        setToast({ message: 'Promotion added successfully!', type: 'success' });
        setNewPromo({ ...newPromo, code: '', discountValue: '' });
        loadPromotions();
      }
    } catch (error) { setToast({ message: 'Failed to add promotion', type: 'error' }); }
    setLoading(false);
  };

  const handleAddPolicy = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/policies/cancellation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Admin-Id': user.id },
        body: JSON.stringify({ ...newPolicy, isActive: true })
      });
      if (response.ok) {
        setToast({ message: 'Policy added successfully!', type: 'success' });
        setNewPolicy({ policyName: '', description: '', hoursBeforeDeparture: '', refundPercentage: '', cancellationFee: '' });
        loadPolicies();
      }
    } catch (error) { setToast({ message: 'Failed to add policy', type: 'error' }); }
    setLoading(false);
  };

  // Delete Handlers
  const handleDelete = async (endpoint, id, loadFn) => {
    if (!confirm('Are you sure?')) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/${endpoint}/${id}`, { method: 'DELETE' });
      if (response.ok) {
        setToast({ message: 'Item deleted successfully', type: 'success' });
        loadFn();
      }
    } catch (error) { setToast({ message: 'Failed to delete item', type: 'error' }); }
    setLoading(false);
  };

  const loadTickets = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/support/admin/tickets`);
      if (response.ok) {
        const data = await response.json();
        setTickets(data);
      }
    } catch (error) { console.error('Error loading tickets:', error); }
  };

  const loadSupportStaff = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/support/admin/staff`);
      if (response.ok) {
        const data = await response.json();
        console.log('Support staff loaded:', data);
        setSupportStaff(data);
      } else {
        console.error('Failed to load support staff:', await response.text());
      }
    } catch (error) { console.error('Error loading support staff:', error); }
  };

  const handleAssignTicket = async (ticketId, staffId) => {
    if (!staffId) return;
    console.log('Assigning ticket:', ticketId, 'to staff:', staffId);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/support/admin/tickets/${ticketId}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staffId })
      });
      if (response.ok) {
        setToast({ message: 'Ticket assigned successfully!', type: 'success' });
        loadTickets();
      } else {
        const error = await response.text();
        console.error('Assignment failed:', error);
        setToast({ message: 'Failed to assign ticket: ' + error, type: 'error' });
      }
    } catch (error) { 
      console.error('Error:', error);
      setToast({ message: 'Failed to assign ticket', type: 'error' }); 
    }
  };

  const StatCard = ({ title, value, icon, trend, color }) => (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${color} bg-opacity-10 text-blue-600`}>
          {icon}
        </div>
        {trend && (
          <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
            {trend}
          </span>
        )}
      </div>
      <h3 className="text-gray-500 text-sm font-medium">{title}</h3>
      <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <PageHeader 
            title="Admin Dashboard" 
            subtitle="Manage flights, routes, and system settings" 
          />

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard 
              title="Total Bookings" 
              value={stats.totalBookings} 
              icon={<FileText className="w-6 h-6 text-blue-600" />} 
              color="bg-blue-500"
              trend="+12.5%"
            />
            <StatCard 
              title="Total Revenue" 
              value={`$${stats.totalRevenue.toLocaleString()}`} 
              icon={<DollarSign className="w-6 h-6 text-blue-600" />} 
              color="bg-blue-500"
              trend="+8.2%"
            />
            <StatCard 
              title="Active Flights" 
              value={stats.activeFlights} 
              icon={<Plane className="w-6 h-6 text-blue-600" />} 
              color="bg-blue-500"
            />
            <StatCard 
              title="Total Routes" 
              value={routes.length} 
              icon={<Map className="w-6 h-6 text-blue-600" />} 
              color="bg-blue-500"
            />
          </div>

          {/* Navigation Tabs */}
          <div className="bg-white border border-gray-200 rounded-lg p-2 mb-8 flex gap-2 overflow-x-auto">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'routes', label: 'Routes', icon: Map },
              { id: 'flights', label: 'Flights', icon: Plane },
              { id: 'promotions', label: 'Promotions', icon: Tag },
              { id: 'policies', label: 'Policies', icon: Shield },
              { id: 'reports', label: 'Reports', icon: FileText },
              { id: 'tickets', label: 'Support Tickets', icon: Ticket },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm min-h-[500px]">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="p-8 text-center">
                <div className="max-w-md mx-auto">
                  <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <TrendingUp className="w-10 h-10 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Welcome to Admin Panel</h3>
                  <p className="text-gray-500 mb-8">Select a tab above to manage different aspects of the SkyDesk system.</p>
                  <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => setActiveTab('flights')} className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all">
                      <Plane className="w-6 h-6 text-blue-500 mx-auto mb-2" />
                      <span className="font-semibold text-gray-900">Manage Flights</span>
                    </button>
                    <button onClick={() => setActiveTab('routes')} className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all">
                      <Map className="w-6 h-6 text-blue-500 mx-auto mb-2" />
                      <span className="font-semibold text-gray-900">Manage Routes</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Routes Tab */}
            {activeTab === 'routes' && (
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-bold text-gray-900">Route Management</h3>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-1 bg-gray-50 p-6 rounded-xl border border-gray-200 h-fit">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Plus className="w-4 h-4" /> Add New Route
                    </h4>
                    <div className="space-y-4">
                      <input
                        type="text"
                        placeholder="Origin (e.g. JFK)"
                        value={newRoute.origin}
                        onChange={(e) => setNewRoute({...newRoute, origin: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Destination (e.g. LHR)"
                        value={newRoute.destination}
                        onChange={(e) => setNewRoute({...newRoute, destination: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <input
                        type="number"
                        placeholder="Distance (km)"
                        value={newRoute.distanceKm}
                        onChange={(e) => setNewRoute({...newRoute, distanceKm: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <input
                        type="number"
                        placeholder="Duration (minutes)"
                        value={newRoute.estimatedDurationMinutes}
                        onChange={(e) => setNewRoute({...newRoute, estimatedDurationMinutes: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <button
                        onClick={handleAddRoute}
                        disabled={loading}
                        className="w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium transition-colors"
                      >
                        {loading ? 'Adding...' : 'Add Route'}
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-2">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Origin</th>
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Destination</th>
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Distance</th>
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Duration</th>
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {routes.map((route) => (
                            <tr key={route.id} className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-3 px-4 font-medium">{route.origin}</td>
                              <td className="py-3 px-4 font-medium">{route.destination}</td>
                              <td className="py-3 px-4 text-gray-500">{route.distanceKm} km</td>
                              <td className="py-3 px-4 text-gray-500">{route.estimatedDurationMinutes} min</td>
                              <td className="py-3 px-4">
                                <button 
                                  onClick={() => handleDelete('routes', route.id, loadRoutes)}
                                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Flights Tab */}
            {activeTab === 'flights' && (
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-1 bg-gray-50 p-6 rounded-xl border border-gray-200 h-fit">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Plus className="w-4 h-4" /> Add New Flight
                    </h4>
                    <div className="space-y-4">
                      <input
                        type="text"
                        placeholder="Flight Number"
                        value={newFlight.flightNumber}
                        onChange={(e) => setNewFlight({...newFlight, flightNumber: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Origin"
                          value={newFlight.origin}
                          onChange={(e) => setNewFlight({...newFlight, origin: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                        <input
                          type="text"
                          placeholder="Dest"
                          value={newFlight.destination}
                          onChange={(e) => setNewFlight({...newFlight, destination: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="datetime-local"
                          value={newFlight.departureTime}
                          onChange={(e) => setNewFlight({...newFlight, departureTime: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                        />
                        <input
                          type="datetime-local"
                          value={newFlight.arrivalTime}
                          onChange={(e) => setNewFlight({...newFlight, arrivalTime: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          placeholder="Price ($)"
                          value={newFlight.price}
                          onChange={(e) => setNewFlight({...newFlight, price: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                        <input
                          type="number"
                          placeholder="Seats"
                          value={newFlight.totalSeats}
                          onChange={(e) => setNewFlight({...newFlight, totalSeats: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                      <Select
                        label="Aircraft"
                        value={newFlight.aircraftType}
                        onChange={(val) => setNewFlight({...newFlight, aircraftType: val})}
                        options={[
                          { value: 'Boeing 737', label: 'Boeing 737' },
                          { value: 'Airbus A320', label: 'Airbus A320' },
                          { value: 'Boeing 777', label: 'Boeing 777' },
                          { value: 'Dreamliner', label: 'Dreamliner' }
                        ]}
                      />
                      <button
                        onClick={handleAddFlight}
                        disabled={loading}
                        className="w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium transition-colors"
                      >
                        {loading ? 'Adding...' : 'Add Flight'}
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-2">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Flight</th>
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Route</th>
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Date</th>
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Price</th>
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Seats</th>
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {flights.map((flight) => (
                            <tr key={flight.id} className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-3 px-4 font-medium">{flight.flightNumber}</td>
                              <td className="py-3 px-4 text-sm">{flight.origin} → {flight.destination}</td>
                              <td className="py-3 px-4 text-sm text-gray-500">
                                {new Date(flight.departureTime).toLocaleDateString()}
                              </td>
                              <td className="py-3 px-4 font-medium text-blue-600">${flight.price}</td>
                              <td className="py-3 px-4 text-sm">
                                {flight.availableSeats}/{flight.totalSeats}
                              </td>
                              <td className="py-3 px-4">
                                <button 
                                  onClick={() => handleDelete('flights', flight.id, loadFlights)}
                                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Promotions Tab */}
            {activeTab === 'promotions' && (
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-1 bg-gray-50 p-6 rounded-xl border border-gray-200 h-fit">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Plus className="w-4 h-4" /> Add Promotion
                    </h4>
                    <div className="space-y-4">
                      <input
                        type="text"
                        placeholder="Code (e.g. SUMMER2025)"
                        value={newPromo.code}
                        onChange={(e) => setNewPromo({...newPromo, code: e.target.value.toUpperCase()})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono"
                      />
                      <input
                        type="text"
                        placeholder="Description"
                        value={newPromo.description}
                        onChange={(e) => setNewPromo({...newPromo, description: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <Select
                        label="Type"
                        value={newPromo.discountType}
                        onChange={(val) => setNewPromo({...newPromo, discountType: val})}
                        options={[
                          { value: 'percentage', label: 'Percentage (%)' },
                          { value: 'fixed_amount', label: 'Fixed Amount ($)' }
                        ]}
                      />
                      <input
                        type="number"
                        placeholder="Value"
                        value={newPromo.discountValue}
                        onChange={(e) => setNewPromo({...newPromo, discountValue: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="datetime-local"
                          value={newPromo.validFrom}
                          onChange={(e) => setNewPromo({...newPromo, validFrom: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                        />
                        <input
                          type="datetime-local"
                          value={newPromo.validUntil}
                          onChange={(e) => setNewPromo({...newPromo, validUntil: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                        />
                      </div>
                      <button
                        onClick={handleAddPromotion}
                        disabled={loading}
                        className="w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium transition-colors"
                      >
                        {loading ? 'Adding...' : 'Add Promotion'}
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-2">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Code</th>
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Discount</th>
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Valid Until</th>
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Status</th>
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {promotions.map((promo) => (
                            <tr key={promo.id} className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-3 px-4 font-mono font-bold text-blue-600">{promo.code}</td>
                              <td className="py-3 px-4">
                                {promo.discount_type === 'percentage' ? `${promo.discount_value}%` : `$${promo.discount_value}`}
                              </td>
                              <td className="py-3 px-4 text-sm text-gray-500">
                                {new Date(promo.valid_until).toLocaleDateString()}
                              </td>
                              <td className="py-3 px-4">
                                <span className={`px-2 py-1 rounded-full text-xs ${promo.is_active ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
                                  {promo.is_active ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <button 
                                  onClick={() => handleDelete('discounts', promo.id, loadPromotions)}
                                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Policies Tab */}
            {activeTab === 'policies' && (
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-1 bg-gray-50 p-6 rounded-xl border border-gray-200 h-fit">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Plus className="w-4 h-4" /> Add Policy
                    </h4>
                    <div className="space-y-4">
                      <input
                        type="text"
                        placeholder="Policy Name"
                        value={newPolicy.policyName}
                        onChange={(e) => setNewPolicy({...newPolicy, policyName: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Description"
                        value={newPolicy.description}
                        onChange={(e) => setNewPolicy({...newPolicy, description: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <input
                        type="number"
                        placeholder="Hours Before"
                        value={newPolicy.hoursBeforeDeparture}
                        onChange={(e) => setNewPolicy({...newPolicy, hoursBeforeDeparture: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <input
                        type="number"
                        placeholder="Refund %"
                        value={newPolicy.refundPercentage}
                        onChange={(e) => setNewPolicy({...newPolicy, refundPercentage: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <button
                        onClick={handleAddPolicy}
                        disabled={loading}
                        className="w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium transition-colors"
                      >
                        {loading ? 'Adding...' : 'Add Policy'}
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-2">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Name</th>
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Hours Before</th>
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Refund</th>
                            <th className="py-3 px-4 text-sm font-semibold text-gray-600">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {policies.map((policy) => (
                            <tr key={policy.id} className="border-b border-gray-100 hover:bg-gray-50">
                              <td className="py-3 px-4 font-medium">{policy.policyName}</td>
                              <td className="py-3 px-4 text-gray-500">{policy.hoursBeforeDeparture}h</td>
                              <td className="py-3 px-4 text-blue-600 font-medium">{policy.refundPercentage}%</td>
                              <td className="py-3 px-4">
                                <button 
                                  onClick={() => handleDelete('policies/cancellation', policy.id, loadPolicies)}
                                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Support Tickets Tab */}
            {activeTab === 'tickets' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-gray-900">Support Tickets</h2>
                  <button onClick={loadTickets} className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">Refresh</button>
                </div>
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assigned To</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {tickets.map((ticket) => (
                        <tr key={ticket.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm font-medium">{ticket.subject}</td>
                          <td className="px-6 py-4 text-sm">{ticket.name}</td>
                          <td className="px-6 py-4"><span className={`px-2 py-1 text-xs rounded-full ${ticket.priority === 'high' ? 'bg-red-100 text-red-700' : ticket.priority === 'medium' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>{ticket.priority}</span></td>
                          <td className="px-6 py-4"><span className={`px-2 py-1 text-xs rounded-full ${ticket.status === 'open' ? 'bg-yellow-100 text-yellow-700' : ticket.status === 'in_progress' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>{ticket.status.replace('_', ' ')}</span></td>
                          <td className="px-6 py-4 text-sm">{ticket.assignedToName || 'Unassigned'}</td>
                          <td className="px-6 py-4">{!ticket.assignedTo && (<select onChange={(e) => handleAssignTicket(ticket.id, e.target.value)} className="text-sm border rounded px-2 py-1" defaultValue=""><option value="" disabled>Assign...</option>{supportStaff.map((staff) => (<option key={staff.id} value={staff.id}>{staff.username}</option>))}</select>)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default AdminPanel;
