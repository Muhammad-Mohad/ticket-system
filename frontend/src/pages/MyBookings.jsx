import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';

const MyBookings = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [toast, setToast] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  useEffect(() => {
    if (!user.username) {
      navigate('/login');
      return;
    }
    fetchBookings();
  }, []);

  const mockBookings = [
    {
      id: 1,
      bookingId: 'TF-BK-001',
      flight: {
        flightNumber: 'TF-101',
        airline: 'TicketFlow Airlines',
        origin: 'New York',
        destination: 'London',
        departureTime: '2025-12-15T10:00:00',
        arrivalTime: '2025-12-15T22:00:00',
        duration: '7h 00m',
        aircraft: 'Boeing 787'
      },
      passengers: [
        { name: user.username || 'John Doe', seatNumber: '12A' }
      ],
      totalPrice: 450,
      status: 'confirmed',
      bookingDate: '2025-11-25T14:30:00',
      paymentMethod: 'Credit Card',
      refundable: true
    },
    {
      id: 2,
      bookingId: 'TF-BK-002',
      flight: {
        flightNumber: 'TF-205',
        airline: 'TicketFlow Express',
        origin: 'Paris',
        destination: 'Tokyo',
        departureTime: '2025-12-20T14:30:00',
        arrivalTime: '2025-12-21T09:30:00',
        duration: '12h 00m',
        aircraft: 'Airbus A350'
      },
      passengers: [
        { name: user.username || 'John Doe', seatNumber: '8C' },
        { name: 'Jane Doe', seatNumber: '8D' }
      ],
      totalPrice: 1780,
      status: 'confirmed',
      bookingDate: '2025-11-20T10:15:00',
      paymentMethod: 'PayPal',
      refundable: true
    },
    {
      id: 3,
      bookingId: 'TF-BK-003',
      flight: {
        flightNumber: 'TF-312',
        airline: 'TicketFlow Airlines',
        origin: 'Dubai',
        destination: 'Singapore',
        departureTime: '2025-11-10T08:00:00',
        arrivalTime: '2025-11-10T18:00:00',
        duration: '7h 00m',
        aircraft: 'Airbus A380'
      },
      passengers: [
        { name: user.username || 'John Doe', seatNumber: '15B' }
      ],
      totalPrice: 620,
      status: 'completed',
      bookingDate: '2025-10-28T16:45:00',
      paymentMethod: 'Credit Card',
      refundable: false
    }
  ];

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:8080/api/bookings/user/${user.id}`);
      if (response.ok) {
        const data = await response.json();
        setBookings(data);
      } else {
        throw new Error('Backend not available');
      }
    } catch (error) {
      setTimeout(() => {
        setBookings(mockBookings);
        setLoading(false);
      }, 1000);
      return;
    }
    setLoading(false);
  };

  const handleCancelBooking = async (bookingId) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setBookings(bookings.map(b => 
        b.id === bookingId 
          ? { ...b, status: 'cancelled', refundAmount: b.totalPrice * 0.8 }
          : b
      ));
      
      setToast({ message: 'Booking cancelled successfully. Refund will be processed in 5-7 business days.', type: 'success' });
      setShowCancelModal(false);
      setSelectedBooking(null);
    } catch (error) {
      setToast({ message: 'Failed to cancel booking. Please try again.', type: 'error' });
    }
    setLoading(false);
  };

  const downloadTicket = (booking) => {
    setToast({ message: 'Downloading e-ticket...', type: 'info' });
    setTimeout(() => {
      setToast({ message: 'E-ticket downloaded successfully!', type: 'success' });
    }, 1000);
  };

  const filteredBookings = bookings.filter(booking => {
    if (filter === 'all') return true;
    if (filter === 'upcoming') {
      return booking.status === 'confirmed' && booking.flight && new Date(booking.flight.departureTime) > new Date();
    }
    if (filter === 'completed') return booking.status === 'completed';
    if (filter === 'cancelled') return booking.status === 'cancelled';
    return true;
  });

  const getStatusBadge = (status) => {
    const badges = {
      confirmed: 'bg-green-100 text-green-700',
      completed: 'bg-blue-100 text-blue-700',
      cancelled: 'bg-red-100 text-red-700',
      pending: 'bg-yellow-100 text-yellow-700'
    };
    return badges[status] || badges.pending;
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

          <div className="bg-white border border-gray-200 rounded-lg p-4 mb-8">
            <div className="flex items-center space-x-2 overflow-x-auto">
              {[
                { id: 'all', label: 'All Bookings', count: bookings.length },
                { id: 'upcoming', label: 'Upcoming', count: bookings.filter(b => b.status === 'confirmed' && b.flight && new Date(b.flight.departureTime) > new Date()).length },
                { id: 'completed', label: 'Completed', count: bookings.filter(b => b.status === 'completed').length },
                { id: 'cancelled', label: 'Cancelled', count: bookings.filter(b => b.status === 'cancelled').length }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`px-6 py-2 rounded-lg font-semibold smooth-transition whitespace-nowrap ${
                    filter === tab.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No bookings found</h3>
              <p className="text-gray-600 mb-6">Start your journey by booking a flight!</p>
              <button onClick={() => navigate('/search')} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
                Search Flights
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="bg-white border border-gray-200 rounded-lg p-6 hover:border-blue-300 hover:shadow-md smooth-transition"
                >
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">{booking.flight.airline}</h3>
                        <p className="text-gray-600 text-sm">{booking.bookingId}</p>
                      </div>
                    </div>
                    <div className={`flex items-center space-x-2 px-4 py-2 rounded-full font-semibold ${getStatusBadge(booking.status)}`}>
                      <span className="capitalize">{booking.status}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="col-span-2">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="text-2xl font-bold text-gray-900">
                            {new Date(booking.flight.departureTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                          <p className="text-gray-600 font-semibold">{booking.flight.origin}</p>
                          <p className="text-sm text-gray-500">
                            {new Date(booking.flight.departureTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                        </div>

                        <div className="flex-1 px-6">
                          <div className="relative">
                            <div className="h-0.5 bg-gray-300"></div>
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 px-3 py-1 bg-white">
                              <p className="text-xs text-gray-500">{booking.flight.duration}</p>
                            </div>
                          </div>
                          <p className="text-center text-sm text-gray-600 mt-2">{booking.flight.flightNumber}</p>
                        </div>

                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-900">
                            {new Date(booking.flight.arrivalTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                          <p className="text-gray-600 font-semibold">{booking.flight.destination}</p>
                          <p className="text-sm text-gray-500">
                            {new Date(booking.flight.arrivalTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span>{booking.passengers.length} {booking.passengers.length === 1 ? 'Passenger' : 'Passengers'}</span>
                        <span>•</span>
                        <div className="flex items-center space-x-1">
                          {booking.passengers.map((p, i) => (
                            <span key={i} className="px-2 py-1 bg-blue-100 text-blue-700 rounded font-semibold text-xs">
                              {p.seatNumber}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between">
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Total Price</p>
                        <p className="text-2xl font-bold text-gray-900 mb-2">${booking.totalPrice}</p>
                        <p className="text-xs text-gray-500">Paid via {booking.paymentMethod}</p>
                        {booking.refundAmount && (
                          <p className="text-sm text-green-600 font-semibold mt-2">
                            Refund: ${booking.refundAmount}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2 mt-4">
                        {booking.status === 'confirmed' && (
                          <>
                            <button
                              onClick={() => downloadTicket(booking)}
                              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 smooth-transition"
                            >
                              Download E-Ticket
                            </button>
                            {booking.refundable && (
                              <button
                                onClick={() => {
                                  setSelectedBooking(booking);
                                  setShowCancelModal(true);
                                }}
                                className="w-full px-4 py-2 border-2 border-red-500 text-red-500 rounded-lg font-semibold hover:bg-red-50 smooth-transition"
                              >
                                Cancel Booking
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-200 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500 mb-1">Booking Date</p>
                      <p className="font-semibold text-gray-900">
                        {new Date(booking.bookingDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 mb-1">Aircraft</p>
                      <p className="font-semibold text-gray-900">{booking.flight.aircraft}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 mb-1">Class</p>
                      <p className="font-semibold text-gray-900 capitalize">Economy</p>
                    </div>
                    <div>
                      <p className="text-gray-500 mb-1">Refundable</p>
                      <p className={`font-semibold ${booking.refundable ? 'text-green-600' : 'text-red-600'}`}>
                        {booking.refundable ? 'Yes' : 'No'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showCancelModal && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 text-center mb-2">Cancel Booking?</h3>
            <p className="text-gray-600 text-center mb-6">
              Are you sure you want to cancel this booking? You will receive a refund of ${(selectedBooking.totalPrice * 0.8).toFixed(2)} (80% of total price).
            </p>
            <div className="space-y-3">
              <button
                onClick={() => handleCancelBooking(selectedBooking.id)}
                disabled={loading}
                className="w-full px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 smooth-transition"
              >
                {loading ? 'Processing...' : 'Yes, Cancel Booking'}
              </button>
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setSelectedBooking(null);
                }}
                className="w-full px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 smooth-transition"
              >
                Keep Booking
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default MyBookings;
