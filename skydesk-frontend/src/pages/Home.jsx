import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plane, Shield, Clock, CreditCard, Users, MapPin, ArrowRight, TrendingUp, Search, Calendar, Globe } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import Select from '../components/ui/Select';
import LoadingSpinner from '../components/LoadingSpinner';

const Home = () => {
  const navigate = useNavigate();
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    activeFlights: 0,
    destinations: 0,
    totalRoutes: 0
  });
  const [trendingDestinations, setTrendingDestinations] = useState([]);

  // Search State
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');
  const [origins, setOrigins] = useState([]);
  const [destinations, setDestinations] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/flights/all`);
      if (response.ok) {
        const data = await response.json();
        setFlights(data);
        
        // Process Real Data
        const uniqueOrigins = [...new Set(data.map(f => f.origin))];
        const uniqueDestinations = [...new Set(data.map(f => f.destination))];
        const uniqueRoutes = new Set(data.map(f => `${f.origin}-${f.destination}`));
        
        setOrigins(uniqueOrigins);
        setDestinations(uniqueDestinations);
        
        setStats({
          activeFlights: data.length,
          destinations: uniqueDestinations.length,
          totalRoutes: uniqueRoutes.size
        });

        // Calculate Trending Destinations (by frequency)
        const destCounts = {};
        data.forEach(f => {
          destCounts[f.destination] = (destCounts[f.destination] || 0) + 1;
        });
        
        const sortedDest = Object.entries(destCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([city, count]) => ({
            city,
            count,
            image: getCityImage(city),
            price: Math.min(...data.filter(f => f.destination === city).map(f => f.price))
          }));
        
        setTrendingDestinations(sortedDest);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCityImage = (city) => {
    // Conceptual mapping for demo purposes (using high-quality Unsplash images)
    const images = {
      'New York': 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&q=80',
      'London': 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&q=80',
      'Paris': 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80',
      'Dubai': 'https://images.unsplash.com/photo-1512453979798-5ea936a7d40c?w=800&q=80',
      'Tokyo': 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80',
      'Singapore': 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&q=80'
    };
    return images[city] || 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80';
  };

  const handleAction = (callback) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (!user.id) {
      navigate('/login');
    } else {
      callback();
    }
  };

  const handleSearch = () => {
    handleAction(() => {
      navigate('/search', { state: { origin, destination, date } });
    });
  };

  if (loading) {
    return <LoadingSpinner size="xl" text="Preparing your journey..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
                <Plane className="w-6 h-6 text-white transform -rotate-45" />
              </div>
              <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-blue-400">
                SkyDesk
              </span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-gray-600 hover:text-blue-500 font-medium transition-colors">Features</a>
              <a href="#destinations" className="text-gray-600 hover:text-blue-500 font-medium transition-colors">Destinations</a>
              <Button 
                variant="outline" 
                onClick={() => navigate('/login')}
                className="border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300"
              >
                Sign In
              </Button>
              <Button 
                onClick={() => navigate('/signup')}
                className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-200"
              >
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section with Parallax Effect */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-blue-600 via-blue-500 to-blue-400">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <div 
            className="w-full h-full bg-cover bg-center bg-no-repeat opacity-20"
            style={{
              backgroundImage: "url('https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1920&q=80')"
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-blue-900/60 via-blue-800/40 to-transparent"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 tracking-tight drop-shadow-lg">
              Elevate Your <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-white">Travel Experience</span>
            </h1>
            <p className="text-xl text-blue-50 max-w-2xl mx-auto font-light leading-relaxed drop-shadow-md">
              Discover a world of possibilities with SkyDesk. Seamless booking, real-time updates, and premium service for the modern traveler.
            </p>
          </div>

          {/* Glassmorphism Search Card */}
          <div className="max-w-4xl mx-auto bg-white/90 backdrop-blur-xl rounded-2xl p-6 shadow-2xl border border-white/50 transform hover:scale-[1.01] transition-all duration-300">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-1">
                <Select
                  label="From"
                  value={origin}
                  onChange={setOrigin}
                  options={origins.map(o => ({ value: o, label: o }))}
                  placeholder="Origin"
                  icon={MapPin}
                />
              </div>
              <div className="md:col-span-1">
                <Select
                  label="To"
                  value={destination}
                  onChange={setDestination}
                  options={destinations.map(d => ({ value: d, label: d }))}
                  placeholder="Destination"
                  icon={MapPin}
                />
              </div>
              <div className="md:col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">Departure</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
              </div>
              <div className="md:col-span-1 flex items-end">
                <button
                  onClick={handleSearch}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2 h-[50px]"
                >
                  <Search className="w-5 h-5" />
                  Search
                </button>
              </div>
            </div>
          </div>

          {/* Live Stats */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
            <div className="backdrop-blur-sm bg-white/10 rounded-xl p-4 border border-white/20">
              <div className="text-3xl font-bold mb-1">{stats.activeFlights}</div>
              <div className="text-blue-100 text-sm">Active Flights</div>
            </div>
            <div className="backdrop-blur-sm bg-white/10 rounded-xl p-4 border border-white/20">
              <div className="text-3xl font-bold mb-1">{stats.destinations}</div>
              <div className="text-blue-100 text-sm">Global Destinations</div>
            </div>
            <div className="backdrop-blur-sm bg-white/10 rounded-xl p-4 border border-white/20">
              <div className="text-3xl font-bold mb-1">{stats.totalRoutes}</div>
              <div className="text-blue-100 text-sm">Unique Routes</div>
            </div>
            <div className="backdrop-blur-sm bg-white/10 rounded-xl p-4 border border-white/20">
              <div className="text-3xl font-bold mb-1">24/7</div>
              <div className="text-blue-100 text-sm">Premium Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Destinations (Real Data) */}
      {trendingDestinations.length > 0 && (
        <section id="destinations" className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-end mb-12">
              <div>
                <h2 className="text-4xl font-bold text-gray-900 mb-4">Trending Now</h2>
                <p className="text-xl text-gray-600">Most popular destinations booked by our travelers</p>
              </div>
              <Button variant="outline" onClick={() => handleAction(() => navigate('/search'))} className="hidden md:flex gap-2">
                View All Flights <ArrowRight className="w-4 h-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {trendingDestinations.map((dest, index) => (
                <div 
                  key={index}
                  className="group relative h-[400px] rounded-2xl overflow-hidden shadow-xl cursor-pointer"
                  onClick={() => {
                    handleAction(() => {
                      setDestination(dest.city);
                      navigate('/search', { state: { destination: dest.city } });
                    });
                  }}
                >
                  <img 
                    src={dest.image} 
                    alt={dest.city}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-90 group-hover:opacity-100 transition-opacity"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-8 transform translate-y-2 group-hover:translate-y-0 transition-transform">
                    <h3 className="text-3xl font-bold text-white mb-2">{dest.city}</h3>
                    <div className="flex justify-between items-center text-white/90">
                      <span className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-blue-400" />
                        {dest.count} Flights Available
                      </span>
                      <span className="text-xl font-bold text-blue-400">
                        from ${dest.price}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features Grid */}
      <section id="features" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Fly With SkyDesk?</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We combine cutting-edge technology with premium service to redefine your travel experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                icon: Shield,
                title: 'Bank-Grade Security',
                desc: 'Your transactions are protected by industry-leading encryption standards.'
              },
              {
                icon: Clock,
                title: 'Real-Time Updates',
                desc: 'Get instant notifications about gate changes, delays, and boarding times.'
              },
              {
                icon: Globe,
                title: 'Global Connectivity',
                desc: 'Access flights from over 500 airlines reaching every corner of the globe.'
              }
            ].map((feature, idx) => (
              <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 group">
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors duration-300">
                  <feature.icon className="w-8 h-8 text-blue-600 group-hover:text-white transition-colors duration-300" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Plane className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-bold">SkyDesk</span>
              </div>
              <p className="text-gray-400 max-w-sm leading-relaxed">
                Your trusted partner for seamless flight bookings. We connect you to the world with comfort, safety, and style.
              </p>
            </div>
            <div>
              <h4 className="text-lg font-bold mb-6">Platform</h4>
              <ul className="space-y-4 text-gray-400">
                <li><a href="#" className="hover:text-blue-400 transition-colors">Search Flights</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Destinations</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Mobile App</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-bold mb-6">Support</h4>
              <ul className="space-y-4 text-gray-400">
                <li><a href="#" className="hover:text-blue-400 transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-16 pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} SkyDesk Inc. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
