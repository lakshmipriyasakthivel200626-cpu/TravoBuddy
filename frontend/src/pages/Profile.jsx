import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Calendar, Edit2, LogOut, CheckCircle, AlertCircle, Save, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const { user, updateUsername, logout } = useAuth();
  const navigate = useNavigate();
  const [newUsername, setNewUsername] = useState(user?.username || '');
  const [editMode, setEditMode] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdateUsername = async (e) => {
    e.preventDefault();
    if (!newUsername.trim()) return;
    if (newUsername.trim() === user?.username) {
      return setEditMode(false);
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await updateUsername(newUsername.trim());
      setSuccess('Username updated successfully!');
      setEditMode(false);
    } catch (err) {
      setError(err.message || 'Could not update username. It might already be in use.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const cancelEdit = () => {
    setNewUsername(user?.username || '');
    setEditMode(false);
    setError('');
  };

  // Convert date format
  const joinedDate = user?.created_at 
    ? new Date(user.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : 'Unknown';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-white tracking-tight">Your Profile</h2>
        <p className="text-xs text-slate-400">View and customize traveler profile settings</p>
      </div>

      <div className="glass-panel rounded-3xl overflow-hidden shadow-2xl relative">
        {/* Visual Header Banner */}
        <div className="h-32 bg-gradient-to-r from-indigo-700 to-purple-800 relative">
          <div className="absolute inset-0 bg-grid-white/[0.04] bg-[size:20px_20px]" />
          <div className="absolute -bottom-10 left-8">
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 border-4 border-slate-950 shadow-xl flex items-center justify-center font-extrabold text-white text-2xl">
              {user?.username?.charAt(0).toUpperCase() || 'T'}
            </div>
          </div>
        </div>

        <div className="pt-16 p-6 sm:p-8 space-y-6">
          {/* Notifications */}
          {success && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle className="h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* User credentials */}
          <div className="space-y-4 pt-2">
            {/* Username block */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/40 border border-slate-850">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-indigo-400 shrink-0" />
                <div>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Username</span>
                  {editMode ? (
                    <form onSubmit={handleUpdateUsername} className="flex items-center gap-2 mt-1">
                      <input
                        type="text"
                        value={newUsername}
                        onChange={(e) => setNewUsername(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-semibold"
                        required
                        minLength={3}
                      />
                      <button
                        type="submit"
                        disabled={loading}
                        className="p-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white transition-all disabled:opacity-50"
                        title="Save Username"
                      >
                        <Save className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-slate-200 transition-all"
                        title="Cancel"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </form>
                  ) : (
                    <span className="text-sm font-bold text-white mt-0.5">{user?.username}</span>
                  )}
                </div>
              </div>

              {!editMode && (
                <button
                  onClick={() => {
                    setEditMode(true);
                    setSuccess('');
                    setError('');
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl transition-all border border-slate-700/40 self-start sm:self-center"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit Name
                </button>
              )}
            </div>

            {/* Email block */}
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-900/40 border border-slate-850">
              <Mail className="h-5 w-5 text-teal-400 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Email Address</span>
                <span className="text-sm font-bold text-slate-200">{user?.email}</span>
              </div>
            </div>

            {/* Joined date block */}
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-slate-900/40 border border-slate-850">
              <Calendar className="h-5 w-5 text-indigo-400 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Date Registered</span>
                <span className="text-sm font-bold text-slate-200">{joinedDate}</span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-4 border-t border-slate-850 flex flex-col sm:flex-row justify-between gap-3">
            <div className="text-xs text-slate-500 self-center">
              Active Member of TravoBuddy
            </div>
            
            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-rose-950/20 hover:bg-rose-950/40 text-rose-400 rounded-xl text-xs font-bold transition-all border border-rose-900/20"
            >
              <LogOut className="h-4.5 w-4.5" />
              Log Out Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
