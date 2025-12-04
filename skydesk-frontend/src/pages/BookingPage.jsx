import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plane, Users, CreditCard, Check, X, ArrowRight, ArrowLeft, Info } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Select from '../components/ui/Select';
import toast from 'react-hot-toast';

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
  const [bookingStep, setBookingStep] = useState(1); // 1: Seats, 2: Details, 3: Payment

  useEffect(() => {
    fetchFlightDetails();
    fetchOccupiedSeats();
  }, [flightId]);

  useEffect(() => {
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
    const rows = 20;
    const seatsPerRow = 6;
    const seats = [];
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

    for (let row = 1; row <= rows; row++) {
      const rowSeats = [];
      for (let i = 0; i < seatsPerRow; i++) {
        const seatNumber = `${row}${letters[i]}`;
        rowSeats.push(seatNumber);
      }
      seats.push(rowSeats);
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
        toast.error(`You can only select ${passengerCount} seat(s)`);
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
      toast.error(`Please select ${passengerCount} seat(s)`);
      return false;
    }

    for (let i = 0; i < passengers.length; i++) {
      if (!passengers[i].name || !passengers[i].email || !passengers[i].phone) {
        toast.error(`Please fill in all information for Passenger ${i + 1}`);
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
        toast.success(`Discount applied: $${data.discountAmount}`);
      } else {
        toast.error('Invalid or expired discount code');
        setDiscountAmount(0);
      }
    } catch (error) {
      console.error('Error validating discount:', error);
    }
  };

  const handleBooking = async () => {
    if (bookingStep === 1) {
      if (selectedSeats.length !== passengerCount) {
        toast.error(`Please select ${passengerCount} seat(s)`);
        return;
      }
      setBookingStep(2);
      return;
    }

    if (bookingStep === 2) {
      if (!validateBooking()) return;
      setBookingStep(3);
      return;
    }
    
    if (!cardNumber || cardNumber.length < 16) {
      toast.error('Please enter a valid card number');
      return;
    }

    setBooking(true);
    try {
      const now = new Date();
      const bookingDate = now.toISOString().slice(0, 19);

      const bookings = selectedSeats.map((seat, index) => ({
        userId: user.id,
        flightId: flightId,
        passengerName: passengers[index].name,
        passengerEmail: passengers[index].email,
        passengerPhone: passengers[index].phone,
        seatNumber: seat,
        status: 'confirmed',
        totalPrice: getBasePrice(),
        bookingDate: bookingDate,
        paymentStatus: 'pending',
        discountCode: index === 0 ? discountCode : null,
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
        toast.success('Booking & Payment Successful!');
        navigate('/my-bookings');
      } else {
        toast.error('Payment failed. Please retry from My Bookings.');
        navigate('/my-bookings');
      }

    } catch (error) {
      console.error('Error booking:', error);
      toast.error('Booking failed. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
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
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Book Your Flight</h1>
              <p className="text-gray-600 mt-1 flex items-center gap-2">
                <Plane className="w-4 h-4" />
                {flight.origin} → {flight.destination} • {flight.flightNumber}
              </p>
            </div>
            {/* Progress Steps */}
            <div className="flex items-center gap-4">
              {[
                { num: 1, label: 'Select Seats' },
                { num: 2, label: 'Passenger Info' },
                { num: 3, label: 'Payment' }
              ].map((step, idx) => (
                <div key={step.num} className="flex items-center">
                  <div className={`flex items-center gap-2 ${bookingStep >= step.num ? 'text-blue-500' : 'text-gray-400'}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                      bookingStep > step.num 
                        ? 'bg-blue-500 text-white' 
                        : bookingStep === step.num 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-gray-200 text-gray-600'
                    }`}>
                      {bookingStep > step.num ? <Check className="w-4 h-4" /> : step.num}
                    </div>
                    <span className="text-sm font-medium hidden md:block">{step.label}</span>
                  </div>
                  {idx < 2 && <div className={`w-12 h-0.5 mx-2 ${bookingStep > step.num ? 'bg-blue-500' : 'bg-gray-300'}`} />}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Step 1: Seat Selection */}
              {bookingStep === 1 && (
                <>
                  {/* Class & Passengers */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Travel Class</h3>
                      <div className="space-y-3">
                        {[
                          { value: 'economy', label: 'Economy', price: flight.economyPrice || flight.price },
                          { value: 'business', label: 'Business', price: flight.businessPrice || flight.price * 1.5 },
                          { value: 'first', label: 'First Class', price: flight.firstClassPrice || flight.price * 2.5 }
                        ].map(cls => (
                          <button
                            key={cls.value}
                            onClick={() => setSeatClass(cls.value)}
                            className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                              seatClass === cls.value 
                                ? 'border-blue-500 bg-blue-50' 
                                : 'border-gray-200 hover:border-blue-300'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-semibold text-gray-900">{cls.label}</p>
                                <p className="text-sm text-gray-600">${cls.price.toFixed(2)} per seat</p>
                              </div>
                              {seatClass === cls.value && (
                                <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                                  <Check className="w-3 h-3 text-white" />
                                </div>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Passengers</h3>
                      <div className="space-y-3">
                        {[1, 2, 3, 4, 5, 6].map(num => (
                          <button
                            key={num}
                            onClick={() => {
                              setPassengerCount(num);
                              setSelectedSeats([]);
                            }}
                            className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                              passengerCount === num 
                                ? 'border-blue-500 bg-blue-50' 
                                : 'border-gray-200 hover:border-blue-300'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <Users className="w-5 h-5 text-gray-600" />
                                <span className="font-semibold text-gray-900">{num} Passenger{num > 1 ? 's' : ''}</span>
                              </div>
                              {passengerCount === num && (
                                <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                                  <Check className="w-3 h-3 text-white" />
                                </div>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Airplane Cabin View */}
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Select Your Seats ({selectedSeats.length}/{passengerCount})
                      </h3>
                      <div className="flex items-center gap-4 text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-gray-100 border border-gray-300 rounded"></div>
                          <span className="text-gray-600">Available</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-blue-500 border border-blue-600 rounded"></div>
                          <span className="text-gray-600">Selected</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-gray-400 border border-gray-500 rounded"></div>
                          <span className="text-gray-600">Occupied</span>
                        </div>
                      </div>
                    </div>

                    {/* Airplane Nose */}
                    <div className="flex justify-center mb-4">
                      <div className="w-32 h-12 bg-gradient-to-b from-blue-500 to-blue-400 rounded-t-full flex items-center justify-center">
                        <Plane className="w-6 h-6 text-white" />
                      </div>
                    </div>

                    {/* Seat Map */}
                    <div className="bg-gray-50 rounded-lg p-6 max-h-96 overflow-y-auto">
                      <div className="space-y-2">
                        {generateSeats().map((row, rowIndex) => (
                          <div key={rowIndex} className="flex items-center gap-2">
                            {/* Row Number */}
                            <div className="w-8 text-center text-xs font-semibold text-gray-500">
                              {rowIndex + 1}
                            </div>
                            
                            {/* Left Side Seats (A, B, C) */}
                            <div className="flex gap-1">
                              {row.slice(0, 3).map((seat) => {
                                const isOccupied = occupiedSeats.includes(seat);
                                const isSelected = selectedSeats.includes(seat);
                                return (
                                  <button
                                    key={seat}
                                    onClick={() => handleSeatClick(seat)}
                                    disabled={isOccupied}
                                    className={`w-10 h-10 rounded text-xs font-semibold transition-all ${
                                      isOccupied
                                        ? 'bg-gray-400 border-2 border-gray-500 cursor-not-allowed text-white'
                                        : isSelected
                                        ? 'bg-blue-500 border-2 border-blue-600 text-white shadow-lg'
                                        : 'bg-gray-100 border-2 border-gray-300 hover:bg-blue-50 hover:border-blue-400 text-gray-700'
                                    }`}
                                  >
                                    {seat.slice(-1)}
                                  </button>
                                );
                              })}
                            </div>

                            {/* Aisle */}
                            <div className="w-8"></div>

                            {/* Right Side Seats (D, E, F) */}
                            <div className="flex gap-1">
                              {row.slice(3, 6).map((seat) => {
                                const isOccupied = occupiedSeats.includes(seat);
                                const isSelected = selectedSeats.includes(seat);
                                return (
                                  <button
                                    key={seat}
                                    onClick={() => handleSeatClick(seat)}
                                    disabled={isOccupied}
                                    className={`w-10 h-10 rounded text-xs font-semibold transition-all ${
                                      isOccupied
                                        ? 'bg-gray-400 border-2 border-gray-500 cursor-not-allowed text-white'
                                        : isSelected
                                        ? 'bg-blue-500 border-2 border-blue-600 text-white shadow-lg'
                                        : 'bg-gray-100 border-2 border-gray-300 hover:bg-blue-50 hover:border-blue-400 text-gray-700'
                                    }`}
                                  >
                                    {seat.slice(-1)}
                                  </button>
                                );
                              })}
                            </div>

                            {/* Row Number (Right) */}
                            <div className="w-8 text-center text-xs font-semibold text-gray-500">
                              {rowIndex + 1}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Selected Seats Display */}
                    {selectedSeats.length > 0 && (
                      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-sm font-semibold text-blue-900 mb-2">Selected Seats:</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedSeats.map(seat => (
                            <span key={seat} className="px-3 py-1 bg-blue-500 text-white rounded-full text-sm font-semibold">
                              {seat}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* Step 2: Passenger Information */}
              {bookingStep === 2 && (
                <div className="space-y-4">
                  {passengers.map((passenger, index) => (
                    <div key={index} className="bg-white rounded-lg border border-gray-200 p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                          {index + 1}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">Passenger {index + 1}</h3>
                          <p className="text-sm text-gray-600">Seat: {selectedSeats[index]}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                          <input
                            type="text"
                            value={passenger.name}
                            onChange={(e) => handlePassengerInfoChange(index, 'name', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="John Doe"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                          <input
                            type="email"
                            value={passenger.email}
                            onChange={(e) => handlePassengerInfoChange(index, 'email', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="john@example.com"
                            required
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                          <input
                            type="tel"
                            value={passenger.phone}
                            onChange={(e) => handlePassengerInfoChange(index, 'phone', e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="+1 (555) 000-0000"
                            required
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Step 3: Payment */}
              {bookingStep === 3 && (
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">Payment Information</h3>
                  <div className="space-y-4">
                    <div>
                      <Select
                        label="Payment Method"
                        value={paymentMethod}
                        onChange={setPaymentMethod}
                        options={[
                          { value: 'credit_card', label: 'Credit Card' },
                          { value: 'debit_card', label: 'Debit Card' },
                          { value: 'mobile_wallet', label: 'Mobile Wallet' },
                          { value: 'bank_transfer', label: 'Bank Transfer' }
                        ]}
                        icon={CreditCard}
                      />
                    </div>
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
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                        <input 
                          type="text" 
                          placeholder="MM/YY" 
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                        <input 
                          type="text" 
                          placeholder="123" 
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          maxLength={3}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Booking Summary Sidebar */}
            <div className="space-y-6">
              <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Summary</h3>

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
                  {selectedSeats.length > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Seats</span>
                      <span className="font-medium">{selectedSeats.join(', ')}</span>
                    </div>
                  )}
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
                    <span className="text-2xl font-bold text-blue-500">${finalTotal.toFixed(2)}</span>
                  </div>
                </div>
                
                {/* Discount Code */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Discount Code</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={discountCode}
                      onChange={(e) => setDiscountCode(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter code"
                    />
                    <button 
                      onClick={handleApplyDiscount}
                      className="px-4 py-2 bg-gray-800 text-white text-sm rounded-lg hover:bg-gray-900 transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  {bookingStep > 1 && (
                    <button
                      onClick={() => setBookingStep(bookingStep - 1)}
                      className="w-full py-3 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back
                    </button>
                  )}
                  <button
                    onClick={handleBooking}
                    disabled={booking || (bookingStep === 1 && selectedSeats.length !== passengerCount)}
                    className="w-full py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {booking ? (
                      'Processing...'
                    ) : bookingStep === 1 ? (
                      <>Continue <ArrowRight className="w-4 h-4" /></>
                    ) : bookingStep === 2 ? (
                      <>Continue <ArrowRight className="w-4 h-4" /></>
                    ) : (
                      <>Pay ${finalTotal.toFixed(2)} <CreditCard className="w-4 h-4" /></>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
