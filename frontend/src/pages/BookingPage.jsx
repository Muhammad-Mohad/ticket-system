import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

const BookingPage = () => {
  const { flightId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  const [flight, setFlight] = useState(null);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [passengerInfo, setPassengerInfo] = useState({
    name: user.username || '',
    email: user.email || '',
    phone: ''
  });
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    fetchFlightDetails();
    fetchOccupiedSeats();
  }, [flightId]);

  const fetchFlightDetails = async () => {
    try {
      const response = await fetch(`http://localhost:8080/api/flights/${flightId}`);
      if (response.ok) {
        const data = await response.json();
        setFlight(data);
      }
    } catch (error) {
      console.error('Error fetching flight:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOccupiedSeats = async () => {
    try {
      const response = await fetch(`http://localhost:8080/api/flights/${flightId}/occupied-seats`);
      if (response.ok) {
        const data = await response.json();
        setOccupiedSeats(data);
      }
    } catch (error) {
      console.error('Error fetching seats:', error);
    }
  };

  const generateSeats = () => {
    const rows = 10;
    const seatsPerRow = 6;
    const seats = [];
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

    for (let row = 1; row <= rows; row++) {
      for (let i = 0; i < seatsPerRow; i++) {
        const seatNumber = `${row}${letters[i]}`;
        seats.push(seatNumber);
      }
    }
    return seats;
  };

  const handleSeatClick = (seat) => {
    if (!occupiedSeats.includes(seat)) {
      setSelectedSeat(seat);
    }
  };

  const handleBooking = async () => {
    if (!selectedSeat) {
      alert('Please select a seat');
      return;
    }

    // Validate passenger info
    if (!passengerInfo.name || !passengerInfo.email || !passengerInfo.phone) {
      alert('Please fill in all passenger information');
      return;
    }

    setBooking(true);
    try {
      const now = new Date();

      // Format for LocalDateTime: "2025-12-01T10:25:00" (ISO format)
      const bookingDate = now.getFullYear() + '-' +
                         String(now.getMonth() + 1).padStart(2, '0') + '-' +
                         String(now.getDate()).padStart(2, '0') + 'T' +
                         String(now.getHours()).padStart(2, '0') + ':' +
                         String(now.getMinutes()).padStart(2, '0') + ':' +
                         String(now.getSeconds()).padStart(2, '0');

      const bookingData = {
        userId: user.id,  // UUID string
        flightId: flightId,  // UUID string
        passengerName: passengerInfo.name,
        passengerEmail: passengerInfo.email,
        passengerPhone: passengerInfo.phone,
        seatNumber: selectedSeat,
        status: 'confirmed',
        totalPrice: flight.price,
        bookingDate: bookingDate  // Now in ISO format: "2025-12-01T10:25:30"
      };

      console.log('Sending booking data:', bookingData);

      const response = await fetch('http://localhost:8080/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData),
      });

      if (response.ok) {
        const bookingId = await response.text();
        alert(`Booking successful! Booking ID: ${bookingId}`);
        navigate('/my-bookings');
      } else {
        const errorText = await response.text();
        alert(`Booking failed: ${errorText}`);
      }
    } catch (error) {
      console.error('Error booking:', error);
      alert('Booking failed. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (!flight) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-500">Flight not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 overflow-auto">
        <header className="bg-white border-b border-gray-200 px-8 py-6">
          <h1 className="text-2xl font-bold text-gray-900">Book Your Flight</h1>
          <p className="text-gray-600 mt-1">{flight.origin} → {flight.destination}</p>
        </header>

        <main className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Seat Selection */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Your Seat</h2>

                <div className="mb-4 flex items-center space-x-6 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gray-200 rounded border border-gray-300"></div>
                    <span>Available</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-blue-600 rounded border border-blue-700"></div>
                    <span>Selected</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gray-400 rounded border border-gray-500"></div>
                    <span>Occupied</span>
                  </div>
                </div>

                <div className="grid grid-cols-6 gap-3">
                  {generateSeats().map((seat) => {
                    const isOccupied = occupiedSeats.includes(seat);
                    const isSelected = selectedSeat === seat;

                    return (
                      <button
                        key={seat}
                        onClick={() => handleSeatClick(seat)}
                        disabled={isOccupied}
                        className={`h-10 rounded border-2 font-medium text-sm transition-all ${
                          isOccupied
                            ? 'bg-gray-400 border-gray-500 cursor-not-allowed text-white'
                            : isSelected
                            ? 'bg-blue-600 border-blue-700 text-white'
                            : 'bg-gray-100 border-gray-300 hover:bg-gray-200 text-gray-700'
                        }`}
                      >
                        {seat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Passenger Information */}
              <div className="bg-white rounded-lg border border-gray-200 p-6 mt-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Passenger Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                    <input
                      type="text"
                      value={passengerInfo.name}
                      onChange={(e) => setPassengerInfo({...passengerInfo, name: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                    <input
                      type="email"
                      value={passengerInfo.email}
                      onChange={(e) => setPassengerInfo({...passengerInfo, email: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                    <input
                      type="tel"
                      value={passengerInfo.phone}
                      onChange={(e) => setPassengerInfo({...passengerInfo, phone: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Booking Summary */}
            <div>
              <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Booking Summary</h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Flight</span>
                    <span className="font-medium">{flight.flightNumber}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Route</span>
                    <span className="font-medium">{flight.origin} → {flight.destination}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Departure</span>
                    <span className="font-medium">
                      {new Date(flight.departureTime).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Seat</span>
                    <span className="font-medium">{selectedSeat || 'Not selected'}</span>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Price</span>
                    <span className="text-2xl font-bold text-blue-600">${flight.price}</span>
                  </div>
                </div>

                <button
                  onClick={handleBooking}
                  disabled={!selectedSeat || booking || !passengerInfo.name || !passengerInfo.email || !passengerInfo.phone}
                  className="w-full py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {booking ? 'Processing...' : 'Confirm Booking'}
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default BookingPage;