/**
 * Trip Card Component
 * 
 * Displays a single trip card with trip information and actions.
 */

import './TripCard.css';
import { formatDateShort } from '../utils/dateFormat.js';

// Generate a deterministic gradient based on string
const getGradient = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const color1 = `hsl(${Math.abs(hash) % 360}, 70%, 60%)`;
  const color2 = `hsl(${Math.abs(hash * 2) % 360}, 70%, 40%)`;
  return `linear-gradient(135deg, ${color1} 0%, ${color2} 100%)`;
};

const TripCard = ({ trip, isSelected, onSelect, onEdit, onDelete }) => {
  // Handle card click - toggle selection
  const handleCardClick = (e) => {
    // Don't trigger if clicking on action buttons
    if (e.target.closest('.trip-card-actions')) {
      return;
    }
    
    // Toggle selection
    if (isSelected) {
      onSelect(null); // Deselect
    } else {
      onSelect(trip.id); // Select
    }
  };

  const gradientBackground = getGradient(trip.destination || trip.title);

  return (
    <div 
      className={`trip-card ${isSelected ? 'selected' : ''}`}
      onClick={handleCardClick}
    >
      <div className="trip-card-cover" style={{ background: gradientBackground }}>
        {isSelected && (
          <div className="trip-card-selected-badge">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            Selected
          </div>
        )}
      </div>
      
      <div className="trip-card-content">
        <div className="trip-card-header">
          <h3>{trip.title}</h3>
          <div className="trip-card-actions">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="icon-button edit-button"
              title="Edit trip"
              aria-label="Edit trip"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="icon-button delete-button"
              title="Delete trip"
              aria-label="Delete trip"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </div>
        
        <div className="trip-card-body">
          <div className="trip-destination">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
            {trip.destination}
          </div>
          <div className="trip-dates">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span>{formatDateShort(trip.start_date)}</span>
            <span className="date-separator">→</span>
            <span>{formatDateShort(trip.end_date)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripCard;
