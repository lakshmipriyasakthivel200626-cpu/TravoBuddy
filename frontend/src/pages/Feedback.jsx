import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, Star, Mail, User, Send, CheckCircle } from 'lucide-react';

const Feedback = () => {
  const { user, token } = useAuth();
  const [name, setName] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [hoverRating, setHoverRating] = useState(0);
  
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      return setError('Please fill in all the required fields.');
    }

    setError('');
    setLoading(true);

    try {
      const headers = {
        'Content-Type': 'application/json'
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          rating,
          message: message.trim()
        })
      });

      const data = await res.json();

      if (res.ok) {
        setSubmitted(true);
        setMessage('');
      } else {
        setError(data.message || 'Could not record feedback. Please check fields.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection failure. Please check if backend is online.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-white tracking-tight">User Feedback</h2>
        <p className="text-xs text-slate-400">Share your experience using TravoBuddy</p>
      </div>

      {submitted ? (
        <div className="glass-panel rounded-3xl p-8 text-center flex flex-col items-center py-12 animate-in fade-in duration-300">
          <div className="p-4 bg-emerald-600/10 rounded-full text-emerald-400 mb-4 border border-emerald-500/15">
            <CheckCircle className="h-10 w-10" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Feedback Recorded</h3>
          <p className="text-xs text-slate-400 max-w-sm leading-relaxed mb-6">
            Thank you for rating us! Your submission has been saved directly to the backend SQLite database.
          </p>
          <button
            onClick={() => setSubmitted(false)}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-bold rounded-xl transition-all border border-slate-700/50"
          >
            Submit Another Feedback
          </button>
        </div>
      ) : (
        <div className="glass-panel rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <h3 className="text-base font-bold text-white mb-6 flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-indigo-400" />
            Submit a Review
          </h3>

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Your Name</label>
                <div className="relative">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-650 focus:outline-none focus:border-indigo-500"
                    required
                  />
                  <User className="absolute left-3 top-3 h-3.5 w-3.5 text-slate-500" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-slate-950/70 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-650 focus:outline-none focus:border-indigo-500"
                    required
                  />
                  <Mail className="absolute left-3 top-3 h-3.5 w-3.5 text-slate-500" />
                </div>
              </div>
            </div>

            {/* Rating Stars Widget */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Rating Scale</label>
              <div className="flex items-center gap-2.5 py-1">
                {[1, 2, 3, 4, 5].map((starNum) => {
                  const active = starNum <= (hoverRating || rating);
                  return (
                    <button
                      key={starNum}
                      type="button"
                      onClick={() => setRating(starNum)}
                      onMouseEnter={() => setHoverRating(starNum)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1 rounded-md text-slate-500 hover:scale-110 active:scale-95 transition-all focus:outline-none"
                    >
                      <Star 
                        className={`h-6 w-6 stroke-[1.8] ${
                          active 
                            ? 'fill-amber-400 text-amber-400' 
                            : 'text-slate-600'
                        }`} 
                      />
                    </button>
                  );
                })}
                <span className="text-xs text-slate-400 ml-2 font-bold uppercase tracking-wider bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  {rating} / 5 Stars
                </span>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What can we improve? Let us know your thoughts about TravoBuddy..."
                rows="4"
                className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-650 focus:outline-none focus:border-indigo-500 resize-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-3 text-xs font-semibold tracking-wide transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              {loading ? 'Submitting feedback...' : 'Send Review'}
              {!loading && <Send className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Feedback;
