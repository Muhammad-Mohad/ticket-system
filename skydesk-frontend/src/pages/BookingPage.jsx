import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

const BookingPage = () => {
  const { flightId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  const [flight, setFlight] = useState(null);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [passengerCount, setPassengerCount] = useState(1);
  const [passengers, setPassengers] = useState([
    {
      name: user.username || '',
      email: user.email || '',
      phone: ''
    }
  ]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  
  // Payment & Pricing State
  const [seatClass, setSeatClass] = useState('economy');
  const [discountCode, setDiscountCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [cardNumber, setCardNumber] = useState('');
  const [bookingStep, setBookingStep] = useState(1); // 1: Details, 2: Payment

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
      const response = await fetch(`${import.meta.env.VITE_API_URL}/flights/${flightId}`);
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
      const response = await fetch(`${import.meta.env.VITE_API_URL}/flights/${flightId}/occupied-seats`);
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
      setSelectedSeats(selectedSeats.filter(s => s !== seat));
    } else {
      if (selectedSeats.length < passengerCount) {
        setSelectedSeats([...selectedSeats, seat]);
      } else {
        setToast({ message: `You can only select ${passengerCount} seat(s)`, type: 'error' });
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
      setToast({ message: `Please select ${passengerCount} seat(s)`, type: 'error' });
      return false;
    }

    for (let i = 0; i < passengers.length; i++) {
      if (!passengers[i].name || !passengers[i].email || !passengers[i].phone) {
        setToast({ message: `Please fill in all information for Passenger ${i + 1}`, type: 'error' });
        return false;
      }
    }
    return true;
  };

  const getBasePrice = () => {
    if (!flight) return 0;
    if (seatClass === 'business') return flight.businessPrice || flight.price * 1.5;
    if (seatClass === 'first') return flight.firstClassPrice || flight.price * 2.5;
    return flight.economyPrice || flight.price;
  };

  const baseTotal = getBasePrice() * passengerCount;
  const finalTotal = Math.max(0, baseTotal - discountAmount);

  const handleApplyDiscount = async () => {
    if (!discountCode) return;
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/payments/validate-discount`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: discountCode, amount: baseTotal })
      });
      const data = await response.json();
      if (data.valid) {
        setDiscountAmount(data.discountAmount);
        setToast({ message: `Discount applied: $${data.discountAmount}`, type: 'success' });
      } else {
        setToast({ message: 'Invalid or expired discount code', type: 'error' });
        setDiscountAmount(0);
      }
    } catch (error) {
      console.error('Error validating discount:', error);
    }
  };

  const handleBooking = async () => {
    if (!validateBooking()) return;
    if (bookingStep === 1) {
        setBookingStep(2);
        return;
    }
    
    if (!cardNumber || cardNumber.length < 16) {
        setToast({ message: 'Please enter a valid card number', type: 'error' });
        return;
    }

    setBooking(true);
    try {
      const now = new Date();
      const bookingDate = now.toISOString().slice(0, 19);

      // 1. Create Bookings
      const bookings = selectedSeats.map((seat, index) => ({
        userId: user.id,
        flightId: flightId,
        passengerName: passengers[index].name,
        passengerEmail: passengers[index].email,
        passengerPhone: passengers[index].phone,
        seatNumber: seat,
        status: 'confirmed',
        totalPrice: getBasePrice(), // Per ticket price
        bookingDate: bookingDate,
        paymentStatus: 'pending',
        discountCode: index === 0 ? discountCode : null, // Apply to first booking for tracking
        discountAmount: index === 0 ? discountAmount : 0
      }));

      const bookingResponse = await fetch(`${import.meta.env.VITE_API_URL}/bookings/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookings),
      });

      if (!bookingResponse.ok) {
        throw new Error('Booking failed');
      }

      const bookingResult = await bookingResponse.json();
      
      // 2. Process Payment
      const firstBookingId = bookingResult.bookingIds[0];
      
      const paymentResponse = await fetch(`${import.meta.env.VITE_API_URL}/payments/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            bookingId: firstBookingId,
            paymentMethod: paymentMethod,
            amount: finalTotal,
            cardLastFour: cardNumber.slice(-4),
            discountCode: discountCode
        })
      });
      
      const paymentResult = await paymentResponse.json();
      
      if (paymentResponse.ok && paymentResult.paymentStatus === 'completed') {
          setToast({ message: 'Booking & Payment Successful!', type: 'success' });
          navigate('/my-bookings');
      } else {
          setToast({ message: 'Payment failed. Please retry from My Bookings.', type: 'error' });
          navigate('/my-bookings');
      }

    } catch (error) {
      console.error('Error booking:', error);
      setToast({ message: 'Booking failed. Please try again.', type: 'error' });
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
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Class Selection */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Travel Class</h2>
                <div className="flex space-x-4">
                    {['economy', 'business', 'first'].map(cls => (
                        <button
                            key={cls}
                            onClick={() => setSeatClass(cls)}
                            className={`px-4 py-2 rounded-lg border capitalize ${
                                seatClass === cls 
                                ? 'bg-blue-600 text-white border-blue-600' 
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                            }`}
                        >
                            {cls}
                        </button>
                    ))}
                </div>
              </div>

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
                      setSelectedSeats([]);
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {[1, 2, 3, 4, 5, 6].map(num => (
                      <option key={num} value={num}>{num} Passenger{num > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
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
              </div>

              {/* Passenger Information */}
              {passengers.map((passenger, index) => (
                <div key={index} className="bg-white rounded-lg border border-gray-200 p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    Passenger {index + 1} Information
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

            {/* Right Column - Booking Summary & Payment */}
            <div className="space-y-6">
              <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Booking Summary</h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Flight</span>
                    <span className="font-medium">{flight.flightNumber}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Class</span>
                    <span className="font-medium capitalize">{seatClass}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Passengers</span>
                    <span className="font-medium">{passengerCount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Base Price</span>
                    <span className="font-medium">${baseTotal.toFixed(2)}</span>
                  </div>
                  {discountAmount > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>Discount</span>
                        <span>-${discountAmount.toFixed(2)}</span>
                      </div>
                  )}
                </div>

                <div className="border-t border-gray-200 pt-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total Price</span>
                    <span className="text-2xl font-bold text-blue-600">${finalTotal.toFixed(2)}</span>
                  </div>
                </div>
                
                {/* Discount Code */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Discount Code</label>
                    <div className="flex space-x-2">
                        <input 
                            type="text" 
                            value={discountCode}
                            onChange={(e) => setDiscountCode(e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                            placeholder="Enter code"
                        />
                        <button 
                            onClick={handleApplyDiscount}
                            className="px-3 py-2 bg-gray-800 text-white text-sm rounded-lg hover:bg-gray-900"
                        >
                            Apply
                        </button>
                    </div>
                </div>
                
                {/* Payment Section - Only show if Step 2 */}
                {bookingStep === 2 && (
                    <div className="border-t border-gray-200 pt-4 mb-6 animate-fade-in">
                        <h3 className="text-md font-semibold mb-3">Payment Details</h3>
                        <div className="space-y-3">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Payment Method</label>
                                <select 
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                >
                                    <option value="credit_card">Credit Card</option>
                                    <option value="debit_card">Debit Card</option>
                                    <option value="mobile_wallet">Mobile Wallet</option>
                                    <option value="bank_transfer">Bank Transfer</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Card Number</label>
                                <input 
                                    type="text" 
                                    value={cardNumber}
                                    onChange={(e) => setCardNumber(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                    placeholder="0000 0000 0000 0000"
                                    maxLength={19}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">Expiry</label>
                                    <input type="text" placeholder="MM/YY" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">CVC</label>
                                    <input type="text" placeholder="123" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <button
                  onClick={handleBooking}
                  disabled={selectedSeats.length !== passengerCount || booking}
                  className="w-full py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {booking ? 'Processing...' : bookingStep === 1 ? 'Proceed to Payment' : `Pay $${finalTotal.toFixed(2)}`}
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