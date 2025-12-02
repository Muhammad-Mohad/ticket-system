import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

const BookingPage = () => {
  const { flightId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  const [flight, setFlight] = useState(null);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]); // Changed to array
  const [passengerCount, setPassengerCount] = useState(1); // Number of passengers
  const [passengers, setPassengers] = useState([
    {
      name: user.username || '',
      email: user.email || '',
      phone: ''
    }
  ]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    fetchFlightDetails();
    fetchOccupiedSeats();
  }, [flightId]);

  useEffect(() => {
    // Update passengers array when count changes
    const newPassengers = [];
    for (let i = 0; i < passengerCount; i++) {
      if (passengers[i]) {
        newPassengers.push(passengers[i]);
      } else {
        newPassengers.push({
          name: i === 0 ? (user.username || '') : '',
          email: i === 0 ? (user.email || '') : '',
          phone: ''
        });
      }
    }
    setPassengers(newPassengers);
  }, [passengerCount]);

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
    if (occupiedSeats.includes(seat)) return;

    if (selectedSeats.includes(seat)) {
      // Deselect seat
      setSelectedSeats(selectedSeats.filter(s => s !== seat));
    } else {
      // Select seat (limit to passenger count)
      if (selectedSeats.length < passengerCount) {
        setSelectedSeats([...selectedSeats, seat]);
      } else {
        alert(`You can only select ${passengerCount} seat(s) for ${passengerCount} passenger(s)`);
      }
    }
  };

  const handlePassengerInfoChange = (index, field, value) => {
    const newPassengers = [...passengers];
    newPassengers[index][field] = value;
    setPassengers(newPassengers);
  };

  const validateBooking = () => {
    if (selectedSeats.length !== passengerCount) {
      alert(`Please select ${passengerCount} seat(s) for ${passengerCount} passenger(s)`);
      return false;
    }

    for (let i = 0; i < passengers.length; i++) {
      if (!passengers[i].name || !passengers[i].email || !passengers[i].phone) {
        alert(`Please fill in all information for Passenger ${i + 1}`);
        return false;
      }
    }

    return true;
  };

  const handleBooking = async () => {
    if (!validateBooking()) return;

    setBooking(true);
    try {
      const now = new Date();
      const bookingDate = now.toISOString().slice(0, 19); // "2025-12-01T10:25:30"

      // Create booking array for bulk booking
      const bookings = selectedSeats.map((seat, index) => ({
        userId: user.id,
        flightId: flightId,
        passengerName: passengers[index].name,
        passengerEmail: passengers[index].email,
        passengerPhone: passengers[index].phone,
        seatNumber: seat,
        status: 'confirmed',
        totalPrice: flight.price,
        bookingDate: bookingDate
      }));

      console.log('Sending bulk booking:', bookings);

      // Use bulk booking endpoint
      const response = await fetch('http://localhost:8080/api/bookings/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookings),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          alert(`Booking successful! ${result.message}\nTransaction ID: ${result.transactionId}`);
          navigate('/my-bookings');
        } else {
          alert(`Booking failed: ${result.error}`);
        }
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

  const totalPrice = flight.price * passengerCount;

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
            {/* Left Column - Seat Selection & Passenger Info */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Number of Passengers */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Number of Passengers</h2>
                <div className="flex items-center space-x-4">
                  <label className="text-sm font-medium text-gray-700">Select number of passengers:</label>
                  <select
                    value={passengerCount}
                    onChange={(e) => {
                      const count = parseInt(e.target.value);
                      setPassengerCount(count);
                      setSelectedSeats([]); // Reset seat selection
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {[1, 2, 3, 4, 5, 6].map(num => (
                      <option key={num} value={num}>{num} Passenger{num > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Please select {passengerCount} seat{passengerCount > 1 ? 's' : ''} below
                </p>
              </div>

              {/* Seat Selection */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Select Seats ({selectedSeats.length}/{passengerCount})
                </h2>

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
                    const isSelected = selectedSeats.includes(seat);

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

                {selectedSeats.length > 0 && (
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm font-medium text-blue-900">
                      Selected Seats: {selectedSeats.join(', ')}
                    </p>
                  </div>
                )}
              </div>

              {/* Passenger Information */}
              {passengers.map((passenger, index) => (
                <div key={index} className="bg-white rounded-lg border border-gray-200 p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    Passenger {index + 1} Information
                    {selectedSeats[index] && (
                      <span className="ml-2 text-sm font-normal text-blue-600">
                        (Seat: {selectedSeats[index]})
                      </span>
                    )}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                      <input
                        type="text"
                        value={passenger.name}
                        onChange={(e) => handlePassengerInfoChange(index, 'name', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                      <input
                        type="email"
                        value={passenger.email}
                        onChange={(e) => handlePassengerInfoChange(index, 'email', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                      <input
                        type="tel"
                        value={passenger.phone}
                        onChange={(e) => handlePassengerInfoChange(index, 'phone', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Right Column - Booking Summary */}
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
                    <span className="text-gray-600">Passengers</span>
                    <span className="font-medium">{passengerCount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Seats</span>
                    <span className="font-medium">
                      {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'Not selected'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Price per ticket</span>
                    <span className="font-medium">${flight.price}</span>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Price</span>
                    <span className="text-2xl font-bold text-blue-600">${totalPrice}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {passengerCount} × ${flight.price}
                  </p>
                </div>

                <button
                  onClick={handleBooking}
                  disabled={selectedSeats.length !== passengerCount || booking}
                  className="w-full py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {booking ? 'Processing...' : `Confirm Booking (${passengerCount} ticket${passengerCount > 1 ? 's' : ''})`}
                </button>

                {selectedSeats.length !== passengerCount && (
                  <p className="text-xs text-red-600 mt-2 text-center">
                    Please select {passengerCount} seat{passengerCount > 1 ? 's' : ''}
                  </p>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default BookingPage;