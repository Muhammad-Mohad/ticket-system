import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plane, Shield, Clock, CreditCard, Users, MapPin, CheckCircle, Star } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';

const Home = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Plane,
      title: 'Easy Flight Booking',
      description: 'Search and book flights to destinations worldwide with just a few clicks',
      color: 'bg-blue-500'
    },
    {
      icon: Shield,
      title: 'Secure Payments',
      description: 'Your transactions are protected with industry-standard encryption',
      color: 'bg-blue-400'
    },
    {
      icon: Clock,
      title: 'Real-time Updates',
      description: 'Get instant notifications about flight status and schedule changes',
      color: 'bg-blue-500'
    },
    {
      icon: CreditCard,
      title: 'Flexible Payment',
      description: 'Multiple payment options including credit cards, debit cards, and wallets',
      color: 'bg-blue-400'
    },
    {
      icon: Users,
      title: '24/7 Support',
      description: 'Our customer support team is always ready to help you',
      color: 'bg-blue-500'
    },
    {
      icon: MapPin,
      title: 'Global Coverage',
      description: 'Access to thousands of flights across hundreds of destinations',
      color: 'bg-blue-400'
    }
  ];

  const stats = [
    { number: '500+', label: 'Daily Flights' },
    { number: '50K+', label: 'Happy Customers' },
    { number: '100+', label: 'Destinations' },
    { number: '24/7', label: 'Support' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center shadow-md">
                <Plane className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-blue-500">
                SkyDesk
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Button 
                variant="outline" 
                onClick={() => navigate('/login')}
                className="border-blue-500 text-blue-500 hover:bg-blue-50"
              >
                Login
              </Button>
              <Button 
                onClick={() => navigate('/signup')}
                className="bg-blue-500 hover:bg-blue-500 text-white shadow-md"
              >
                Sign Up
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Your Journey Begins with
                <span className="text-blue-500"> SkyDesk</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Book flights to your dream destinations with ease. Experience seamless travel planning, 
                secure payments, and exceptional customer service.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button 
                  size="lg"
                  onClick={() => navigate('/signup')}
                  className="bg-blue-500 hover:bg-blue-500 text-white shadow-lg px-8"
                >
                  Get Started
                  <Plane className="w-5 h-5 ml-2" />
                </Button>
                <Button 
                  size="lg"
                  variant="outline"
                  onClick={() => navigate('/login')}
                  className="border-2 border-blue-500 text-blue-500 hover:bg-blue-50 px-8"
                >
                  Explore Flights
                </Button>
              </div>
              <div className="mt-8 flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span className="text-gray-600">No Booking Fees</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span className="text-gray-600">Instant Confirmation</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80" 
                alt="Airplane flying" 
                className="rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-blue-500 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">{stat.number}</div>
                <div className="text-blue-100 text-sm md:text-base">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Choose SkyDesk?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We provide everything you need for a smooth and hassle-free travel experience
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card 
                key={index} 
                className="hover:shadow-xl transition-all duration-300 border border-gray-200 bg-white hover:-translate-y-2"
              >
                <CardContent className="p-6">
                  <div className={`w-14 h-14 ${feature.color} rounded-xl flex items-center justify-center mb-4 shadow-md`}>
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              What Our Customers Say
            </h2>
            <p className="text-xl text-gray-600">
              Join thousands of satisfied travelers
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: 'Sarah Johnson',
                role: 'Frequent Traveler',
                comment: 'SkyDesk made booking my international flights so easy! The interface is intuitive and the prices are competitive.',
                avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&q=80'
              },
              {
                name: 'Michael Chen',
                role: 'Business Executive',
                comment: 'I use SkyDesk for all my business trips. The booking process is quick and the customer support is excellent.',
                avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&q=80'
              },
              {
                name: 'Emily Rodriguez',
                role: 'Travel Blogger',
                comment: 'As someone who travels constantly, SkyDesk has become my go-to platform. Reliable, fast, and user-friendly!',
                avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&q=80'
              }
            ].map((testimonial, index) => (
              <Card key={index} className="bg-white border border-gray-200 shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-600 mb-6 italic">"{testimonial.comment}"</p>
                  <div className="flex items-center gap-3">
                    <img 
                      src={testimonial.avatar} 
                      alt={testimonial.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div>
                      <div className="font-semibold text-gray-900">{testimonial.name}</div>
                      <div className="text-sm text-gray-500">{testimonial.role}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-500 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Start Your Journey?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of travelers who trust SkyDesk for their flight bookings
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button 
              size="lg"
              onClick={() => navigate('/signup')}
              className="bg-white text-blue-500 hover:bg-gray-100 shadow-xl px-8"
            >
              Create Free Account
            </Button>
            <Button 
              size="lg"
              variant="outline"
              onClick={() => navigate('/login')}
              className="border-2 border-white text-white hover:bg-blue-500 px-8"
            >
              Sign In
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                  <Plane className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold text-white">SkyDesk</span>
              </div>
              <p className="text-gray-400">
                Your trusted partner for seamless flight bookings worldwide.
              </p>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Press</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Support</h3>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">FAQs</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Contact</h3>
              <ul className="space-y-2 text-gray-400">
                <li>Email: support@skydesk.com</li>
                <li>Phone: +1 (555) 123-4567</li>
                <li>Address: 123 Sky Street, Cloud City</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>&copy; 2025 SkyDesk. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;

