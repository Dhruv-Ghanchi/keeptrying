import { useTripContext } from '../context/TripContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import EmptyState from '../components/trips/EmptyState.jsx';
import TripForm from '../components/trips/TripForm.jsx';
import TripCard from '../components/trips/TripCard.jsx';
import Loader from '../components/common/Loader.jsx';

const Dashboard = () => {
  const { trips, loading, error, activeTrip, isModalOpen, setIsModalOpen } = useTripContext();
  const { user } = useAuth();

  const handleCreateJourney = () => {
    setIsModalOpen(true);
  };

  const getUpcomingTripsCount = () => {
    const today = new Date();
    return trips.filter(t => new Date(t.start_date) >= today).length;
  };

  if (loading && trips.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-accent"></div>
        <p className="mt-4 text-brand-secondary font-medium">Loading your journeys...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Top Metrics Area */}
      <div className="mb-6 shrink-0">
        <h1 className="text-3xl font-display font-semibold text-brand-primary mb-6">
          {(() => {
            const hour = new Date().getHours();
            if (hour < 12) return 'Good morning';
            if (hour < 18) return 'Good afternoon';
            return 'Good evening';
          })()}
          , {user?.name || user?.preferred_username || user?.full_name || 'Traveler'}
        </h1>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="card-premium p-5">
            <h3 className="text-xs font-semibold text-brand-secondary uppercase tracking-wider mb-1">Total Journeys</h3>
            <p className="text-3xl font-display font-bold text-brand-primary">{trips.length}</p>
          </div>
          <div className="card-premium p-5">
            <h3 className="text-xs font-semibold text-brand-secondary uppercase tracking-wider mb-1">Upcoming</h3>
            <p className="text-3xl font-display font-bold text-brand-accent">{getUpcomingTripsCount()}</p>
          </div>
        </div>
      </div>

      {/* Main Workspace Area — flex-1 so it fills available height, overflow-auto for scroll */}
      <div className="bg-brand-surface rounded-2xl border border-brand-border shadow-sm flex-1 overflow-auto min-h-0">
        {error && trips.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-brand-accent mb-4">{error}</p>
            <button onClick={() => window.location.reload()} className="btn-premium">Retry</button>
          </div>
        ) : trips.length === 0 ? (
          <EmptyState onAction={handleCreateJourney} />
        ) : activeTrip ? (
          <TripCard trip={activeTrip} />
        ) : (
          <div className="flex items-center justify-center h-full min-h-[400px] text-brand-secondary">
            <div className="text-center">
              <svg className="w-12 h-12 mx-auto mb-3 text-brand-border" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
              <p className="font-medium">Select a journey from the sidebar</p>
            </div>
          </div>
        )}
      </div>

      <TripForm isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
};

export default Dashboard;
