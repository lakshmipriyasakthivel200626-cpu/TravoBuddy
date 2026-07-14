import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Wallet, 
  DollarSign, 
  ArrowDownRight, 
  ArrowUpRight, 
  Plus, 
  Trash2, 
  Calendar,
  AlertTriangle,
  FolderOpen,
  PlusCircle,
  Tag
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Budget = () => {
  const { token } = useAuth();
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [loading, setLoading] = useState(true);
  const [formError, setFormError] = useState('');

  // Form states for new expense
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');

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
        if (data.length > 0) {
          setSelectedTripId(data[0].id.toString());
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const activeTrip = trips.find(t => t.id.toString() === selectedTripId);

  // Compute budget sums
  const budget = activeTrip ? activeTrip.budget : 0;
  const expenses = activeTrip ? activeTrip.expenses || [] : [];
  const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
  const remaining = budget - totalSpent;
  const spentPercent = budget > 0 ? (totalSpent / budget) * 100 : 0;

  const handleAddExpense = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!amount || parseFloat(amount) <= 0 || !date) {
      return setFormError('Please enter a valid amount and date.');
    }

    try {
      const res = await fetch(`/api/trips/${selectedTripId}/expenses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          category,
          description: description.trim(),
          amount: parseFloat(amount),
          date
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to add expense.');
      }

      // Update state locally
      setTrips(trips.map(trip => {
        if (trip.id.toString() === selectedTripId) {
          return {
            ...trip,
            expenses: [...(trip.expenses || []), data]
          };
        }
        return trip;
      }));

      // Clear input fields
      setDescription('');
      setAmount('');
      setDate('');
    } catch (err) {
      setFormError(err.message || 'Error occurred while saving expense.');
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    try {
      const res = await fetch(`/api/trips/${selectedTripId}/expenses/${expenseId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.ok) {
        setTrips(trips.map(trip => {
          if (trip.id.toString() === selectedTripId) {
            return {
              ...trip,
              expenses: (trip.expenses || []).filter(e => e.id !== expenseId)
            };
          }
          return trip;
        }));
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to delete expense.');
      }
    } catch (err) {
      console.error(err);
      alert('Network failure deleting expense.');
    }
  };

  if (loading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-3">
        <div className="h-10 w-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm text-slate-400">Loading ledger data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header section with dropdown selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">Budget Tracker</h2>
          <p className="text-xs text-slate-400">Keep check of trip budgets and expenditures</p>
        </div>

        {trips.length > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 font-medium whitespace-nowrap">Selected Trip:</span>
            <select
              value={selectedTripId}
              onChange={(e) => setSelectedTripId(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              {trips.map(trip => (
                <option key={trip.id} value={trip.id}>{trip.destination}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {trips.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center flex flex-col items-center max-w-xl mx-auto mt-8">
          <div className="p-4 bg-teal-600/10 rounded-full text-teal-400 mb-4">
            <Wallet className="h-8 w-8" />
          </div>
          <h3 className="text-base font-bold text-white mb-1.5">No trips available</h3>
          <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
            Budgets are bound to trip plans. Create an itinerary in the Trips section to log items and track balances!
          </p>
          <Link
            to="/trips"
            className="mt-5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all shadow-md"
          >
            Create a Trip
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top balances display */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Total Budget */}
            <div className="glass-panel rounded-2xl p-5 flex items-center justify-between border-l-4 border-l-teal-500">
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">Total Budget</span>
                <p className="text-2xl font-extrabold text-white">${budget.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-teal-500/10 rounded-xl text-teal-400">
                <DollarSign className="h-5 w-5" />
              </div>
            </div>

            {/* Spent */}
            <div className="glass-panel rounded-2xl p-5 flex items-center justify-between border-l-4 border-l-rose-500">
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">Total Spent</span>
                <p className="text-2xl font-extrabold text-white">${totalSpent.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-rose-500/10 rounded-xl text-rose-400">
                <ArrowUpRight className="h-5 w-5" />
              </div>
            </div>

            {/* Remaining */}
            <div className="glass-panel rounded-2xl p-5 flex items-center justify-between border-l-4 border-l-indigo-500">
              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">Remaining</span>
                <p className={`text-2xl font-extrabold ${remaining < 0 ? 'text-rose-400' : 'text-white'}`}>
                  ${remaining.toLocaleString()}
                </p>
              </div>
              <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                <ArrowDownRight className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* Budget progress warnings */}
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 font-medium">Budget consumption status</span>
              <span className="font-extrabold text-slate-200">{spentPercent.toFixed(1)}% used</span>
            </div>
            
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ease-out ${
                  spentPercent > 100 
                    ? 'bg-rose-500' 
                    : spentPercent > 85 
                    ? 'bg-amber-500' 
                    : 'bg-teal-500'
                }`}
                style={{ width: `${Math.min(100, spentPercent)}%` }}
              />
            </div>

            {spentPercent >= 100 ? (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl flex items-center gap-2 mt-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Over-budget warning: You have exceeded the allocated trip limit by ${(totalSpent - budget).toLocaleString()}!</span>
              </div>
            ) : spentPercent >= 85 ? (
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs rounded-xl flex items-center gap-2 mt-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Budget warning: You have used over 85% of your trip funds.</span>
              </div>
            ) : null}
          </div>

          {/* Add expense form & list layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Form */}
            <div className="lg:col-span-4 glass-panel rounded-2xl p-5 self-start">
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                <PlusCircle className="h-5 w-5 text-indigo-400" />
                Log Expense
              </h3>

              {formError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                  {formError}
                </div>
              )}

              <form onSubmit={handleAddExpense} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Food">Food</option>
                    <option value="Transport">Transport</option>
                    <option value="Accommodation">Accommodation</option>
                    <option value="Activities">Activities</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Others">Others</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Amount ($)</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      min="0.01"
                      step="0.01"
                      className="w-full bg-slate-950/70 border border-slate-800 rounded-xl pl-8 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                      required
                    />
                    <DollarSign className="absolute left-2.5 top-3.5 h-3.5 w-3.5 text-slate-500" />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Date</label>
                  <div className="relative">
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 [color-scheme:dark]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Description</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Airport shuttle, Dinner"
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-2.5 text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
                >
                  <Plus className="h-4 w-4" />
                  Log Expense
                </button>
              </form>
            </div>

            {/* List */}
            <div className="lg:col-span-8 glass-panel rounded-2xl p-5 overflow-hidden">
              <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                <FolderOpen className="h-5 w-5 text-indigo-400" />
                Ledger Entries
              </h3>

              {expenses.length === 0 ? (
                <div className="h-60 flex flex-col items-center justify-center text-center p-4">
                  <DollarSign className="h-8 w-8 text-slate-700 mb-2 stroke-[1.2]" />
                  <p className="text-xs font-semibold text-slate-400">No ledger entries logged</p>
                  <p className="text-[10px] text-slate-600 mt-1 max-w-[200px]">Fill the form to write expenses to this trip.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-slate-800 text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                        <th className="pb-3 pl-3">Date</th>
                        <th className="pb-3">Category</th>
                        <th className="pb-3">Description</th>
                        <th className="pb-3 text-right">Amount</th>
                        <th className="pb-3 pr-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850 text-xs">
                      {expenses.map((exp) => (
                        <tr key={exp.id} className="hover:bg-slate-900/30 group transition-colors">
                          <td className="py-3 pl-3 text-slate-400 font-medium whitespace-nowrap">
                            <span className="flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-slate-500" />
                              {exp.date}
                            </span>
                          </td>
                          <td className="py-3">
                            <span className="flex items-center gap-1.5">
                              <Tag className="h-3.5 w-3.5 text-indigo-400" />
                              {exp.category}
                            </span>
                          </td>
                          <td className="py-3 text-slate-200 font-medium max-w-[150px] truncate">
                            {exp.description || <span className="text-slate-600 italic">No description</span>}
                          </td>
                          <td className="py-3 text-right font-bold text-white">
                            ${exp.amount.toFixed(2)}
                          </td>
                          <td className="py-3 pr-3 text-right">
                            <button
                              onClick={() => handleDeleteExpense(exp.id)}
                              className="p-1 rounded text-slate-500 hover:bg-rose-950/20 hover:text-rose-400 transition-colors opacity-80 group-hover:opacity-100"
                              title="Delete Item"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Budget;
