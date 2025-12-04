import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MapPin, Plane, Clock, ArrowRight, Calendar, DollarSign, Filter, Search, TrendingUp } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import Select from '../components/ui/Select';
import toast from 'react-hot-toast';

const SearchFlights = () => {
  const navigate = useNavigate();
  const [selectedOrigin, setSelectedOrigin] = useState('');
  const [selectedDestination, setSelectedDestination] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  
  const [availableOrigins, setAvailableOrigins] = useState([]);
  const [availableDestinations, setAvailableDestinations] = useState([]);
  const [allFlights, setAllFlights] = useState([]);
  const [filteredFlights, setFilteredFlights] = useState([]);
  const [popularRoutes, setPopularRoutes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [shouldAutoSearch, setShouldAutoSearch] = useState(false);
  
  // Filters
  const [priceRange, setPriceRange] = useState([0, 2000]);
  const [sortBy, setSortBy] = useState('price');

  const location = useLocation();

  useEffect(() => {
    fetchFlights();
  }, []);

  useEffect(() => {
    if (location.state) {
      const { origin, destination, date } = location.state;
      if (origin) setSelectedOrigin(origin);
      if (destination) setSelectedDestination(destination);
      if (date) setDepartureDate(date);
      
      // Auto-search if both origin and destination are present
      if (origin && destination) {
        // We need to wait for flights to load first, so we'll handle this in the fetchFlights or a separate effect
        // But since fetchFlights is async and runs on mount, we might need a way to trigger search after data load.
        // For now, pre-filling is good enough. User can click search.
        // Actually, let's set a flag to auto-search
        setShouldAutoSearch(true);
      }
    }
  }, [location.state]);

  useEffect(() => {
    if (selectedOrigin) {
      const destinations = [...new Set(allFlights.filter(f => f.origin === selectedOrigin).map(f => f.destination))];
      setAvailableDestinations(destinations);
    }
  }, [selectedOrigin, allFlights]);

  useEffect(() => {
    if (shouldAutoSearch && allFlights.length > 0 && selectedOrigin && selectedDestination) {
      applyFilters();
      setShowResults(true);
      setShouldAutoSearch(false);
    }
  }, [shouldAutoSearch, allFlights, selectedOrigin, selectedDestination]);

  const fetchFlights = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/flights/all`);
      if (response.ok) {
        const data = await response.json();
        setAllFlights(data);
        const origins = [...new Set(data.map(f => f.origin))];
        setAvailableOrigins(origins);
        
        // Calculate popular routes
        const routes = {};
        data.forEach(flight => {
          const routeKey = `${flight.origin}-${flight.destination}`;
          if (!routes[routeKey]) {
            routes[routeKey] = {
              origin: flight.origin,
              destination: flight.destination,
              count: 0,
              minPrice: flight.price,
              flights: []
            };
          }
          routes[routeKey].count += 1;
          routes[routeKey].minPrice = Math.min(routes[routeKey].minPrice, flight.price);
          routes[routeKey].flights.push(flight);
        });
        
        const routesArray = Object.values(routes)
          .sort((a, b) => b.count - a.count)
          .slice(0, 6);
        setPopularRoutes(routesArray);
      } else {
        toast.error('Failed to load flights');
      }
    } catch (error) {
      console.error('Error fetching flights:', error);
      toast.error('Unable to connect to backend');
    }
    setLoading(false);
  };

  const handleSearch = () => {
    if (!selectedOrigin || !selectedDestination) {
      toast.error('Please select origin and destination');
      return;
    }
    applyFilters();
    setShowResults(true);
  };

  const handleRouteClick = (origin, destination) => {
    setSelectedOrigin(origin);
    setSelectedDestination(destination);
    setShowResults(true);
    
    // Filter flights for this route
    let flights = allFlights.filter(f => f.origin === origin && f.destination === destination);
    flights = flights.filter(f => f.price >= priceRange[0] && f.price <= priceRange[1]);
    
    if (sortBy === 'price') {
      flights.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'duration') {
      flights.sort((a, b) => {
        const durationA = new Date(a.arrivalTime) - new Date(a.departureTime);
        const durationB = new Date(b.arrivalTime) - new Date(b.departureTime);
        return durationA - durationB;
      });
    } else if (sortBy === 'departure') {
      flights.sort((a, b) => new Date(a.departureTime) - new Date(b.departureTime));
    }
    
    setFilteredFlights(flights);
  };

  const applyFilters = () => {
    let flights = allFlights.filter(f => 
      f.origin === selectedOrigin && f.destination === selectedDestination
    );
    
    flights = flights.filter(f => f.price >= priceRange[0] && f.price <= priceRange[1]);
    
    if (sortBy === 'price') {
      flights.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'duration') {
      flights.sort((a, b) => {
        const durationA = new Date(a.arrivalTime) - new Date(a.departureTime);
        const durationB = new Date(b.arrivalTime) - new Date(b.departureTime);
        return durationA - durationB;
      });
    } else if (sortBy === 'departure') {
      flights.sort((a, b) => new Date(a.departureTime) - new Date(b.departureTime));
    }
    
    setFilteredFlights(flights);
  };

  const handleReset = () => {
    setSelectedOrigin('');
    setSelectedDestination('');
    setDepartureDate('');
    setPriceRange([0, 2000]);
    setSortBy('price');
    setFilteredFlights([]);
    setShowResults(false);
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric'
    });
  };

  const calculateDuration = (departureTime, arrivalTime) => {
    const departure = new Date(departureTime);
    const arrival = new Date(arrivalTime);
    const durationMs = arrival - departure;
    const hours = Math.floor(durationMs / (1000 * 60 * 60));
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner size="xl" text="Loading flights..." />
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
            title="Find Your Perfect Flight"
            subtitle="Search flights or browse popular routes"
          />

          {/* Search Card */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Search Flights</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Origin */}
              <div>
                <Select
                  label="From"
                  value={selectedOrigin}
                  onChange={(value) => setSelectedOrigin(value)}
                  options={availableOrigins.map(origin => ({ value: origin, label: origin }))}
                  placeholder="Select origin"
                  icon={MapPin}
                />
              </div>

              {/* Destination */}
              <div>
                <Select
                  label="To"
                  value={selectedDestination}
                  onChange={(value) => setSelectedDestination(value)}
                  options={availableDestinations.map(dest => ({ value: dest, label: dest }))}
                  placeholder="Select destination"
                  disabled={!selectedOrigin}
                  icon={MapPin}
                />
              </div>

              {/* Departure Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Departure (Optional)
                </label>
                <input
                  type="date"
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 mt-6">
              <button
                onClick={handleSearch}
                className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2"
              >
                <Search className="w-5 h-5" />
                Search Flights
              </button>
              <button
                onClick={handleReset}
                className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-semibold"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Popular Routes - Show when no results */}
          {!showResults && (
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-blue-500" />
                <h3 className="text-lg font-semibold text-gray-900">Popular Routes</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {popularRoutes.map((route, index) => (
                  <button
                    key={index}
                    onClick={() => handleRouteClick(route.origin, route.destination)}
                    className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg hover:border-blue-500 transition-all text-left group"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                          <Plane className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{route.origin}</p>
                          <p className="text-sm text-gray-600">to {route.destination}</p>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors" />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">From</p>
                        <p className="text-xl font-bold text-blue-500">${route.minPrice}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">{route.count} flight{route.count > 1 ? 's' : ''}</p>
                        <p className="text-xs text-gray-500">available</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Results Section */}
          {showResults && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {selectedOrigin} → {selectedDestination}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {filteredFlights.length} flight{filteredFlights.length !== 1 ? 's' : ''} found
                  </p>
                </div>
                <div className="w-64">
                  <Select
                    value={sortBy}
                    onChange={(value) => {
                      setSortBy(value);
                      applyFilters();
                    }}
                    options={[
                      { value: 'price', label: 'Lowest Price' },
                      { value: 'duration', label: 'Shortest Duration' },
                      { value: 'departure', label: 'Earliest Departure' }
                    ]}
                  />
                </div>
              </div>

              {filteredFlights.length > 0 ? (
                <div className="space-y-4">
                  {filteredFlights.map(flight => (
                    <FlightCard 
                      key={flight.id} 
                      flight={flight} 
                      navigate={navigate} 
                      formatTime={formatTime} 
                      formatDate={formatDate} 
                      calculateDuration={calculateDuration} 
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                  <Plane className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No flights found</h3>
                  <p className="text-gray-600 mb-4">Try selecting different cities or adjusting your search</p>
                  <button
                    onClick={handleReset}
                    className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-semibold"
                  >
                    Browse Popular Routes
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Flight Card Component
const FlightCard = ({ flight, navigate, formatTime, formatDate, calculateDuration }) => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-all cursor-pointer group">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-6 mb-4">
            {/* Departure */}
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{formatTime(flight.departureTime)}</p>
              <p className="text-sm text-gray-600">{flight.origin}</p>
              <p className="text-xs text-gray-500">{formatDate(flight.departureTime)}</p>
            </div>

            {/* Duration */}
            <div className="flex-1 flex flex-col items-center">
              <p className="text-xs text-gray-500 mb-1">{calculateDuration(flight.departureTime, flight.arrivalTime)}</p>
              <div className="w-full h-0.5 bg-gray-300 relative">
                <Plane className="w-4 h-4 text-blue-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white" />
              </div>
              <p className="text-xs text-gray-500 mt-1">Direct</p>
            </div>

            {/* Arrival */}
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{formatTime(flight.arrivalTime)}</p>
              <p className="text-sm text-gray-600">{flight.destination}</p>
              <p className="text-xs text-gray-500">{formatDate(flight.arrivalTime)}</p>
            </div>
          </div>

          {/* Flight Details */}
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span className="font-medium">{flight.flightNumber}</span>
            <span>•</span>
            <span>{flight.airline}</span>
            <span>•</span>
            <span>{flight.availableSeats} seats available</span>
          </div>
        </div>

        {/* Price & Book Button */}
        <div className="text-right ml-6">
          <div className="mb-3">
            <p className="text-sm text-gray-600 mb-1">Starting from</p>
            <p className="text-3xl font-bold text-blue-500">${flight.price}</p>
            <p className="text-xs text-gray-500">per person</p>
          </div>
          <button
            onClick={() => navigate(`/booking/${flight.id}`)}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-semibold flex items-center gap-2 group-hover:shadow-lg"
          >
            Select Flight
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SearchFlights;
