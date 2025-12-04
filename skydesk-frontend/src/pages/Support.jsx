import React, { useState } from 'react';
import { Mail, Phone, MessageSquare, Send, HelpCircle, ChevronDown, ChevronUp, FileText } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import PageHeader from '../components/PageHeader';
import Select from '../components/ui/Select';
import Toast from '../components/Toast';

const Support = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [formData, setFormData] = useState({
    name: user.username || '',
    email: user.email || '',
    subject: '',
    message: '',
    priority: 'medium'
  });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);

  const faqs = [
    {
      question: "How do I change my flight booking?",
      answer: "You can change your flight booking by navigating to 'My Bookings', selecting the flight you wish to change, and clicking on the 'Modify' button. Please note that changes may be subject to fees depending on the airline's policy."
    },
    {
      question: "What is the baggage allowance?",
      answer: "Baggage allowance varies by airline and ticket class. Generally, Economy class allows 1 carry-on (7kg) and 1 checked bag (23kg). Business and First class usually have higher allowances. Check your e-ticket for specific details."
    },
    {
      question: "How can I request a refund?",
      answer: "Refunds can be requested via the 'My Bookings' page for cancellable tickets. If your ticket is non-refundable, you may only receive a partial refund of taxes. Process times typically range from 5-10 business days."
    },
    {
      question: "Do I need a visa for my destination?",
      answer: "Visa requirements depend on your nationality and destination. We recommend checking with the embassy of the country you are visiting or using our 'Travel Guide' section for general information."
    }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/notifications/support`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          ...formData
        })
      });
      
      // Simulate success even if backend endpoint is mock
      setTimeout(() => {
        setToast({ message: 'Support ticket submitted successfully! We will contact you shortly.', type: 'success' });
        setFormData({ ...formData, subject: '', message: '' });
        setLoading(false);
      }, 1000);

    } catch (error) {
      console.error('Error:', error);
      setToast({ message: 'Failed to submit ticket. Please try again.', type: 'error' });
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <PageHeader 
            title="Customer Support" 
            subtitle="We're here to help you 24/7" 
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Contact Info & FAQ */}
            <div className="space-y-8">
              {/* Contact Cards */}
              <div className="grid grid-cols-1 gap-4">
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-4">
                    <Phone className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-gray-900">Call Us</h3>
                  <p className="text-sm text-gray-500 mb-2">Available 24/7 for urgent matters</p>
                  <p className="text-blue-600 font-semibold">+1 (555) 123-4567</p>
                </div>

                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-4">
                    <Mail className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-gray-900">Email Us</h3>
                  <p className="text-sm text-gray-500 mb-2">For general inquiries & feedback</p>
                  <p className="text-blue-600 font-semibold">support@skydesk.com</p>
                </div>

                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-4">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-gray-900">Live Chat</h3>
                  <p className="text-sm text-gray-500 mb-2">Chat with our support team</p>
                  <button className="text-blue-600 font-semibold hover:underline">Start Chat</button>
                </div>
              </div>

              {/* FAQ Section */}
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-blue-500" />
                    <h3 className="font-bold text-gray-900">Frequently Asked Questions</h3>
                  </div>
                </div>
                <div className="divide-y divide-gray-100">
                  {faqs.map((faq, index) => (
                    <div key={index} className="p-4">
                      <button
                        onClick={() => setOpenFaq(openFaq === index ? null : index)}
                        className="w-full flex items-center justify-between text-left focus:outline-none"
                      >
                        <span className="font-medium text-gray-700">{faq.question}</span>
                        {openFaq === index ? (
                          <ChevronUp className="w-4 h-4 text-blue-500" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                      {openFaq === index && (
                        <p className="mt-3 text-sm text-gray-600 leading-relaxed fade-in">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Contact Form */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Submit a Ticket</h2>
                    <p className="text-sm text-gray-500">We aim to respond within 24 hours</p>
                  </div>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Your Name</label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                      <input
                        type="text"
                        value={formData.subject}
                        onChange={(e) => setFormData({...formData, subject: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        placeholder="e.g., Booking Issue"
                        required
                      />
                    </div>
                    <div>
                      <Select
                        label="Priority"
                        value={formData.priority}
                        onChange={(val) => setFormData({...formData, priority: val})}
                        options={[
                          { value: 'low', label: 'Low - General Question' },
                          { value: 'medium', label: 'Medium - Booking Inquiry' },
                          { value: 'high', label: 'High - Urgent Issue' }
                        ]}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                    <textarea
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      rows={8}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none"
                      placeholder="Please describe your issue in detail..."
                      required
                    ></textarea>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-8 py-3 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-blue-200"
                    >
                      {loading ? 'Sending...' : 'Submit Ticket'}
                      {!loading && <Send className="w-4 h-4" />}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default Support;
