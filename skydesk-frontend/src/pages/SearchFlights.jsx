import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar as CalendarIcon, Users, Plane, Clock, ArrowRight, Search as SearchIcon } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { DatePicker } from '../components/ui/DatePicker';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Label } from '../components/ui/Label';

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
    { from: 'New York', to: 'London', icon: '🇬🇧' },
    { from: 'Paris', to: 'Tokyo', icon: '🇯🇵' },
    { from: 'Dubai', to: 'Singapore', icon: '🇸🇬' },
    { from: 'Los Angeles', to: 'Sydney', icon: '🇦🇺' }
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

          {/* Enhanced Search Form */}
          <Card className="mb-8 hover:shadow-lg transition-shadow duration-300">
            <CardContent className="p-6">
              <form onSubmit={handleSearch}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                  <div>
                    <Label required className="mb-2 block">From</Label>
                    <Input
                      name="origin"
                      value={searchParams.origin}
                      onChange={handleInputChange}
                      placeholder="Enter origin city"
                      icon={MapPin}
                      required
                    />
                  </div>

                  <div>
                    <Label required className="mb-2 block">To</Label>
                    <Input
                      name="destination"
                      value={searchParams.destination}
                      onChange={handleInputChange}
                      placeholder="Enter destination city"
                      icon={MapPin}
                      required
                    />
                  </div>

                  <div>
                    <Label required className="mb-2 block">Departure Date</Label>
                    <DatePicker
                      name="departureDate"
                      value={searchParams.departureDate}
                      onChange={handleInputChange}
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>

                  <div>
                    <Label className="mb-2 block">Return Date (Optional)</Label>
                    <DatePicker
                      name="returnDate"
                      value={searchParams.returnDate}
                      onChange={handleInputChange}
                      min={searchParams.departureDate || new Date().toISOString().split('T')[0]}
                    />
                  </div>

                  <div>
                    <Label className="mb-2 block">Passengers</Label>
                    <Select
                      name="passengers"
                      value={searchParams.passengers}
                      onChange={handleInputChange}
                      icon={Users}
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                        <option key={num} value={num}>{num} {num === 1 ? 'Passenger' : 'Passengers'}</option>
                      ))}
                    </Select>
                  </div>

                  <div>
                    <Label className="mb-2 block">Class</Label>
                    <Select
                      name="class"
                      value={searchParams.class}
                      onChange={handleInputChange}
                      icon={Plane}
                    >
                      <option value="economy">Economy</option>
                      <option value="business">Business</option>
                      <option value="first">First Class</option>
                    </Select>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  size="lg"
                  className="w-full md:w-auto"
                >
                  <SearchIcon className="w-5 h-5" />
                  {loading ? 'Searching...' : 'Search Flights'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Popular Routes */}
          {!searched && (
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Plane className="w-5 h-5 text-blue-600" />
                Popular Routes
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {popularRoutes.map((route, index) => (
                  <Card
                    key={index}
                    className="cursor-pointer hover:border-blue-500 hover:shadow-md transition-all duration-200"
                    onClick={() => {
                      setSearchParams(prev => ({
                        ...prev,
                        origin: route.from,
                        destination: route.to
                      }));
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold text-gray-900">{route.from}</p>
                        <ArrowRight className="w-4 h-4 text-gray-400" />
                      </div>
                      <p className="text-sm text-gray-600">to {route.to}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <Card className="p-12">
              <LoadingSpinner size="lg" text="Searching for the best flights..." />
            </Card>
          )}

          {/* Search Results */}
          {!loading && searched && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  {flights.length} {flights.length === 1 ? 'Flight' : 'Flights'} Found
                </h2>
                <Select className="w-48">
                  <option value="price">Price (Low to High)</option>
                  <option value="duration">Duration</option>
                  <option value="departure">Departure Time</option>
                </Select>
              </div>

              {flights.length === 0 ? (
                <Card className="p-12 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                    <Plane className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No flights found</h3>
                  <p className="text-gray-600 mb-6">Try adjusting your search criteria</p>
                  <Button onClick={() => setSearched(false)}>
                    New Search
                  </Button>
                </Card>
              ) : (
                <div className="space-y-4">
                  {flights.map((flight) => (
                    <Card
                      key={flight.id}
                      className="hover:border-blue-300 hover:shadow-lg transition-all duration-200"
                    >
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-4 mb-4">
                              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white shadow-md">
                                <Plane className="w-6 h-6" />
                              </div>
                              <div>
                                <h3 className="text-lg font-bold text-gray-900">{flight.airline}</h3>
                                <p className="text-gray-600 text-sm flex items-center gap-2">
                                  {flight.flightNumber} • {flight.aircraft}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-8">
                              <div>
                                <p className="text-2xl font-bold text-gray-900">{formatTime(flight.departureTime)}</p>
                                <p className="text-gray-600 font-semibold">{flight.origin}</p>
                                <p className="text-sm text-gray-500">{formatDate(flight.departureTime)}</p>
                              </div>

                              <div className="text-center">
                                <p className="text-sm text-gray-500 mb-2 flex items-center justify-center gap-1">
                                  <Clock className="w-4 h-4" />
                                  {flight.duration}
                                </p>
                                <div className="relative">
                                  <div className="h-0.5 bg-gray-300"></div>
                                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                                    <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center shadow-md">
                                      <Plane className="w-3 h-3 text-white rotate-90" />
                                    </div>
                                  </div>
                                </div>
                                <p className="text-sm text-gray-500 mt-2">Direct</p>
                              </div>

                              <div className="text-right">
                                <p className="text-2xl font-bold text-gray-900">{formatTime(flight.arrivalTime)}</p>
                                <p className="text-gray-600 font-semibold">{flight.destination}</p>
                                <p className="text-sm text-gray-500">{formatDate(flight.arrivalTime)}</p>
                              </div>
                            </div>

                            <div className="mt-4 flex items-center gap-3">
                              <Badge variant="secondary">
                                {flight.availableSeats} seats available
                              </Badge>
                              <Badge variant="default" className="capitalize">
                                {flight.class}
                              </Badge>
                            </div>
                          </div>

                          <div className="ml-8 text-right flex flex-col items-end">
                            <p className="text-sm text-gray-500 mb-1">Starting from</p>
                            <p className="text-3xl font-bold text-gray-900 mb-4">${flight.price}</p>
                            <Button
                              onClick={() => navigate(`/booking/${flight.id}`)}
                              size="lg"
                            >
                              Select Flight
                              <ArrowRight className="w-5 h-5" />
                            </Button>
                            <p className="text-xs text-gray-500 mt-2">Taxes included</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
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

