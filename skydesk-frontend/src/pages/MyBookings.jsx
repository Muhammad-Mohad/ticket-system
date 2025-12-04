import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plane, Calendar, Clock, User, CreditCard, Download, X, AlertTriangle, CheckCircle, Search, Filter, TrendingUp } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import Select from '../components/ui/Select';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';

const MyBookings = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters State
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 5000]);
  const [selectedAirlines, setSelectedAirlines] = useState([]);
  const [sortBy, setSortBy] = useState('date_desc');

  // Modal State
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [cardNumber, setCardNumber] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!user.username) {
      navigate('/login');
      return;
    }
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/bookings/user/${user.id}`);
      if (response.ok) {
        const data = await response.json();
        setBookings(data);
      } else {
        throw new Error('Failed to fetch bookings');
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to load bookings');
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const getUniqueAirlines = () => {
    const airlines = bookings.map(b => b.flight?.airline).filter(Boolean);
    return [...new Set(airlines)];
  };

  const filteredBookings = bookings.filter(booking => {
    // Status Filter
    if (statusFilter === 'upcoming') {
      if (!(booking.status === 'confirmed' && booking.flight && new Date(booking.flight.departureTime) > new Date())) return false;
    } else if (statusFilter === 'completed') {
      if (booking.status !== 'completed') return false;
    } else if (statusFilter === 'cancelled') {
      if (booking.status !== 'cancelled') return false;
    }

    // Price Filter
    if (booking.totalPrice < priceRange[0] || booking.totalPrice > priceRange[1]) return false;

    // Airline Filter
    if (selectedAirlines.length > 0) {
      if (!selectedAirlines.includes(booking.flight?.airline)) return false;
    }

    return true;
  }).sort((a, b) => {
    // Sorting
    if (sortBy === 'date_desc') return new Date(b.bookingDate) - new Date(a.bookingDate);
    if (sortBy === 'date_asc') return new Date(a.bookingDate) - new Date(b.bookingDate);
    if (sortBy === 'price_asc') return a.totalPrice - b.totalPrice;
    if (sortBy === 'price_desc') return b.totalPrice - a.totalPrice;
    return 0;
  });

  const handleCancelBooking = async (bookingId) => {
    setProcessing(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/bookings/${bookingId}/cancel`, {
        method: 'POST'
      });
      
      if (response.ok) {
        toast.success('Booking cancelled successfully');
        setShowCancelModal(false);
        setSelectedBooking(null);
        fetchBookings();
      } else {
        throw new Error('Failed to cancel booking');
      }
    } catch (error) {
      console.error('Error cancelling booking:', error);
      toast.error('Failed to cancel booking');
    } finally {
      setProcessing(false);
    }
  };

  const downloadTicket = (booking) => {
    const doc = new jsPDF();
    
    // Colors
    const blue = '#3B82F6';
    const darkBlue = '#1E40AF';
    const gray = '#6B7280';
    const lightGray = '#F3F4F6';

    // Header Background
    doc.setFillColor(blue);
    doc.rect(0, 0, 210, 40, 'F');

    // Logo & Title
    doc.setTextColor('#FFFFFF');
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('SkyDesk', 20, 25);
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.text('E-Ticket / Boarding Pass', 140, 25);

    // Booking Reference
    doc.setTextColor(darkBlue);
    doc.setFontSize(10);
    doc.text('BOOKING REFERENCE', 20, 55);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(booking.id.substring(0, 8).toUpperCase(), 20, 63);

    // Flight Details Box
    doc.setDrawColor(200, 200, 200);
    doc.setFillColor(250, 250, 250);
    doc.roundedRect(20, 75, 170, 80, 3, 3, 'FD');

    // Flight Route
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(20);
    doc.text(booking.flight.origin, 30, 95);
    doc.text(booking.flight.destination, 130, 95);

    // Arrow
    doc.setTextColor(blue);
    doc.setFontSize(20);
    doc.text('----------------->', 80, 93);

    // Times
    doc.setTextColor(gray);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(new Date(booking.flight.departureTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), 30, 105);
    doc.text(new Date(booking.flight.arrivalTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}), 130, 105);

    // Dates
    doc.setFontSize(10);
    doc.text(new Date(booking.flight.departureTime).toLocaleDateString(), 30, 112);
    doc.text(new Date(booking.flight.arrivalTime).toLocaleDateString(), 130, 112);

    // Divider
    doc.setDrawColor(220, 220, 220);
    doc.line(30, 120, 180, 120);

    // Passenger Info Grid
    const startY = 135;
    
    // Row 1
    doc.setFontSize(9);
    doc.setTextColor(gray);
    doc.text('PASSENGER', 30, startY);
    doc.text('FLIGHT', 90, startY);
    doc.text('CLASS', 130, startY);
    doc.text('SEAT', 170, startY);

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.text(booking.passengerName, 30, startY + 7);
    doc.text(booking.flight.flightNumber, 90, startY + 7);
    doc.text(booking.seatClass ? booking.seatClass.toUpperCase() : 'ECONOMY', 130, startY + 7);
    doc.text(booking.seatNumber, 170, startY + 7);

    // Footer Info
    doc.setFontSize(10);
    doc.setTextColor(gray);
    doc.setFont('helvetica', 'normal');
    doc.text('Please arrive at the gate 30 minutes before departure.', 105, 170, { align: 'center' });
    doc.text('This ticket is non-transferable and subject to SkyDesk terms and conditions.', 105, 175, { align: 'center' });

    // QR Code Placeholder
    doc.setFillColor(0, 0, 0);
    doc.rect(160, 20, 30, 30, 'F'); // Black box simulating QR
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.text('SCAN', 168, 38);

    // Save
    doc.save(`SkyDesk_Ticket_${booking.id.substring(0, 8)}.pdf`);
    toast.success('Ticket downloaded successfully!');
  };

  const handlePayNow = async () => {
    if (!cardNumber || cardNumber.length < 16) {
      toast.error('Please enter a valid card number');
      return;
    }
    setProcessing(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/payments/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: selectedBooking.id,
          paymentMethod: paymentMethod,
          amount: selectedBooking.totalPrice,
          cardLastFour: cardNumber.slice(-4),
          discountCode: selectedBooking.discountCode || ''
        })
      });
      const result = await response.json();
      if (response.ok && result.paymentStatus === 'completed') {
        toast.success('Payment successful!');
        setShowPaymentModal(false);
        setCardNumber('');
        fetchBookings();
      } else {
        toast.error('Payment failed. Please try again.');
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-700 border-green-200';
      case 'completed': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    }
  };

  const calculateDuration = (departure, arrival) => {
    if (!departure || !arrival) return 'N/A';
    const diff = new Date(arrival) - new Date(departure);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  if (loading && bookings.length === 0) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner size="xl" text="Loading your bookings..." />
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
            title="My Bookings"
            subtitle="Manage and track all your flight bookings"
          />

          {/* Status Tabs */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2 overflow-x-auto">
              {[
                { id: 'all', label: 'All Bookings', count: bookings.length },
                { id: 'upcoming', label: 'Upcoming', count: bookings.filter(b => b.status === 'confirmed' && b.flight && new Date(b.flight.departureTime) > new Date()).length },
                { id: 'completed', label: 'Completed', count: bookings.filter(b => b.status === 'completed').length },
                { id: 'cancelled', label: 'Cancelled', count: bookings.filter(b => b.status === 'cancelled').length }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-6 py-2 rounded-lg font-semibold smooth-transition whitespace-nowrap ${
                    statusFilter === tab.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>
          </div>

          {/* Advanced Filters Toggle & Sort */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                showFilters ? 'bg-blue-100 text-blue-700' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Filter className="w-4 h-4" />
              {showFilters ? 'Hide Filters' : 'Show Advanced Filters'}
            </button>

            <div className="w-full md:w-64">
              <Select
                value={sortBy}
                onChange={setSortBy}
                options={[
                  { value: 'date_desc', label: 'Newest First' },
                  { value: 'date_asc', label: 'Oldest First' },
                  { value: 'price_asc', label: 'Price: Low to High' },
                  { value: 'price_desc', label: 'Price: High to Low' }
                ]}
                icon={TrendingUp}
              />
            </div>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Price Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-4">
                    Price Range: ${priceRange[0]} - ${priceRange[1]}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="5000"
                    step="100"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-2">
                    <span>$0</span>
                    <span>$5000+</span>
                  </div>
                </div>

                {/* Airlines */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Airlines</label>
                  <div className="flex flex-wrap gap-2">
                    {getUniqueAirlines().map(airline => (
                      <button
                        key={airline}
                        onClick={() => {
                          if (selectedAirlines.includes(airline)) {
                            setSelectedAirlines(selectedAirlines.filter(a => a !== airline));
                          } else {
                            setSelectedAirlines([...selectedAirlines, airline]);
                          }
                        }}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                          selectedAirlines.includes(airline)
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {airline}
                      </button>
                    ))}
                    {getUniqueAirlines().length === 0 && (
                      <p className="text-sm text-gray-500 italic">No airlines available to filter</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Bookings List */}
          {filteredBookings.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
              <div className="w-20 h-20 mx-auto mb-6 bg-blue-50 rounded-full flex items-center justify-center">
                <Plane className="w-10 h-10 text-blue-500" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No bookings found</h3>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                {bookings.length === 0 
                  ? "You haven't made any bookings yet. Start your journey by searching for flights."
                  : "No bookings match your selected filters. Try adjusting them."}
              </p>
              <button 
                onClick={() => navigate('/search')} 
                className="px-8 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-semibold transition-colors flex items-center gap-2 mx-auto"
              >
                <Search className="w-5 h-5" />
                Search Flights
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-all group"
                >
                  {/* Ticket Header */}
                  <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white rounded-lg border border-gray-200 flex items-center justify-center">
                        <Plane className="w-5 h-5 text-blue-500" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{booking.flight?.airline || 'Airline'}</p>
                        <p className="text-xs text-gray-500">Booking ID: #{booking.id.substring(0, 8)}</p>
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(booking.status)} uppercase tracking-wide`}>
                      {booking.status}
                    </div>
                  </div>

                  {/* Ticket Body */}
                  <div className="p-6">
                    {booking.flight ? (
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Flight Route */}
                        <div className="lg:col-span-2">
                          <div className="flex items-center justify-between mb-8">
                            {/* Departure */}
                            <div>
                              <p className="text-3xl font-bold text-gray-900">
                                {new Date(booking.flight.departureTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                              </p>
                              <p className="text-lg font-medium text-gray-700">{booking.flight.origin}</p>
                              <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                                <Calendar className="w-4 h-4" />
                                {new Date(booking.flight.departureTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </p>
                            </div>

                            {/* Duration Line */}
                            <div className="flex-1 px-8 flex flex-col items-center">
                              <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {calculateDuration(booking.flight.departureTime, booking.flight.arrivalTime)}
                              </p>
                              <div className="w-full h-0.5 bg-gray-300 relative">
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full border border-gray-200 flex items-center justify-center">
                                  <Plane className="w-4 h-4 text-blue-500 transform rotate-90" />
                                </div>
                              </div>
                              <p className="text-xs text-gray-500 mt-2">{booking.flight.flightNumber}</p>
                            </div>

                            {/* Arrival */}
                            <div className="text-right">
                              <p className="text-3xl font-bold text-gray-900">
                                {new Date(booking.flight.arrivalTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                              </p>
                              <p className="text-lg font-medium text-gray-700">{booking.flight.destination}</p>
                              <p className="text-sm text-gray-500 flex items-center gap-1 mt-1 justify-end">
                                <Calendar className="w-4 h-4" />
                                {new Date(booking.flight.arrivalTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </p>
                            </div>
                          </div>

                          {/* Passenger & Seat Info */}
                          <div className="flex flex-wrap gap-6 p-4 bg-gray-50 rounded-lg border border-gray-100">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-gray-400">
                                <User className="w-4 h-4" />
                              </div>
                              <div>
                                <p className="text-xs text-gray-500">Passenger</p>
                                <p className="text-sm font-semibold text-gray-900">{booking.passengerName}</p>
                              </div>
                            </div>
                            <div className="w-px h-8 bg-gray-200"></div>
                            <div>
                              <p className="text-xs text-gray-500">Seat</p>
                              <p className="text-sm font-semibold text-gray-900">{booking.seatNumber}</p>
                            </div>
                            <div className="w-px h-8 bg-gray-200"></div>
                            <div>
                              <p className="text-xs text-gray-500">Class</p>
                              <p className="text-sm font-semibold text-gray-900 capitalize">{booking.seatClass || 'Economy'}</p>
                            </div>
                            <div className="w-px h-8 bg-gray-200"></div>
                            <div>
                              <p className="text-xs text-gray-500">Gate</p>
                              <p className="text-sm font-semibold text-gray-900">{booking.flight.gate || 'TBD'}</p>
                            </div>
                          </div>
                        </div>

                        {/* Actions & Price */}
                        <div className="flex flex-col justify-between border-l border-gray-100 pl-8">
                          <div>
                            <p className="text-sm text-gray-500 mb-1">Total Price</p>
                            <p className="text-3xl font-bold text-blue-600 mb-4">${booking.totalPrice}</p>
                            
                            <div className="flex items-center gap-2 mb-6">
                              {booking.paymentStatus === 'completed' ? (
                                <span className="flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded">
                                  <CheckCircle className="w-3 h-3" /> Paid
                                </span>
                              ) : (
                                <span className="flex items-center gap-1 text-xs font-semibold text-yellow-600 bg-yellow-50 px-2 py-1 rounded">
                                  <AlertTriangle className="w-3 h-3" /> Payment Pending
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="space-y-3">
                            {booking.status === 'confirmed' && booking.paymentStatus === 'pending' && (
                              <button
                                onClick={() => {
                                  setSelectedBooking(booking);
                                  setShowPaymentModal(true);
                                }}
                                className="w-full px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                              >
                                <CreditCard className="w-4 h-4" /> Pay Now
                              </button>
                            )}
                            
                            {booking.status === 'confirmed' && booking.paymentStatus === 'completed' && (
                              <>
                                <button
                                  onClick={() => downloadTicket(booking)}
                                  className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                                >
                                  <Download className="w-4 h-4" /> E-Ticket
                                </button>
                                <button
                                  onClick={() => {
                                    setSelectedBooking(booking);
                                    setShowCancelModal(true);
                                  }}
                                  className="w-full px-4 py-2 border border-red-200 text-red-600 rounded-lg font-semibold hover:bg-red-50 transition-colors flex items-center justify-center gap-2"
                                >
                                  <X className="w-4 h-4" /> Cancel
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        Flight details unavailable
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-xl p-8 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Complete Payment</h3>
              <button onClick={() => setShowPaymentModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg mb-6 flex justify-between items-center">
              <div>
                <p className="text-sm text-blue-700 font-medium">Total Amount</p>
                <p className="text-xs text-blue-500">Booking #{selectedBooking.id.substring(0, 8)}</p>
              </div>
              <p className="text-2xl font-bold text-blue-700">${selectedBooking.totalPrice}</p>
            </div>
            
            <div className="space-y-4 mb-8">
              <Select
                label="Payment Method"
                value={paymentMethod}
                onChange={setPaymentMethod}
                options={[
                  { value: 'credit_card', label: 'Credit Card' },
                  { value: 'debit_card', label: 'Debit Card' },
                  { value: 'mobile_wallet', label: 'Mobile Wallet' }
                ]}
                icon={CreditCard}
              />
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
                <input 
                  type="text" 
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0000 0000 0000 0000"
                  maxLength={19}
                />
              </div>
            </div>

            <button
              onClick={handlePayNow}
              disabled={processing}
              className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {processing ? <LoadingSpinner size="sm" color="white" /> : 'Pay Now'}
            </button>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {showCancelModal && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-xl p-8 max-w-md w-full shadow-2xl text-center">
            <div className="w-16 h-16 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Cancel Booking?</h3>
            <p className="text-gray-600 mb-8">
              Are you sure you want to cancel your flight to <strong>{selectedBooking.flight?.destination}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setShowCancelModal(false)}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                Keep Booking
              </button>
              <button
                onClick={() => handleCancelBooking(selectedBooking.id)}
                disabled={processing}
                className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {processing ? 'Cancelling...' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
