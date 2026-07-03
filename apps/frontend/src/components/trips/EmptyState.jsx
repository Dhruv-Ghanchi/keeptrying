import React from 'react';

const EmptyState = ({ onAction }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center px-4 animate-fade-in">
      <div className="w-24 h-24 bg-brand-bg rounded-full flex items-center justify-center mb-6 border border-brand-border shadow-sm">
        <svg className="w-10 h-10 text-brand-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
      </div>
      
      <h2 className="text-3xl font-display font-semibold text-brand-primary mb-3">
        Where to next?
      </h2>
      <p className="text-brand-secondary max-w-sm mb-8">
        Your travel canvas is blank. Start planning your upcoming journey to organize itineraries, flights, and expenses seamlessly.
      </p>
      
      <button 
        onClick={onAction}
        className="btn-premium px-6 py-3"
      >
        Create your first journey
      </button>
    </div>
  );
};

export default EmptyState;
