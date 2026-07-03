import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getActivities, createActivity, updateActivity, deleteActivity } from '../../services/activityService.js';
import { deleteTrip } from '../../services/tripService.js';
import { useTripContext } from '../../context/TripContext.jsx';
import Modal from '../common/Modal.jsx';

// Safely parse a date that may be 'YYYY-MM-DD' or a full ISO timestamp
const parseDate = (dateString) => {
  if (!dateString) return new Date();
  // If it already has timezone/time info, parse directly
  if (dateString.includes('T') || dateString.includes('Z')) return new Date(dateString);
  // Plain date string — append local midnight to avoid UTC shift
  return new Date(dateString + 'T00:00:00');
};

const formatDate = (dateString) =>
  parseDate(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const formatYear = (dateString) => parseDate(dateString).getFullYear();

const formatCurrency = (amount) => {
  const currency = localStorage.getItem('currency') || 'USD';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: 0 }).format(amount || 0);
};

// Activity Form Modal
const ActivityModal = ({ tripId, activity, onSave, onClose }) => {
  const isEditing = !!activity;
  const [formData, setFormData] = useState({
    date: activity?.date || new Date().toISOString().split('T')[0],
    time: activity?.time?.substring(0, 5) || '09:00',
    title: activity?.title || '',
    description: activity?.description || '',
    cost: activity?.cost ? parseFloat(activity.cost).toFixed(2) : '0',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) { setError('Title is required'); return; }
    setLoading(true);
    setError('');
    try {
      const data = {
        date: formData.date,
        time: formData.time.length === 5 ? `${formData.time}:00` : formData.time,
        title: formData.title.trim(),
        description: formData.description.trim() || null,
        cost: parseFloat(formData.cost) || 0,
      };
      if (isEditing) {
        await updateActivity(activity.id, data);
      } else {
        await createActivity(tripId, data);
      }
      onSave();
    } catch (err) {
      setError(err.error?.message || 'Failed to save activity');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title={isEditing ? 'Edit Activity' : 'Add Activity'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="p-3 text-sm text-brand-accent bg-brand-accent/10 rounded-lg border border-brand-accent/20">{error}</div>}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-brand-primary mb-1">Date</label>
            <input type="date" name="date" value={formData.date} onChange={handleChange} required className="input-premium" />
          </div>
          <div>
            <label className="block text-sm font-medium text-brand-primary mb-1">Time</label>
            <input type="time" name="time" value={formData.time} onChange={handleChange} required className="input-premium" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-brand-primary mb-1">Activity Title</label>
          <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="e.g., Visit Eiffel Tower" className="input-premium" />
        </div>
        <div>
          <label className="block text-sm font-medium text-brand-primary mb-1">Description <span className="text-brand-secondary">(optional)</span></label>
          <textarea name="description" value={formData.description} onChange={handleChange} rows="2" placeholder="Add details..." className="input-premium resize-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-brand-primary mb-1">Cost <span className="text-brand-secondary">(optional)</span></label>
          <input type="number" name="cost" value={formData.cost} onChange={handleChange} min="0" step="0.01" placeholder="0" className="input-premium" />
        </div>
        <div className="pt-4 flex justify-end gap-3 border-t border-brand-border mt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-brand-secondary font-medium hover:text-brand-primary transition-colors" disabled={loading}>Cancel</button>
          <button type="submit" className="btn-premium" disabled={loading}>{loading ? 'Saving...' : isEditing ? 'Update' : 'Add Activity'}</button>
        </div>
      </form>
    </Modal>
  );
};

// Single Activity Row
const ActivityRow = ({ activity, onEdit, onDelete }) => (
  <motion.div
    initial={{ opacity: 0, x: -10 }}
    animate={{ opacity: 1, x: 0 }}
    className="flex items-start gap-4 p-4 rounded-xl bg-brand-bg hover:bg-brand-border/20 transition-colors group"
  >
    <div className="flex flex-col items-center min-w-[52px] text-center">
      <span className="text-xs font-semibold text-brand-accent uppercase tracking-wide">
        {parseDate(activity.date).toLocaleDateString('en-US', { month: 'short' })}
      </span>
      <span className="text-2xl font-display font-bold text-brand-primary">
        {parseDate(activity.date).getDate()}
      </span>
      <span className="text-xs text-brand-secondary">{activity.time?.substring(0, 5)}</span>
    </div>
    <div className="flex-1 min-w-0">
      <p className="font-semibold text-brand-primary truncate">{activity.title}</p>
      {activity.description && <p className="text-sm text-brand-secondary mt-0.5 line-clamp-2">{activity.description}</p>}
    </div>
    <div className="flex items-center gap-3 shrink-0">
      {activity.cost > 0 && (
        <span className="text-sm font-medium text-brand-primary">{formatCurrency(activity.cost)}</span>
      )}
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => onEdit(activity)} className="p-1.5 text-brand-secondary hover:text-brand-primary rounded-md hover:bg-brand-border/50 transition-colors" title="Edit">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
        </button>
        <button onClick={() => onDelete(activity.id)} className="p-1.5 text-brand-secondary hover:text-brand-accent rounded-md hover:bg-brand-accent/10 transition-colors" title="Delete">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
        </button>
      </div>
    </div>
  </motion.div>
);

// Main TripCard component
const TripCard = ({ trip }) => {
  const { fetchTrips, setActiveTrip } = useTripContext();
  const [activities, setActivities] = useState([]);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [activityError, setActivityError] = useState('');
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [deletingTripConfirm, setDeletingTripConfirm] = useState(false);
  const [deletingTrip, setDeletingTrip] = useState(false);
  const [activeTab, setActiveTab] = useState('itinerary');

  const loadActivities = useCallback(async () => {
    try {
      setLoadingActivities(true);
      setActivityError('');
      const response = await getActivities(trip.id);
      setActivities(response.data?.activities || []);
    } catch (err) {
      setActivityError('Could not load activities.');
    } finally {
      setLoadingActivities(false);
    }
  }, [trip.id]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const handleActivitySaved = () => {
    setShowActivityModal(false);
    setEditingActivity(null);
    loadActivities();
  };

  const handleEditActivity = (activity) => {
    setEditingActivity(activity);
    setShowActivityModal(true);
  };

  const handleDeleteActivity = async (activityId) => {
    try {
      await deleteActivity(activityId);
      loadActivities();
    } catch {
      setActivityError('Failed to delete activity.');
    }
  };

  const handleDeleteTrip = async () => {
    setDeletingTrip(true);
    try {
      await deleteTrip(trip.id);
      setActiveTrip(null);
      fetchTrips();
    } catch {
      setDeletingTripConfirm(false);
      setDeletingTrip(false);
    }
  };

  const totalCost = activities.reduce((sum, a) => sum + parseFloat(a.cost || 0), 0);
  const tripStart = parseDate(trip.start_date);
  const tripEnd = parseDate(trip.end_date);
  const tripDays = Math.max(1, Math.round((tripEnd - tripStart) / (1000 * 60 * 60 * 24)));
  const today = new Date();
  const isUpcoming = tripStart >= today;

  // Group activities by YYYY-MM-DD (strip time portion if present)
  const grouped = activities.reduce((acc, a) => {
    const key = a.date ? a.date.split('T')[0] : 'unknown';
    if (!acc[key]) acc[key] = [];
    acc[key].push(a);
    return acc;
  }, {});
  const sortedDays = Object.keys(grouped).filter(k => k !== 'unknown').sort();

  return (
    <motion.div
      key={trip.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="h-full flex flex-col"
    >
      {/* Hero Header */}
      <div className="relative h-52 w-full bg-slate-800 shrink-0 overflow-hidden">
        <img
          src={`https://images.unsplash.com/photo-1506929562872-bb421503ef21?q=80&w=1600&auto=format&fit=crop`}
          alt={trip.destination}
          className="w-full h-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/95 via-slate-900/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 flex justify-between items-end">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${isUpcoming ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-500/30 text-slate-300'}`}>
                {isUpcoming ? '✈ Upcoming' : '✓ Past'}
              </span>
            </div>
            <h2 className="text-3xl font-display font-bold text-white drop-shadow">{trip.title}</h2>
            <p className="text-white/80 flex items-center gap-1.5 mt-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              {trip.destination} · {formatDate(trip.start_date)} – {formatDate(trip.end_date)}, {formatYear(trip.start_date)} · {tripDays} days
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowActivityModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-brand-accent text-white text-sm font-semibold rounded-lg hover:bg-brand-accent/90 transition-colors shadow"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
              Add Activity
            </button>
            <button
              onClick={() => setDeletingTripConfirm(true)}
              className="p-2 text-white/60 hover:text-brand-accent hover:bg-white/10 rounded-lg transition-colors"
              title="Delete trip"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 divide-x divide-brand-border border-b border-brand-border bg-brand-surface shrink-0">
        {[
          { label: 'Activities', value: activities.length },
          { label: 'Total Budget', value: formatCurrency(totalCost) },
          { label: 'Days', value: tripDays },
        ].map(({ label, value }) => (
          <div key={label} className="p-4 text-center">
            <p className="text-xl font-display font-bold text-brand-primary">{value}</p>
            <p className="text-xs text-brand-secondary uppercase tracking-wider mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-brand-border bg-brand-surface shrink-0">
        {['itinerary', 'budget'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${
              activeTab === tab
                ? 'border-brand-accent text-brand-primary'
                : 'border-transparent text-brand-secondary hover:text-brand-primary'
            }`}
          >
            {tab === 'itinerary' ? '🗓 Itinerary' : '💰 Budget'}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto bg-brand-surface p-6">
        {activeTab === 'itinerary' && (
          <div>
            {loadingActivities ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <div key={i} className="h-16 bg-brand-border/30 rounded-xl animate-pulse" />)}
              </div>
            ) : activityError ? (
              <div className="text-center py-8 text-brand-accent text-sm">{activityError}</div>
            ) : activities.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 rounded-full bg-brand-accent/10 flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-brand-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </div>
                <h3 className="font-semibold text-brand-primary mb-1">No activities yet</h3>
                <p className="text-sm text-brand-secondary mb-4">Add flights, hotels, restaurants, and sightseeing to your itinerary.</p>
                <button onClick={() => setShowActivityModal(true)} className="btn-premium">
                  + Add First Activity
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {sortedDays.map(day => (
                  <div key={day}>
                    <h4 className="text-xs font-bold text-brand-secondary uppercase tracking-widest mb-3 px-1">
                      {parseDate(day).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                    </h4>
                    <div className="space-y-2">
                      {grouped[day].sort((a, b) => a.time.localeCompare(b.time)).map(activity => (
                        <ActivityRow
                          key={activity.id}
                          activity={activity}
                          onEdit={handleEditActivity}
                          onDelete={handleDeleteActivity}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'budget' && (
          <div>
            {activities.length === 0 ? (
              <div className="text-center py-12 text-brand-secondary text-sm">
                No activities with costs yet. Add activities to track your budget.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="card-premium p-5 text-center">
                    <p className="text-2xl font-display font-bold text-brand-accent">{formatCurrency(totalCost)}</p>
                    <p className="text-xs text-brand-secondary uppercase tracking-wider mt-1">Total Estimated Cost</p>
                  </div>
                  <div className="card-premium p-5 text-center">
                    <p className="text-2xl font-display font-bold text-brand-primary">
                      {formatCurrency(tripDays > 0 ? totalCost / tripDays : 0)}
                    </p>
                    <p className="text-xs text-brand-secondary uppercase tracking-wider mt-1">Per Day Average</p>
                  </div>
                </div>
                <h4 className="text-xs font-bold text-brand-secondary uppercase tracking-widest mb-2">Cost Breakdown</h4>
                {activities
                  .filter(a => parseFloat(a.cost || 0) > 0)
                  .sort((a, b) => parseFloat(b.cost) - parseFloat(a.cost))
                  .map(activity => (
                    <div key={activity.id} className="flex justify-between items-center py-3 border-b border-brand-border/50 last:border-0">
                      <div>
                        <p className="font-medium text-brand-primary text-sm">{activity.title}</p>
                        <p className="text-xs text-brand-secondary">{formatDate(activity.date)}</p>
                      </div>
                      <span className="font-semibold text-brand-primary">{formatCurrency(activity.cost)}</span>
                    </div>
                  ))
                }
              </div>
            )}
          </div>
        )}
      </div>

      {/* Activity Modal */}
      {showActivityModal && (
        <ActivityModal
          tripId={trip.id}
          activity={editingActivity}
          onSave={handleActivitySaved}
          onClose={() => { setShowActivityModal(false); setEditingActivity(null); }}
        />
      )}

      {/* Delete Trip Confirmation Modal */}
      {deletingTripConfirm && (
        <Modal isOpen onClose={() => setDeletingTripConfirm(false)} title="Delete Journey">
          <div className="space-y-4">
            <p className="text-brand-secondary">Are you sure you want to permanently delete <span className="font-semibold text-brand-primary">"{trip.title}"</span>? All activities will also be deleted. This cannot be undone.</p>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setDeletingTripConfirm(false)} className="px-4 py-2 text-brand-secondary font-medium hover:text-brand-primary transition-colors" disabled={deletingTrip}>Cancel</button>
              <button onClick={handleDeleteTrip} className="px-4 py-2 bg-brand-accent text-white font-semibold rounded-lg hover:bg-brand-accent/90 transition-colors" disabled={deletingTrip}>
                {deletingTrip ? 'Deleting...' : 'Delete Journey'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </motion.div>
  );
};

export default TripCard;
