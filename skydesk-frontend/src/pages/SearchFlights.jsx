import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Plane, Clock, ArrowRight, ChevronRight } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

const SearchFlights = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Select Origin, 2: View Flights
  const [selectedOrigin, setSelectedOrigin] = useState(null);
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [availableOrigins, setAvailableOrigins] = useState([]);
  const [availableDestinations, setAvailableDestinations] = useState([]);
  const [allFlights, setAllFlights] = useState([]); // Store all flights from backend
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // Fetch available origins on component mount
  useEffect(() => {
    fetchOrigins();
  }, []);

  const fetchOrigins = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/flights/all`);
      if (response.ok) {
        const data = await response.json();
        setAllFlights(data); // Store all flights
        const origins = [...new Set(data.map(f => f.origin))];
        setAvailableOrigins(origins.map(city => ({ 
          name: city, 
          count: data.filter(f => f.origin === city).length 
        })));
      } else {
        setToast({ message: 'Failed to load flights from backend', type: 'error' });
      }
    } catch (error) {
      console.error('Error fetching flights:', error);
      setToast({ message: 'Unable to connect to backend. Please ensure the backend server is running.', type: 'error' });
    }
    setLoading(false);
  };

  const handleOriginSelect = async (origin) => {
    setSelectedOrigin(origin);
    setStep(2);
    
    // Filter destinations from all flights based on selected origin
    const destinations = [...new Set(allFlights.filter(f => f.origin === origin).map(f => f.destination))];
    setAvailableDestinations(destinations.map(city => ({ 
      name: city, 
      count: allFlights.filter(f => f.origin === origin && f.destination === city).length 
    })));
  };

  const handleReset = () => {
    setStep(1);
    setSelectedOrigin(null);
    setSelectedDestination(null);
    fetchOrigins();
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
      day: 'numeric',
      year: 'numeric'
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

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <PageHeader
            title="Find Your Perfect Flight"
            subtitle="Select your route and choose from available flights"
          />

          {/* Breadcrumb Navigation */}
          <div className="mb-6 flex items-center gap-2 text-sm">
            <button
              onClick={handleReset}
              className={`flex items-center gap-1 ${step === 1 ? 'text-blue-600 font-semibold' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Select Origin
            </button>
            {step >= 2 && (
              <>
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="text-blue-600 font-semibold">Select Flight</span>
              </>
            )}
          </div>

          {/* Step 1: Select Origin */}
          {step === 1 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Where are you flying from?</h2>
              {loading ? (
                <Card className="p-12">
                  <LoadingSpinner size="lg" text="Loading available cities..." />
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {availableOrigins.map((origin, index) => (
                    <Card
                      key={index}
                      className="cursor-pointer hover:border-blue-500 hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1"
                      onClick={() => handleOriginSelect(origin.name)}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white shadow-md">
                              <MapPin className="w-6 h-6" />
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-gray-900">{origin.name}</h3>
                              <p className="text-sm text-gray-600">{origin.count} {origin.count === 1 ? 'route' : 'routes'} available</p>
                            </div>
                          </div>
                          <ArrowRight className="w-5 h-5 text-gray-400" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 2: Select Destination & View Flights */}
          {step === 2 && (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Select Your Destination</h2>
                <p className="text-gray-600 mt-1">Flying from <span className="font-semibold text-blue-600">{selectedOrigin}</span></p>
              </div>
              {loading ? (
                <Card className="p-12">
                  <LoadingSpinner size="lg" text="Loading available flights..." />
                </Card>
              ) : (
                <div className="space-y-6">
                  {availableDestinations.map((destination, destIndex) => {
                    // Get all flights for this destination from backend data
                    const destinationFlights = allFlights.filter(
                      f => f.origin === selectedOrigin && f.destination === destination.name
                    );
                    
                    return (
                      <div key={destIndex}>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center text-white shadow-md">
                            <MapPin className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-gray-900">{destination.name}</h3>
                            <p className="text-sm text-gray-600">{destinationFlights.length} {destinationFlights.length === 1 ? 'flight' : 'flights'} available</p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                          {destinationFlights.map((flight) => (
                            <Card
                              key={flight.id}
                              className="cursor-pointer hover:border-blue-500 hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1"
                              onClick={() => navigate(`/booking/${flight.id}`)}
                            >
                              <CardContent className="p-5">
                                <div className="flex items-center justify-between mb-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white shadow-md">
                                      <Plane className="w-5 h-5" />
                                    </div>
                                    <div>
                                      <h4 className="font-bold text-gray-900">{flight.flightNumber}</h4>
                                      <p className="text-xs text-gray-600">{flight.aircraftType || 'Aircraft'}</p>
                                    </div>
                                  </div>
                                  <Badge variant="secondary" className="text-xs">
                                    {flight.availableSeats} seats
                                  </Badge>
                                </div>
                                
                                <div className="grid grid-cols-3 gap-4 mb-3">
                                  <div>
                                    <p className="text-2xl font-bold text-gray-900">{formatTime(flight.departureTime)}</p>
                                    <p className="text-xs text-gray-500">{formatDate(flight.departureTime)}</p>
                                  </div>
                                  
                                  <div className="text-center">
                                    <p className="text-xs text-gray-500 mb-1 flex items-center justify-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      {calculateDuration(flight.departureTime, flight.arrivalTime)}
                                    </p>
                                    <div className="relative">
                                      <div className="h-0.5 bg-gray-300"></div>
                                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                                        <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                                          <Plane className="w-3 h-3 text-white rotate-90" />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="text-right">
                                    <p className="text-2xl font-bold text-gray-900">{formatTime(flight.arrivalTime)}</p>
                                    <p className="text-xs text-gray-500">{formatDate(flight.arrivalTime)}</p>
                                  </div>
                                </div>
                                
                                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                                  <p className="text-2xl font-bold text-blue-600">${flight.price}</p>
                                  <Button size="sm" className="text-xs px-4">
                                    Select Flight
                                    <ArrowRight className="w-4 h-4 ml-1" />
                                  </Button>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    );
                  })}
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

