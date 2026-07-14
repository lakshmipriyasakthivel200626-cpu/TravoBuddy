import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Calendar, 
  Compass, 
  DollarSign, 
  MapPin, 
  Plus, 
  Edit2, 
  Trash2, 
  X, 
  FileText,
  AlertTriangle
} from 'lucide-react';

const Trips = () => {
  const { token } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit'
  const [selectedTrip, setSelectedTrip] = useState(null);
  
  // Delete confirm states
  const [tripToDelete, setTripToDelete] = useState(null);

  // Form states
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [budget, setBudget] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchTrips();
  }, [token]);

  const fetchTrips = async () => {
    try {
      const res = await fetch('/api/trips', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setTrips(data);
      } else {
        setError('Failed to load trips.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection error loading trips.');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setModalMode('create');
    setDestination('');
    setStartDate('');
    setEndDate('');
    setBudget('');
    setNotes('');
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (trip) => {
    setModalMode('edit');
    setSelectedTrip(trip);
    setDestination(trip.destination);
    setStartDate(trip.start_date);
    setEndDate(trip.end_date);
    setBudget(trip.budget.toString());
    setNotes(trip.notes || '');
    setError('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!destination.trim() || !startDate || !endDate) {
      return setError('Destination, start date, and end date are required.');
    }

    if (new Date(startDate) > new Date(endDate)) {
      return setError('Start date must be before or equal to the end date.');
    }

    const tripData = {
      destination: destination.trim(),
      start_date: startDate,
      end_date: endDate,
      budget: parseFloat(budget) || 0,
      notes: notes.trim()
    };

    try {
      let url = '/api/trips';
      let method = 'POST';

      if (modalMode === 'edit') {
        url = `/api/trips/${selectedTrip.id}`;
        method = 'PUT';
      }

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(tripData)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to save trip.');
      }

      if (modalMode === 'create') {
        setTrips([...trips, data]);
      } else {
        setTrips(trips.map(t => (t.id === selectedTrip.id ? data : t)));
      }

      setIsModalOpen(false);
    } catch (err) {
      setError(err.message || 'Error occurred while saving trip.');
    }
  };

  const handleDeleteTrip = async () => {
    if (!tripToDelete) return;
    try {
      const res = await fetch(`/api/trips/${tripToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.ok) {
        setTrips(trips.filter(t => t.id !== tripToDelete.id));
        setTripToDelete(null);
      } else {
        const data = await res.json();
        alert(data.message || 'Could not delete trip.');
      }
    } catch (err) {
      console.error(err);
      alert('Network failure deleting trip.');
    }
  };

  if (loading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-3">
        <div className="h-10 w-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm text-slate-400">Loading your itineraries...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">Your Trips</h2>
          <p className="text-xs text-slate-400">Manage and customize your travel itineraries</p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold tracking-wide shadow-md shadow-indigo-600/15 transition-all"
        >
          <Plus className="h-4.5 w-4.5" />
          Add Trip
        </button>
      </div>

      {/* Trips list grid */}
      {trips.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center flex flex-col items-center max-w-xl mx-auto mt-8">
          <div className="p-4 bg-indigo-600/10 rounded-full text-indigo-400 mb-4">
            <Compass className="h-8 w-8" />
          </div>
          <h3 className="text-base font-bold text-white mb-1.5">No itineraries found</h3>
          <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
            Ready to set off on a new voyage? Create an itinerary to organize dates, budgets, and flight details.
          </p>
          <button
            onClick={openCreateModal}
            className="mt-5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-indigo-600/10"
          >
            Create Your First Trip
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map((trip) => {
            const expTotal = (trip.expenses || []).reduce((sum, item) => sum + item.amount, 0);
            
            return (
              <div 
                key={trip.id} 
                className="glass-panel rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between glass-card-hover"
              >
                <div className="space-y-4">
                  {/* Title Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-indigo-600/20 rounded-xl text-indigo-400 border border-indigo-500/10">
                        <MapPin className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-white leading-tight">{trip.destination}</h4>
                        <p className="text-[10px] text-slate-500 mt-0.5">ID: TB-{trip.id}</p>
                      </div>
                    </div>
                    
                    {/* Action buttons */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openEditModal(trip)}
                        className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-indigo-400 transition-colors"
                        title="Edit Trip"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setTripToDelete(trip)}
                        className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-rose-400 transition-colors"
                        title="Delete Trip"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Dates banner */}
                  <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900/40 border border-slate-850 px-3 py-2 rounded-xl">
                    <Calendar className="h-4 w-4 text-indigo-400" />
                    <span>{trip.start_date}</span>
                    <span className="text-slate-500">•</span>
                    <span>{trip.end_date}</span>
                  </div>

                  {/* Notes snippet */}
                  {trip.notes && (
                    <div className="flex items-start gap-2 text-xs text-slate-400 leading-relaxed bg-slate-900/20 p-2.5 rounded-xl border border-slate-800/40">
                      <FileText className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
                      <p className="line-clamp-2 italic">"{trip.notes}"</p>
                    </div>
                  )}
                </div>

                {/* Budget metrics progress */}
                <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Budget Used</p>
                    <p className="text-sm font-extrabold text-slate-200 mt-0.5">
                      ${expTotal.toLocaleString()} <span className="text-[10px] font-medium text-slate-500">/ ${trip.budget.toLocaleString()}</span>
                    </p>
                  </div>
                  
                  {/* Visual budget meter bar */}
                  <div className="w-24 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${
                        expTotal > trip.budget 
                          ? 'bg-rose-500' 
                          : expTotal > trip.budget * 0.85 
                          ? 'bg-amber-500' 
                          : 'bg-teal-500'
                      }`}
                      style={{ width: `${Math.min(100, trip.budget > 0 ? (expTotal / trip.budget) * 100 : 0)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE & EDIT MODAL OVERLAY */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-lg glass-panel bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-xl font-bold text-white mb-1">
              {modalMode === 'create' ? 'Create Trip' : 'Edit Trip Details'}
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              {modalMode === 'create' ? 'Set up a new vacation roadmap.' : 'Modify trip specifications.'}
            </p>

            {error && (
              <div className="mb-5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Destination</label>
                <div className="relative">
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="e.g. Paris, Tokyo, Hawaii"
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    required
                  />
                  <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all [color-scheme:dark]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all [color-scheme:dark]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Trip Budget ($)</label>
                <div className="relative">
                  <input
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="e.g. 2000"
                    min="0"
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                  />
                  <DollarSign className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Trip Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Flights, packing list, or itinerary comments..."
                  rows="3"
                  className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all resize-none"
                />
              </div>

              <div className="flex gap-3.5 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-200 rounded-xl py-2.5 text-xs font-bold transition-all border border-slate-700/50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-2.5 text-xs font-bold transition-all shadow-md shadow-indigo-600/20"
                >
                  {modalMode === 'create' ? 'Create' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM DIALOG */}
      {tripToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-sm glass-panel bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl text-center">
            <div className="mx-auto w-12 h-12 bg-rose-500/10 rounded-full flex items-center justify-center text-rose-500 mb-4">
              <AlertTriangle className="h-6 w-6" />
            </div>
            
            <h4 className="text-base font-bold text-white mb-1.5">Delete Trip?</h4>
            <p className="text-xs text-slate-400 mb-5 leading-relaxed">
              Are you sure you want to delete this trip to <strong>{tripToDelete.destination}</strong>? This action will permanently remove all logged expenses and notes.
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setTripToDelete(null)}
                className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-200 rounded-xl py-2.5 text-xs font-bold transition-all border border-slate-700/50"
              >
                Keep Trip
              </button>
              <button
                type="button"
                onClick={handleDeleteTrip}
                className="flex-1 bg-rose-600 hover:bg-rose-500 text-white rounded-xl py-2.5 text-xs font-bold transition-all shadow-md shadow-rose-600/20"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Trips;
