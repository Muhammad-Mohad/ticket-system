import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ticket, Clock, CheckCircle2, MessageSquare, Send, AlertCircle, User } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import PageHeader from '../components/PageHeader';
import Toast from '../components/Toast';

const SupportStaffDashboard = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [responses, setResponses] = useState([]);
  const [newResponse, setNewResponse] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!user.id || user.role !== 'support') {
      navigate('/dashboard');
      setToast({ message: 'Access denied. Support staff only.', type: 'error' });
      return;
    }
    fetchAssignedTickets();
  }, []);

  const fetchAssignedTickets = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/support/staff/${user.id}/tickets`);
      if (response.ok) {
        const data = await response.json();
        setTickets(data);
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
    }
  };

  const fetchTicketResponses = async (ticketId) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/support/staff/tickets/${ticketId}/responses`);
      if (response.ok) {
        const data = await response.json();
        setResponses(data);
      }
    } catch (error) {
      console.error('Error fetching responses:', error);
    }
  };

  const handleTicketClick = (ticket) => {
    setSelectedTicket(ticket);
    fetchTicketResponses(ticket.id);
    setResolutionNotes('');
  };

  const handleAddResponse = async () => {
    if (!newResponse.trim()) return;

    setLoading(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/support/staff/tickets/${selectedTicket.id}/responses`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.id,
            message: newResponse,
            isInternal: isInternal
          })
        }
      );

      if (response.ok) {
        setNewResponse('');
        setIsInternal(false);
        fetchTicketResponses(selectedTicket.id);
        setToast({ message: 'Response added successfully', type: 'success' });
      }
    } catch (error) {
      setToast({ message: 'Failed to add response', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleResolveTicket = async () => {
    if (!resolutionNotes.trim()) {
      setToast({ message: 'Please provide resolution notes', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/support/staff/tickets/${selectedTicket.id}/resolve`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            resolvedBy: user.id,
            resolutionNotes: resolutionNotes
          })
        }
      );

      if (response.ok) {
        setToast({ message: 'Ticket resolved successfully!', type: 'success' });
        fetchAssignedTickets();
        setSelectedTicket(null);
        setResolutionNotes('');
      }
    } catch (error) {
      setToast({ message: 'Failed to resolve ticket', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'bg-yellow-100 text-yellow-700';
      case 'in_progress': return 'bg-blue-100 text-blue-700';
      case 'resolved': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700';
      case 'medium': return 'bg-orange-100 text-orange-700';
      case 'low': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <PageHeader 
            title="Support Dashboard" 
            subtitle={`Welcome, ${user.username} - You have ${tickets.filter(t => t.status !== 'resolved').length} active tickets`}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Tickets List */}
            <div className="lg:col-span-1 space-y-4">
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Ticket className="w-5 h-5 text-blue-500" />
                  My Assigned Tickets ({tickets.length})
                </h3>

                {tickets.length === 0 ? (
                  <div className="text-center py-8">
                    <Ticket className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">No tickets assigned yet</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[calc(100vh-300px)] overflow-y-auto">
                    {tickets.map((ticket) => (
                      <button
                        key={ticket.id}
                        onClick={() => handleTicketClick(ticket)}
                        className={`w-full text-left p-4 rounded-lg border transition-all ${
                          selectedTicket?.id === ticket.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold text-gray-900 text-sm">{ticket.subject}</h4>
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${getPriorityColor(ticket.priority)}`}>
                            {ticket.priority}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 mb-2 line-clamp-2">{ticket.message}</p>
                        <div className="flex items-center justify-between">
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(ticket.status)}`}>
                            {ticket.status.replace('_', ' ')}
                          </span>
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(ticket.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Ticket Details & Conversation */}
            <div className="lg:col-span-2">
              {selectedTicket ? (
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  {/* Ticket Header */}
                  <div className="border-b border-gray-200 pb-4 mb-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedTicket.subject}</h2>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <User className="w-4 h-4" />
                          <span>{selectedTicket.name} ({selectedTicket.email})</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(selectedTicket.status)}`}>
                          {selectedTicket.status.replace('_', ' ').toUpperCase()}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getPriorityColor(selectedTicket.priority)}`}>
                          {selectedTicket.priority.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-gray-700">{selectedTicket.message}</p>
                    </div>
                  </div>

                  {/* Conversation */}
                  <div className="mb-4">
                    <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-blue-500" />
                      Conversation
                    </h3>
                    <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
                      {responses.map((response) => (
                        <div
                          key={response.id}
                          className={`p-3 rounded-lg ${
                            response.isInternal
                              ? 'bg-yellow-50 border border-yellow-200'
                              : response.userRole === 'support'
                              ? 'bg-blue-50 border border-blue-200'
                              : 'bg-gray-50 border border-gray-200'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold text-sm text-gray-900">
                              {response.userName} {response.isInternal && '(Internal Note)'}
                            </span>
                            <span className="text-xs text-gray-500">
                              {new Date(response.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700">{response.message}</p>
                        </div>
                      ))}
                    </div>

                    {/* Add Response */}
                    {selectedTicket.status !== 'resolved' && (
                      <div className="space-y-3">
                        <textarea
                          value={newResponse}
                          onChange={(e) => setNewResponse(e.target.value)}
                          placeholder="Type your response..."
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                          rows={3}
                        />
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-2 text-sm text-gray-600">
                            <input
                              type="checkbox"
                              checked={isInternal}
                              onChange={(e) => setIsInternal(e.target.checked)}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            Internal Note (not visible to customer)
                          </label>
                          <button
                            onClick={handleAddResponse}
                            disabled={loading || !newResponse.trim()}
                            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                          >
                            <Send className="w-4 h-4" />
                            Send Response
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Resolve Ticket */}
                  {selectedTicket.status !== 'resolved' && (
                    <div className="border-t border-gray-200 pt-4">
                      <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                        Resolve Ticket
                      </h3>
                      <textarea
                        value={resolutionNotes}
                        onChange={(e) => setResolutionNotes(e.target.value)}
                        placeholder="Enter resolution notes (required)..."
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none mb-3"
                        rows={3}
                      />
                      <button
                        onClick={handleResolveTicket}
                        disabled={loading || !resolutionNotes.trim()}
                        className="w-full px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 font-semibold flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 className="w-5 h-5" />
                        Mark as Resolved
                      </button>
                    </div>
                  )}

                  {selectedTicket.status === 'resolved' && (
                    <div className="border-t border-gray-200 pt-4">
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-center gap-2 text-green-900 font-semibold mb-2">
                          <CheckCircle2 className="w-5 h-5" />
                          Ticket Resolved
                        </div>
                        <p className="text-sm text-green-800">
                          <strong>Resolution Notes:</strong> {selectedTicket.resolutionNotes}
                        </p>
                        <p className="text-xs text-green-700 mt-2">
                          Resolved on {new Date(selectedTicket.resolvedAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                  <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Ticket Selected</h3>
                  <p className="text-gray-600">Select a ticket from the list to view details and respond</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default SupportStaffDashboard;
