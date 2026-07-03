import { useTripContext } from '../../context/TripContext.jsx';
import Loader from '../common/Loader.jsx'; // We'll assume a basic Loader for now

const TripList = () => {
  const { trips, loading, error, activeTrip, setActiveTrip } = useTripContext();

  if (loading) {
    return (
      <div className="space-y-3 px-2">
        <div className="h-10 bg-brand-border/30 rounded animate-pulse"></div>
        <div className="h-10 bg-brand-border/30 rounded animate-pulse"></div>
        <div className="h-10 bg-brand-border/30 rounded animate-pulse"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-2 py-4 text-center text-sm text-brand-accent bg-brand-accent/5 rounded-lg border border-brand-accent/20">
        {error}
      </div>
    );
  }

  if (!trips || trips.length === 0) {
    return null; // Don't show empty state here, let Dashboard handle the big EmptyState
  }

  return (
    <ul className="space-y-1">
      {trips.map(trip => (
        <li key={trip.id}>
          <button
            onClick={() => setActiveTrip(trip)}
            className={`w-full text-left px-3 py-2 rounded-md transition-colors text-sm font-medium
              ${activeTrip?.id === trip.id 
                ? 'bg-brand-bg text-brand-primary' 
                : 'text-brand-secondary hover:bg-brand-bg/50 hover:text-brand-primary'
              }`}
          >
            <div className="truncate">{trip.title}</div>
            <div className="text-xs truncate opacity-70 font-normal mt-0.5">{trip.destination}</div>
          </button>
        </li>
      ))}
    </ul>
  );
};

export default TripList;
