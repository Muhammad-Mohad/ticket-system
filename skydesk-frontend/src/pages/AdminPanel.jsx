import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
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

  const [newRoute, setNewRoute] = useState({
    origin: '',
    destination: '',
    distanceKm: '',
    estimatedDurationMinutes: ''
  });

  const [newPromo, setNewPromo] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: '',
    minPurchaseAmount: '',
    maxDiscountAmount: '',
    validFrom: '',
    validUntil: '',
    usageLimit: ''
  });

  const [newFlight, setNewFlight] = useState({
    flightNumber: '',
    origin: '',
    destination: '',
    departureTime: '',
    arrivalTime: '',
    price: '',
    totalSeats: '',
    availableSeats: '',
    aircraftType: '',
    airline: ''
  });

  const [newPolicy, setNewPolicy] = useState({
    policyName: '',
    description: '',
    hoursBeforeDeparture: '',
    refundPercentage: '',
    cancellationFee: ''
  });

  // Editing states
  const [editingRoute, setEditingRoute] = useState(null);
  const [editingFlight, setEditingFlight] = useState(null);
  const [editingPromo, setEditingPromo] = useState(null);
  const [editingPolicy, setEditingPolicy] = useState(null);

  useEffect(() => {
    if (!user.id || user.role !== 'admin') {
      navigate('/dashboard');
      setToast({ message: 'Access denied. Admin privileges required.', type: 'error' });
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
        loadStatistics()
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
      if (response.ok) {
        const data = await response.json();
        setRoutes(data);
      }
    } catch (error) {
      console.error('Error loading routes:', error);
    }
  };

  const loadPromotions = async () => {
    try {
      const response = await fetch(`${API_URL}/discounts`);
      if (response.ok) {
        const data = await response.json();
        setPromotions(data);
      }
    } catch (error) {
      console.error('Error loading promotions:', error);
    }
  };

  const loadFlights = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/flights/all`);
      if (response.ok) {
        const data = await response.json();
        setFlights(data);
        setStats(prev => ({ ...prev, activeFlights: data.length }));
      }
    } catch (error) {
      console.error('Error loading flights:', error);
    }
  };

  const loadPolicies = async () => {
    try {
      const response = await fetch(`${API_URL}/policies/cancellation`);
      if (response.ok) {
        const data = await response.json();
        setPolicies(data);
      }
    } catch (error) {
      console.error('Error loading policies:', error);
    }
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
      if (perfResponse.ok) {
        const perfData = await perfResponse.json();
        setFlightPerformance(perfData);
      }
    } catch (error) {
      console.error('Error loading statistics:', error);
    }
  };

  const handleAddRoute = async () => {
    if (!newRoute.origin || !newRoute.destination) {
      setToast({ message: 'Please fill all required fields', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/routes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Admin-Id': user.id
        },
        body: JSON.stringify({
          ...newRoute,
          distanceKm: parseInt(newRoute.distanceKm) || 0,
          estimatedDurationMinutes: parseInt(newRoute.estimatedDurationMinutes) || 0,
          isActive: true
        })
      });

      if (response.ok) {
        setToast({ message: 'Route added successfully!', type: 'success' });
        setNewRoute({ origin: '', destination: '', distanceKm: '', estimatedDurationMinutes: '' });
        await loadRoutes();
      } else {
        const error = await response.text();
        setToast({ message: `Error: ${error}`, type: 'error' });
      }
    } catch (error) {
      console.error('Error adding route:', error);
      setToast({ message: 'Error adding route', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddPromotion = async () => {
    if (!newPromo.code || !newPromo.discountValue) {
      setToast({ message: 'Please fill all required fields', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/discounts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Admin-Id': user.id
        },
        body: JSON.stringify({
          ...newPromo,
          discountValue: parseFloat(newPromo.discountValue),
          minPurchaseAmount: parseFloat(newPromo.minPurchaseAmount) || 0,
          maxDiscountAmount: parseFloat(newPromo.maxDiscountAmount) || null,
          usageLimit: parseInt(newPromo.usageLimit) || null,
          isActive: true
        })
      });

      if (response.ok) {
        setToast({ message: 'Promotion added successfully!', type: 'success' });
        setNewPromo({ code: '', description: '', discountType: 'percentage', discountValue: '', minPurchaseAmount: '', maxDiscountAmount: '', validFrom: '', validUntil: '', usageLimit: '' });
        await loadPromotions();
      } else {
        const error = await response.text();
        setToast({ message: `Error: ${error}`, type: 'error' });
      }
    } catch (error) {
      console.error('Error adding promotion:', error);
      setToast({ message: 'Error adding promotion', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddFlight = async () => {
    if (!newFlight.flightNumber || !newFlight.origin || !newFlight.destination) {
      setToast({ message: 'Please fill all required fields', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/flights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Admin-Id': user.id
        },
        body: JSON.stringify({
          ...newFlight,
          price: parseFloat(newFlight.price),
          totalSeats: parseInt(newFlight.totalSeats),
          availableSeats: parseInt(newFlight.availableSeats)
        })
      });

      if (response.ok) {
        setToast({ message: 'Flight added successfully!', type: 'success' });
        setNewFlight({ flightNumber: '', origin: '', destination: '', departureTime: '', arrivalTime: '', price: '', totalSeats: '', availableSeats: '', aircraftType: '', airline: '' });
        await loadFlights();
      } else {
        const error = await response.text();
        setToast({ message: `Error: ${error}`, type: 'error' });
      }
    } catch (error) {
      console.error('Error adding flight:', error);
      setToast({ message: 'Error adding flight', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddPolicy = async () => {
    if (!newPolicy.policyName || !newPolicy.hoursBeforeDeparture || !newPolicy.refundPercentage) {
      setToast({ message: 'Please fill all required fields', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/policies/cancellation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Admin-Id': user.id
        },
        body: JSON.stringify({
          ...newPolicy,
          hoursBeforeDeparture: parseInt(newPolicy.hoursBeforeDeparture),
          refundPercentage: parseFloat(newPolicy.refundPercentage),
          cancellationFee: parseFloat(newPolicy.cancellationFee) || 0,
          isActive: true
        })
      });

      if (response.ok) {
        setToast({ message: 'Policy added successfully!', type: 'success' });
        setNewPolicy({ policyName: '', description: '', hoursBeforeDeparture: '', refundPercentage: '', cancellationFee: '' });
        await loadPolicies();
      } else {
        const error = await response.text();
        setToast({ message: `Error: ${error}`, type: 'error' });
      }
    } catch (error) {
      console.error('Error adding policy:', error);
      setToast({ message: 'Error adding policy', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRoute = async (id) => {
    if (!confirm('Are you sure you want to delete this route?')) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/routes/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setToast({ message: 'Route deleted successfully!', type: 'success' });
        await loadRoutes();
      } else {
        setToast({ message: 'Error deleting route', type: 'error' });
      }
    } catch (error) {
      console.error('Error deleting route:', error);
      setToast({ message: 'Error deleting route', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePromotion = async (id) => {
    if (!confirm('Are you sure you want to delete this promotion?')) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/discounts/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setToast({ message: 'Promotion deleted successfully!', type: 'success' });
        await loadPromotions();
      } else {
        setToast({ message: 'Error deleting promotion', type: 'error' });
      }
    } catch (error) {
      console.error('Error deleting promotion:', error);
      setToast({ message: 'Error deleting promotion', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteFlight = async (id) => {
    if (!confirm('Are you sure you want to delete this flight?')) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/flights/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setToast({ message: 'Flight deleted successfully!', type: 'success' });
        await loadFlights();
      } else {
        setToast({ message: 'Error deleting flight', type: 'error' });
      }
    } catch (error) {
      console.error('Error deleting flight:', error);
      setToast({ message: 'Error deleting flight', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePolicy = async (id) => {
    if (!confirm('Are you sure you want to delete this policy?')) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/policies/cancellation/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setToast({ message: 'Policy deleted successfully!', type: 'success' });
        await loadPolicies();
      } else {
        setToast({ message: 'Error deleting policy', type: 'error' });
      }
    } catch (error) {
      console.error('Error deleting policy:', error);
      setToast({ message: 'Error deleting policy', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // UPDATE HANDLERS
  const handleUpdateRoute = async () => {
    if (!editingRoute || !editingRoute.origin || !editingRoute.destination) {
      setToast({ message: 'Please fill all required fields', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/routes/${editingRoute.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Admin-Id': user.id
        },
        body: JSON.stringify({
          ...editingRoute,
          distanceKm: parseInt(editingRoute.distanceKm) || 0,
          estimatedDurationMinutes: parseInt(editingRoute.estimatedDurationMinutes) || 0
        })
      });

      if (response.ok) {
        setToast({ message: 'Route updated successfully!', type: 'success' });
        setEditingRoute(null);
        await loadRoutes();
      } else {
        const error = await response.text();
        setToast({ message: `Error: ${error}`, type: 'error' });
      }
    } catch (error) {
      console.error('Error updating route:', error);
      setToast({ message: 'Error updating route', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateFlight = async () => {
    if (!editingFlight || !editingFlight.flightNumber || !editingFlight.origin || !editingFlight.destination) {
      setToast({ message: 'Please fill all required fields', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/flights/${editingFlight.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Admin-Id': user.id
        },
        body: JSON.stringify({
          ...editingFlight,
          price: parseFloat(editingFlight.price),
          totalSeats: parseInt(editingFlight.totalSeats),
          availableSeats: parseInt(editingFlight.availableSeats)
        })
      });

      if (response.ok) {
        setToast({ message: 'Flight updated successfully!', type: 'success' });
        setEditingFlight(null);
        await loadFlights();
      } else {
        const error = await response.text();
        setToast({ message: `Error: ${error}`, type: 'error' });
      }
    } catch (error) {
      console.error('Error updating flight:', error);
      setToast({ message: 'Error updating flight', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePromotion = async () => {
    if (!editingPromo || !editingPromo.code || !editingPromo.discountValue) {
      setToast({ message: 'Please fill all required fields', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/discounts/${editingPromo.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Admin-Id': user.id
        },
        body: JSON.stringify({
          ...editingPromo,
          discountValue: parseFloat(editingPromo.discount_value || editingPromo.discountValue),
          minPurchaseAmount: parseFloat(editingPromo.min_purchase_amount || editingPromo.minPurchaseAmount) || 0,
          maxDiscountAmount: parseFloat(editingPromo.max_discount_amount || editingPromo.maxDiscountAmount) || null,
          usageLimit: parseInt(editingPromo.usage_limit || editingPromo.usageLimit) || null,
          isActive: editingPromo.is_active !== undefined ? editingPromo.is_active : editingPromo.isActive
        })
      });

      if (response.ok) {
        setToast({ message: 'Promotion updated successfully!', type: 'success' });
        setEditingPromo(null);
        await loadPromotions();
      } else {
        const error = await response.text();
        setToast({ message: `Error: ${error}`, type: 'error' });
      }
    } catch (error) {
      console.error('Error updating promotion:', error);
      setToast({ message: 'Error updating promotion', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePolicy = async () => {
    if (!editingPolicy || !editingPolicy.policyName || !editingPolicy.hoursBeforeDeparture || !editingPolicy.refundPercentage) {
      setToast({ message: 'Please fill all required fields', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/policies/cancellation/${editingPolicy.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Admin-Id': user.id
        },
        body: JSON.stringify({
          ...editingPolicy,
          hoursBeforeDeparture: parseInt(editingPolicy.hoursBeforeDeparture),
          refundPercentage: parseFloat(editingPolicy.refundPercentage),
          cancellationFee: parseFloat(editingPolicy.cancellationFee) || 0
        })
      });

      if (response.ok) {
        setToast({ message: 'Policy updated successfully!', type: 'success' });
        setEditingPolicy(null);
        await loadPolicies();
      } else {
        const error = await response.text();
        setToast({ message: `Error: ${error}`, type: 'error' });
      }
    } catch (error) {
      console.error('Error updating policy:', error);
      setToast({ message: 'Error updating policy', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <PageHeader title="Admin Panel" subtitle="Manage your airline operations" />
          
          {/* Tab Navigation */}
          <div className="bg-white border border-gray-200 rounded-lg p-2 mb-8 flex gap-2 overflow-x-auto">
            {['overview', 'routes', 'flights', 'promotions', 'policies', 'reports'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 rounded-lg font-medium transition-all whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                  title="Total Bookings"
                  value={stats.totalBookings}
                  icon={
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  }
                  trend="up"
                  trendValue="+12%"
                />
                <StatCard
                  title="Total Revenue"
                  value={`$${stats.totalRevenue.toLocaleString()}`}
                  icon={
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  }
                  trend="up"
                  trendValue="+8%"
                />
                <StatCard
                  title="Active Flights"
                  value={stats.activeFlights}
                  icon={
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  }
                  trend="up"
                  trendValue="+5%"
                />
                <StatCard
                  title="Total Routes"
                  value={routes.length}
                  icon={
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                  }
                  trend="up"
                  trendValue="+3%"
                />
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <button
                    onClick={() => setActiveTab('routes')}
                    className="p-6 bg-white border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all text-left"
                  >
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-500 mb-4">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">Manage Routes</h3>
                    <p className="text-gray-600 text-sm">Add and manage flight routes</p>
                  </button>
                  <button
                    onClick={() => setActiveTab('flights')}
                    className="p-6 bg-white border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all text-left"
                  >
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-500 mb-4">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">Manage Flights</h3>
                    <p className="text-gray-600 text-sm">Schedule and update flights</p>
                  </button>
                  <button
                    onClick={() => setActiveTab('promotions')}
                    className="p-6 bg-white border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md transition-all text-left"
                  >
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-500 mb-4">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">Manage Promotions</h3>
                    <p className="text-gray-600 text-sm">Create and track discount codes</p>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Routes Tab */}
          {activeTab === 'routes' && (
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Add New Route</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Origin City"
                    value={newRoute.origin}
                    onChange={(e) => setNewRoute({ ...newRoute, origin: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="text"
                    placeholder="Destination City"
                    value={newRoute.destination}
                    onChange={(e) => setNewRoute({ ...newRoute, destination: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="number"
                    placeholder="Distance (km)"
                    value={newRoute.distanceKm}
                    onChange={(e) => setNewRoute({ ...newRoute, distanceKm: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="number"
                    placeholder="Duration (minutes)"
                    value={newRoute.estimatedDurationMinutes}
                    onChange={(e) => setNewRoute({ ...newRoute, estimatedDurationMinutes: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={handleAddRoute}
                  disabled={loading}
                  className="mt-4 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-semibold transition-all disabled:opacity-50"
                >
                  {loading ? 'Adding...' : 'Add Route'}
                </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Existing Routes</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Origin</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Destination</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Distance</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duration</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {routes.map((route) => (
                        <tr key={route.id}>
                          <td className="px-6 py-4 whitespace-nowrap">{route.origin}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{route.destination}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{route.distanceKm} km</td>
                          <td className="px-6 py-4 whitespace-nowrap">{route.estimatedDurationMinutes} min</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 rounded-full text-xs ${route.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                              {route.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap space-x-2">
                            <button
                              onClick={() => setEditingRoute(route)}
                              className="text-blue-500 hover:text-blue-600 font-medium"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteRoute(route.id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Flights Tab */}
          {activeTab === 'flights' && (
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold mb-4">Add New Flight</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Flight Number"
                    value={newFlight.flightNumber}
                    onChange={(e) => setNewFlight({ ...newFlight, flightNumber: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="text"
                    placeholder="Origin"
                    value={newFlight.origin}
                    onChange={(e) => setNewFlight({ ...newFlight, origin: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="text"
                    placeholder="Destination"
                    value={newFlight.destination}
                    onChange={(e) => setNewFlight({ ...newFlight, destination: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="datetime-local"
                    placeholder="Departure Time"
                    value={newFlight.departureTime}
                    onChange={(e) => setNewFlight({ ...newFlight, departureTime: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="datetime-local"
                    placeholder="Arrival Time"
                    value={newFlight.arrivalTime}
                    onChange={(e) => setNewFlight({ ...newFlight, arrivalTime: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    value={newFlight.price}
                    onChange={(e) => setNewFlight({ ...newFlight, price: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="number"
                    placeholder="Total Seats"
                    value={newFlight.totalSeats}
                    onChange={(e) => setNewFlight({ ...newFlight, totalSeats: e.target.value, availableSeats: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="text"
                    placeholder="Aircraft Type"
                    value={newFlight.aircraftType}
                    onChange={(e) => setNewFlight({ ...newFlight, aircraftType: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="text"
                    placeholder="Airline"
                    value={newFlight.airline}
                    onChange={(e) => setNewFlight({ ...newFlight, airline: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={handleAddFlight}
                  disabled={loading}
                  className="mt-4 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-semibold transition-all disabled:opacity-50"
                >
                  {loading ? 'Adding...' : 'Add Flight'}
                </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold mb-4">Existing Flights</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Flight #</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Route</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Departure</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Seats</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {flights.map((flight) => (
                        <tr key={flight.id}>
                          <td className="px-6 py-4 whitespace-nowrap font-medium">{flight.flightNumber}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{flight.origin} → {flight.destination}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{new Date(flight.departureTime).toLocaleString()}</td>
                          <td className="px-6 py-4 whitespace-nowrap">${flight.price}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{flight.availableSeats}/{flight.totalSeats}</td>
                          <td className="px-6 py-4 whitespace-nowrap space-x-2">
                            <button
                              onClick={() => setEditingFlight(flight)}
                              className="text-blue-500 hover:text-blue-600 font-medium"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteFlight(flight.id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Promotions Tab */}
          {activeTab === 'promotions' && (
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold mb-4">Add New Promotion</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Promo Code"
                    value={newPromo.code}
                    onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="text"
                    placeholder="Description"
                    value={newPromo.description}
                    onChange={(e) => setNewPromo({ ...newPromo, description: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <select
                    value={newPromo.discountType}
                    onChange={(e) => setNewPromo({ ...newPromo, discountType: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="percentage">Percentage</option>
                    <option value="fixed_amount">Fixed Amount</option>
                  </select>
                  <input
                    type="number"
                    placeholder={newPromo.discountType === 'percentage' ? 'Discount (%)' : 'Discount Amount ($)'}
                    value={newPromo.discountValue}
                    onChange={(e) => setNewPromo({ ...newPromo, discountValue: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="number"
                    placeholder="Min Purchase Amount"
                    value={newPromo.minPurchaseAmount}
                    onChange={(e) => setNewPromo({ ...newPromo, minPurchaseAmount: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="number"
                    placeholder="Max Discount Amount (optional)"
                    value={newPromo.maxDiscountAmount}
                    onChange={(e) => setNewPromo({ ...newPromo, maxDiscountAmount: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="datetime-local"
                    placeholder="Valid From"
                    value={newPromo.validFrom}
                    onChange={(e) => setNewPromo({ ...newPromo, validFrom: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="datetime-local"
                    placeholder="Valid Until"
                    value={newPromo.validUntil}
                    onChange={(e) => setNewPromo({ ...newPromo, validUntil: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="number"
                    placeholder="Usage Limit (optional)"
                    value={newPromo.usageLimit}
                    onChange={(e) => setNewPromo({ ...newPromo, usageLimit: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={handleAddPromotion}
                  disabled={loading}
                  className="mt-4 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-semibold transition-all disabled:opacity-50"
                >
                  {loading ? 'Adding...' : 'Add Promotion'}
                </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold mb-4">Existing Promotions</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Discount</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valid Until</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Uses</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {promotions.map((promo) => (
                        <tr key={promo.id}>
                          <td className="px-6 py-4 whitespace-nowrap font-mono font-bold">{promo.code}</td>
                          <td className="px-6 py-4">{promo.description}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {promo.discount_type === 'percentage' ? `${promo.discount_value}%` : `$${promo.discount_value}`}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">{new Date(promo.valid_until).toLocaleDateString()}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{promo.times_used || 0}/{promo.usage_limit || '∞'}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 rounded-full text-xs ${promo.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                              {promo.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap space-x-2">
                            <button
                              onClick={() => setEditingPromo(promo)}
                              className="text-blue-500 hover:text-blue-600 font-medium"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeletePromotion(promo.id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Policies Tab */}
          {activeTab === 'policies' && (
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold mb-4">Add Cancellation Policy</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Policy Name"
                    value={newPolicy.policyName}
                    onChange={(e) => setNewPolicy({ ...newPolicy, policyName: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="text"
                    placeholder="Description"
                    value={newPolicy.description}
                    onChange={(e) => setNewPolicy({ ...newPolicy, description: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="number"
                    placeholder="Hours Before Departure"
                    value={newPolicy.hoursBeforeDeparture}
                    onChange={(e) => setNewPolicy({ ...newPolicy, hoursBeforeDeparture: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="number"
                    placeholder="Refund Percentage (0-100)"
                    value={newPolicy.refundPercentage}
                    onChange={(e) => setNewPolicy({ ...newPolicy, refundPercentage: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="number"
                    placeholder="Cancellation Fee"
                    value={newPolicy.cancellationFee}
                    onChange={(e) => setNewPolicy({ ...newPolicy, cancellationFee: e.target.value })}
                    className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={handleAddPolicy}
                  disabled={loading}
                  className="mt-4 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-semibold transition-all disabled:opacity-50"
                >
                  {loading ? 'Adding...' : 'Add Policy'}
                </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold mb-4">Existing Policies</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Policy Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hours Before</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Refund %</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fee</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {policies.map((policy) => (
                        <tr key={policy.id}>
                          <td className="px-6 py-4 whitespace-nowrap font-medium">{policy.policyName}</td>
                          <td className="px-6 py-4">{policy.description}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{policy.hoursBeforeDeparture}h</td>
                          <td className="px-6 py-4 whitespace-nowrap">{policy.refundPercentage}%</td>
                          <td className="px-6 py-4 whitespace-nowrap">${policy.cancellationFee}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 rounded-full text-xs ${policy.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                              {policy.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap space-x-2">
                            <button
                              onClick={() => setEditingPolicy(policy)}
                              className="text-blue-500 hover:text-blue-600 font-medium"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeletePolicy(policy.id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Reports Tab */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-xl font-bold mb-4">Flight Performance Report</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Flight #</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Route</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Occupancy</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bookings</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {flightPerformance.map((flight) => (
                        <tr key={flight.flight_id}>
                          <td className="px-6 py-4 whitespace-nowrap font-medium">{flight.flight_number}</td>
                          <td className="px-6 py-4 whitespace-nowrap">{flight.origin} → {flight.destination}</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                                <div
                                  className="bg-blue-500 h-2 rounded-full"
                                  style={{ width: `${flight.occupancy_rate}%` }}
                                ></div>
                              </div>
                              <span>{flight.occupancy_rate}%</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">{flight.booking_count}</td>
                          <td className="px-6 py-4 whitespace-nowrap">${flight.total_revenue?.toLocaleString() || 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit Route Modal */}
      {editingRoute && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Edit Route</h3>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Origin"
                value={editingRoute.origin}
                onChange={(e) => setEditingRoute({ ...editingRoute, origin: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Destination"
                value={editingRoute.destination}
                onChange={(e) => setEditingRoute({ ...editingRoute, destination: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Distance (km)"
                value={editingRoute.distanceKm}
                onChange={(e) => setEditingRoute({ ...editingRoute, distanceKm: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Duration (minutes)"
                value={editingRoute.estimatedDurationMinutes}
                onChange={(e) => setEditingRoute({ ...editingRoute, estimatedDurationMinutes: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleUpdateRoute}
                disabled={loading}
                className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-semibold disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Update Route'}
              </button>
              <button
                onClick={() => setEditingRoute(null)}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Flight Modal */}
      {editingFlight && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Edit Flight</h3>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Flight Number"
                value={editingFlight.flightNumber}
                onChange={(e) => setEditingFlight({ ...editingFlight, flightNumber: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Origin"
                value={editingFlight.origin}
                onChange={(e) => setEditingFlight({ ...editingFlight, origin: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Destination"
                value={editingFlight.destination}
                onChange={(e) => setEditingFlight({ ...editingFlight, destination: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="datetime-local"
                value={editingFlight.departureTime}
                onChange={(e) => setEditingFlight({ ...editingFlight, departureTime: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="datetime-local"
                value={editingFlight.arrivalTime}
                onChange={(e) => setEditingFlight({ ...editingFlight, arrivalTime: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Price"
                value={editingFlight.price}
                onChange={(e) => setEditingFlight({ ...editingFlight, price: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Total Seats"
                value={editingFlight.totalSeats}
                onChange={(e) => setEditingFlight({ ...editingFlight, totalSeats: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Aircraft Type"
                value={editingFlight.aircraftType}
                onChange={(e) => setEditingFlight({ ...editingFlight, aircraftType: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Airline"
                value={editingFlight.airline}
                onChange={(e) => setEditingFlight({ ...editingFlight, airline: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleUpdateFlight}
                disabled={loading}
                className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-semibold disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Update Flight'}
              </button>
              <button
                onClick={() => setEditingFlight(null)}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Promotion Modal */}
      {editingPromo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Edit Promotion</h3>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Code"
                value={editingPromo.code}
                onChange={(e) => setEditingPromo({ ...editingPromo, code: e.target.value.toUpperCase() })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Description"
                value={editingPromo.description}
                onChange={(e) => setEditingPromo({ ...editingPromo, description: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={editingPromo.discount_type || editingPromo.discountType}
                onChange={(e) => setEditingPromo({ ...editingPromo, discount_type: e.target.value, discountType: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="percentage">Percentage</option>
                <option value="fixed_amount">Fixed Amount</option>
              </select>
              <input
                type="number"
                placeholder="Discount Value"
                value={editingPromo.discount_value || editingPromo.discountValue}
                onChange={(e) => setEditingPromo({ ...editingPromo, discount_value: e.target.value, discountValue: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Min Purchase"
                value={editingPromo.min_purchase_amount || editingPromo.minPurchaseAmount}
                onChange={(e) => setEditingPromo({ ...editingPromo, min_purchase_amount: e.target.value, minPurchaseAmount: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Max Discount"
                value={editingPromo.max_discount_amount || editingPromo.maxDiscountAmount}
                onChange={(e) => setEditingPromo({ ...editingPromo, max_discount_amount: e.target.value, maxDiscountAmount: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="datetime-local"
                value={editingPromo.valid_from || editingPromo.validFrom}
                onChange={(e) => setEditingPromo({ ...editingPromo, valid_from: e.target.value, validFrom: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="datetime-local"
                value={editingPromo.valid_until || editingPromo.validUntil}
                onChange={(e) => setEditingPromo({ ...editingPromo, valid_until: e.target.value, validUntil: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Usage Limit"
                value={editingPromo.usage_limit || editingPromo.usageLimit}
                onChange={(e) => setEditingPromo({ ...editingPromo, usage_limit: e.target.value, usageLimit: e.target.value })}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleUpdatePromotion}
                disabled={loading}
                className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-semibold disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Update Promotion'}
              </button>
              <button
                onClick={() => setEditingPromo(null)}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Policy Modal */}
      {editingPolicy && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Edit Cancellation Policy</h3>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Policy Name"
                value={editingPolicy.policyName}
                onChange={(e) => setEditingPolicy({ ...editingPolicy, policyName: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Description"
                value={editingPolicy.description}
                onChange={(e) => setEditingPolicy({ ...editingPolicy, description: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Hours Before Departure"
                value={editingPolicy.hoursBeforeDeparture}
                onChange={(e) => setEditingPolicy({ ...editingPolicy, hoursBeforeDeparture: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Refund Percentage (0-100)"
                value={editingPolicy.refundPercentage}
                onChange={(e) => setEditingPolicy({ ...editingPolicy, refundPercentage: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Cancellation Fee"
                value={editingPolicy.cancellationFee}
                onChange={(e) => setEditingPolicy({ ...editingPolicy, cancellationFee: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleUpdatePolicy}
                disabled={loading}
                className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-semibold disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Update Policy'}
              </button>
              <button
                onClick={() => setEditingPolicy(null)}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default AdminPanel;

