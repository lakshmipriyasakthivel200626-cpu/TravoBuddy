import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import DummyWeather from '../components/DummyWeather';
import StaticMap from '../components/StaticMap';
import { 
  Calendar, 
  Compass, 
  DollarSign, 
  TrendingUp, 
  Wallet, 
  MapPin,
  ArrowRight,
  Plus
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user, token } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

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
      }
    } catch (err) {
      console.error('Failed to load trips:', err);
    } finally {
      setLoading(false);
    }
  };

  // Calculations
  const totalTrips = trips.length;
  const totalBudget = trips.reduce((acc, curr) => acc + (curr.budget || 0), 0);
  
  const totalExpenses = trips.reduce((acc, curr) => {
    const tripExpenses = curr.expenses || [];
    return acc + tripExpenses.reduce((sum, item) => sum + (item.amount || 0), 0);
  }, 0);

  const remainingBudget = totalBudget - totalExpenses;

  // Find upcoming trip (starts closest to now or in the future)
  const now = new Date();
  const upcomingTrips = trips.filter(trip => new Date(trip.start_date) >= now);
  const nextTrip = upcomingTrips.length > 0 ? upcomingTrips[0] : (trips.length > 0 ? trips[0] : null);

  // Group expenses by category for SVG chart
  const categoryTotals = {};
  trips.forEach(trip => {
    (trip.expenses || []).forEach(exp => {
      const cat = exp.category || 'Others';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + exp.amount;
    });
  });

  const chartData = Object.keys(categoryTotals).map(cat => ({
    name: cat,
    value: categoryTotals[cat]
  })).sort((a, b) => b.value - a.value);

  const totalChartVal = chartData.reduce((acc, c) => acc + c.value, 0);

  // Colors mapping for category styling
  const categoryColors = {
    Food: '#f59e0b',
    Transport: '#3b82f6',
    Accommodation: '#8b5cf6',
    Activities: '#10b981',
    Shopping: '#ec4899',
    Others: '#64748b'
  };

  const getCategoryColor = (name) => {
    return categoryColors[name] || '#6366f1';
  };

  // SVG Donut helpers
  let accumulatedPercent = 0;
  const donutSlices = chartData.map(item => {
    const percent = totalChartVal > 0 ? (item.value / totalChartVal) * 100 : 0;
    const start = accumulatedPercent;
    accumulatedPercent += percent;
    return {
      name: item.name,
      value: item.value,
      percent,
      start,
      color: getCategoryColor(item.name)
    };
  });

  if (loading) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-3">
        <div className="h-10 w-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm text-slate-400">Assembling dashboard metrics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header welcome banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-indigo-900/40 via-purple-950/20 to-slate-950 border border-indigo-800/20 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:30px_30px]" />
        <div className="absolute top-[-50px] right-[-50px] w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-1 z-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Welcome, <span className="indigo-gradient-text">{user?.username}</span>! 🌍
          </h2>
          <p className="text-slate-400 text-sm">Where are we exploring next? Let's check your stats.</p>
        </div>

        <Link
          to="/trips"
          className="z-10 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold tracking-wide transition-all shadow-md shadow-indigo-600/15 flex items-center justify-center gap-2 group self-start md:self-center"
        >
          <Plus className="h-4 w-4" />
          Plan New Trip
        </Link>
      </div>

      {/* Grid of total metrics cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Trips */}
        <div className="glass-panel rounded-2xl p-5 border-l-4 border-l-indigo-500 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">Total Trips</span>
            <p className="text-2xl font-extrabold text-white">{totalTrips}</p>
          </div>
          <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
            <Compass className="h-5 w-5" />
          </div>
        </div>

        {/* Total Budget */}
        <div className="glass-panel rounded-2xl p-5 border-l-4 border-l-teal-500 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">Total Budgeted</span>
            <p className="text-2xl font-extrabold text-white">${totalBudget.toLocaleString()}</p>
          </div>
          <div className="p-3 bg-teal-500/10 rounded-xl text-teal-400">
            <DollarSign className="h-5 w-5" />
          </div>
        </div>

        {/* Total Expenses */}
        <div className="glass-panel rounded-2xl p-5 border-l-4 border-l-rose-500 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">Total Expenses</span>
            <p className="text-2xl font-extrabold text-white">${totalExpenses.toLocaleString()}</p>
          </div>
          <div className="p-3 bg-rose-500/10 rounded-xl text-rose-400">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>

        {/* Budget Remaining */}
        <div className="glass-panel rounded-2xl p-5 border-l-4 border-l-orange-500 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">Remaining Budget</span>
            <p className="text-2xl font-extrabold text-white">${remainingBudget.toLocaleString()}</p>
          </div>
          <div className="p-3 bg-orange-500/10 rounded-xl text-orange-400">
            <Wallet className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Main dashboard core elements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Next/Upcoming Trip and Budget chart */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Upcoming Trip details */}
          <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
            <h3 className="text-lg font-bold text-slate-100 mb-4 tracking-tight">Active / Upcoming Trip</h3>
            
            {nextTrip ? (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-600/20 rounded-xl text-indigo-400 border border-indigo-500/10">
                      <MapPin className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white">{nextTrip.destination}</h4>
                      <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {nextTrip.start_date} to {nextTrip.end_date}
                      </p>
                    </div>
                  </div>
                  <div className="text-right sm:text-right self-start sm:self-center">
                    <p className="text-xs text-slate-500">Trip Budget</p>
                    <p className="text-lg font-extrabold text-teal-400">${nextTrip.budget.toLocaleString()}</p>
                  </div>
                </div>

                {nextTrip.notes && (
                  <div className="p-4 bg-slate-900/40 rounded-xl border border-slate-850 text-xs">
                    <span className="font-bold text-slate-400 block mb-1">Notes:</span>
                    <p className="text-slate-300 leading-relaxed italic">"{nextTrip.notes}"</p>
                  </div>
                )}

                <div className="flex justify-between items-center text-xs pt-2">
                  <span className="text-slate-400">Budget tracked: {nextTrip.expenses.length} expense items logged</span>
                  <Link 
                    to={`/budget`} 
                    className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 group"
                  >
                    Manage Trip Budget 
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="h-44 flex flex-col items-center justify-center text-center p-4">
                <Compass className="h-10 w-10 text-slate-700 mb-3 stroke-[1.2]" />
                <p className="text-sm font-semibold text-slate-400">No trips planned yet</p>
                <p className="text-xs text-slate-600 mt-1 max-w-[280px]">Add your first vacation destination to unlock active trackers!</p>
                <Link to="/trips" className="mt-4 text-xs font-bold text-indigo-400 hover:text-indigo-300 underline underline-offset-4">
                  Create a Trip
                </Link>
              </div>
            )}
          </div>

          {/* SVG Category breakdown chart */}
          <div className="glass-panel rounded-2xl p-6">
            <h3 className="text-lg font-bold text-slate-100 mb-4 tracking-tight">Expenses by Category</h3>
            
            {totalExpenses > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-8 items-center">
                
                {/* SVG Donut Chart */}
                <div className="sm:col-span-5 flex justify-center">
                  <div className="relative h-44 w-44">
                    <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                      <circle cx="50" cy="50" r="38" fill="transparent" stroke="#1e293b" strokeWidth="12" />
                      {donutSlices.map((slice, idx) => {
                        const dashArray = `${slice.percent} ${100 - slice.percent}`;
                        const dashOffset = 100 - slice.start + 25; // 25 to adjust top alignment
                        
                        // We use strokeDasharray and strokeDashoffset based on standard SVG dash values relative to circle circumference (2 * pi * r = 2 * 3.14 * 38 = ~238.64)
                        const circ = 238.76;
                        const svgDash = (slice.percent / 100) * circ;
                        const svgOffset = circ - ((slice.start / 100) * circ);
                        
                        return (
                          <circle
                            key={idx}
                            cx="50"
                            cy="50"
                            r="38"
                            fill="transparent"
                            stroke={slice.color}
                            strokeWidth="12"
                            strokeDasharray={`${svgDash} ${circ - svgDash}`}
                            strokeDashoffset={svgOffset}
                            strokeLinecap="round"
                            className="transition-all duration-500 ease-out"
                          />
                        );
                      })}
                    </svg>
                    
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Total Spent</span>
                      <span className="text-lg font-extrabold text-white">${totalExpenses.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Categories Table Legend */}
                <div className="sm:col-span-7 space-y-3">
                  {donutSlices.map((slice, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs py-1">
                      <div className="flex items-center gap-2.5">
                        <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: slice.color }} />
                        <span className="font-medium text-slate-300">{slice.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400 font-medium">${slice.value.toLocaleString()}</span>
                        <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-bold">{slice.percent.toFixed(0)}%</span>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            ) : (
              <div className="h-44 flex flex-col items-center justify-center text-center p-4">
                <Wallet className="h-10 w-10 text-slate-700 mb-3 stroke-[1.2]" />
                <p className="text-sm font-semibold text-slate-400 font-sans">No expenses logged yet</p>
                <p className="text-xs text-slate-600 mt-1 max-w-[280px]">Add expense items in the Budget tab to see your category breakdown charts!</p>
              </div>
            )}

          </div>

        </div>

        {/* Location Map and Weather Cards */}
        <div className="lg:col-span-4 space-y-6">
          <DummyWeather defaultDestination={nextTrip?.destination || ''} />
          <StaticMap destination={nextTrip?.destination || ''} />
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
