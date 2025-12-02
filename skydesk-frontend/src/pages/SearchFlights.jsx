import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';

const SearchFlights = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useState({
    origin: '',
    destination: '',
    departureDate: '',
    returnDate: '',
    passengers: 1,
    class: 'economy'
  });
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [toast, setToast] = useState(null);

  // Mock flight data
  const mockFlights = [
    {
      id: 1,
      flightNumber: 'TF-101',
      airline: 'TicketFlow Airlines',
      origin: 'New York',
      destination: 'London',
      departureTime: '2025-12-15T10:00:00',
      arrivalTime: '2025-12-15T22:00:00',
      duration: '7h 00m',
      price: 450,
      availableSeats: 45,
      aircraft: 'Boeing 787',
      class: 'economy'
    },
    {
      id: 2,
      flightNumber: 'TF-102',
      airline: 'TicketFlow Express',
      origin: 'New York',
      destination: 'London',
      departureTime: '2025-12-15T14:30:00',
      arrivalTime: '2025-12-16T02:30:00',
      duration: '7h 00m',
      price: 520,
      availableSeats: 28,
      aircraft: 'Airbus A350',
      class: 'economy'
    },
    {
      id: 3,
      flightNumber: 'TF-205',
      airline: 'TicketFlow Premium',
      origin: 'Paris',
      destination: 'Tokyo',
      departureTime: '2025-12-20T14:30:00',
      arrivalTime: '2025-12-21T09:30:00',
      duration: '12h 00m',
      price: 890,
      availableSeats: 12,
      aircraft: 'Boeing 777',
      class: 'business'
    },
    {
      id: 4,
      flightNumber: 'TF-312',
      airline: 'TicketFlow Airlines',
      origin: 'Dubai',
      destination: 'Singapore',
      departureTime: '2025-12-18T08:00:00',
      arrivalTime: '2025-12-18T18:00:00',
      duration: '7h 00m',
      price: 620,
      availableSeats: 35,
      aircraft: 'Airbus A380',
      class: 'economy'
    }
  ];

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!searchParams.origin || !searchParams.destination || !searchParams.departureDate) {
      setToast({ message: 'Please fill in all required fields', type: 'error' });
      return;
    }

    setLoading(true);
    setSearched(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/flights/search?origin=${searchParams.origin}&destination=${searchParams.destination}&date=${searchParams.departureDate}`
      );
      
      if (response.ok) {
        const data = await response.json();
        setFlights(data);
      } else {
        throw new Error('Backend not available');
      }
    } catch (error) {
      console.log('Using mock flight data');
      setTimeout(() => {
        const filtered = mockFlights.filter(f => 
          f.origin.toLowerCase().includes(searchParams.origin.toLowerCase()) &&
          f.destination.toLowerCase().includes(searchParams.destination.toLowerCase())
        );
        setFlights(filtered.length > 0 ? filtered : mockFlights);
        setLoading(false);
      }, 1500);
      return;
    }
    
    setLoading(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchParams(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const popularRoutes = [
    { from: 'New York', to: 'London' },
    { from: 'Paris', to: 'Tokyo' },
    { from: 'Dubai', to: 'Singapore' },
    { from: 'Los Angeles', to: 'Sydney' }
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <PageHeader
            title="Find Your Perfect Flight"
            subtitle="Search and book tickets to destinations worldwide"
          />

          {/* Search Form */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
            <form onSubmit={handleSearch}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">From</label>
                  <input
                    type="text"
                    name="origin"
                    value={searchParams.origin}
                    onChange={handleInputChange}
                    placeholder="Enter origin city"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent smooth-transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">To</label>
                  <input
                    type="text"
                    name="destination"
                    value={searchParams.destination}
                    onChange={handleInputChange}
                    placeholder="Enter destination city"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent smooth-transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Departure Date</label>
                  <input
                    type="date"
                    name="departureDate"
                    value={searchParams.departureDate}
                    onChange={handleInputChange}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent smooth-transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Return Date (Optional)</label>
                  <input
                    type="date"
                    name="returnDate"
                    value={searchParams.returnDate}
                    onChange={handleInputChange}
                    min={searchParams.departureDate || new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent smooth-transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Passengers</label>
                  <select
                    name="passengers"
                    value={searchParams.passengers}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent smooth-transition"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                      <option key={num} value={num}>{num} {num === 1 ? 'Passenger' : 'Passengers'}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Class</label>
                  <select
                    name="class"
                    value={searchParams.class}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent smooth-transition"
                  >
                    <option value="economy">Economy</option>
                    <option value="business">Business</option>
                    <option value="first">First Class</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full md:w-auto px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 smooth-transition disabled:opacity-50"
              >
                {loading ? 'Searching...' : 'Search Flights'}
              </button>
            </form>
          </div>

          {/* Popular Routes */}
          {!searched && (
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Popular Routes</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {popularRoutes.map((route, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setSearchParams(prev => ({
                        ...prev,
                        origin: route.from,
                        destination: route.to
                      }));
                    }}
                    className="p-4 bg-white border border-gray-200 rounded-lg hover:border-blue-500 hover:shadow-md smooth-transition text-left"
                  >
                    <p className="font-semibold text-gray-900 mb-1">{route.from}</p>
                    <p className="text-sm text-gray-600">to {route.to}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="bg-white border border-gray-200 rounded-lg p-12">
              <LoadingSpinner size="lg" text="Searching for the best flights..." />
            </div>
          )}

          {/* Search Results */}
          {!loading && searched && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  {flights.length} {flights.length === 1 ? 'Flight' : 'Flights'} Found
                </h2>
                <select className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="price">Price (Low to High)</option>
                  <option value="duration">Duration</option>
                  <option value="departure">Departure Time</option>
                </select>
              </div>

              {flights.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No flights found</h3>
                  <p className="text-gray-600 mb-6">Try adjusting your search criteria</p>
                  <button onClick={() => setSearched(false)} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
                    New Search
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {flights.map((flight) => (
                    <div
                      key={flight.id}
                      className="bg-white border border-gray-200 rounded-lg p-6 hover:border-blue-300 hover:shadow-md smooth-transition"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-4 mb-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                              </svg>
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-gray-900">{flight.airline}</h3>
                              <p className="text-gray-600 text-sm">{flight.flightNumber} • {flight.aircraft}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-8">
                            <div>
                              <p className="text-2xl font-bold text-gray-900">{formatTime(flight.departureTime)}</p>
                              <p className="text-gray-600 font-semibold">{flight.origin}</p>
                              <p className="text-sm text-gray-500">{formatDate(flight.departureTime)}</p>
                            </div>

                            <div className="text-center">
                              <p className="text-sm text-gray-500 mb-2">{flight.duration}</p>
                              <div className="relative">
                                <div className="h-0.5 bg-gray-300"></div>
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 bg-blue-600 rounded-full"></div>
                              </div>
                              <p className="text-sm text-gray-500 mt-2">Direct</p>
                            </div>

                            <div className="text-right">
                              <p className="text-2xl font-bold text-gray-900">{formatTime(flight.arrivalTime)}</p>
                              <p className="text-gray-600 font-semibold">{flight.destination}</p>
                              <p className="text-sm text-gray-500">{formatDate(flight.arrivalTime)}</p>
                            </div>
                          </div>

                          <div className="mt-4 flex items-center space-x-4 text-sm text-gray-600">
                            <span>{flight.availableSeats} seats available</span>
                            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded font-semibold capitalize">
                              {flight.class}
                            </span>
                          </div>
                        </div>

                        <div className="ml-8 text-right">
                          <p className="text-sm text-gray-500 mb-1">Starting from</p>
                          <p className="text-3xl font-bold text-gray-900 mb-4">${flight.price}</p>
                          <button
                            onClick={() => navigate(`/booking/${flight.id}`)}
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold smooth-transition"
                          >
                            Select Flight
                          </button>
                          <p className="text-xs text-gray-500 mt-2">Taxes included</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default SearchFlights;
