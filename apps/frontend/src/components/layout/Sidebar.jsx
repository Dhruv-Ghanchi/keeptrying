import { useState } from 'react';
import { useTripContext } from '../../context/TripContext.jsx';
import TripList from '../trips/TripList.jsx';
import Modal from '../common/Modal.jsx';

const Sidebar = () => {
  const { setIsModalOpen } = useTripContext();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [appearance, setAppearance] = useState(() => {
    const saved = localStorage.getItem('appearance') || 'light';
    if (saved === 'dark') document.documentElement.classList.add('dark');
    return saved;
  });

  const handleAppearanceChange = (mode) => {
    setAppearance(mode);
    localStorage.setItem('appearance', mode);
    if (mode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleNewJourneyClick = () => {
    setIsModalOpen(true);
  };

  const [currency, setCurrency] = useState(() => localStorage.getItem('currency') || 'USD');

  const handleCurrencyChange = (e) => {
    const newCurrency = e.target.value;
    setCurrency(newCurrency);
    localStorage.setItem('currency', newCurrency);
    window.location.reload();
  };

  return (
    <>
      <aside className="w-64 bg-brand-surface border-r border-brand-border flex flex-col h-full shrink-0 transition-all duration-300 ease-premium">
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-brand-border">
          <h1 className="text-2xl font-display font-bold text-brand-primary tracking-tight">
            GlobeTrotter
          </h1>
        </div>

        {/* Primary Action */}
        <div className="p-6 pb-2">
          <button 
            onClick={handleNewJourneyClick}
            className="btn-premium w-full flex items-center justify-center gap-2 shadow-sm"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path>
            </svg>
            New Journey
          </button>
        </div>

        {/* Dynamic Trip List */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="text-xs font-semibold text-brand-secondary uppercase tracking-wider mb-4 px-2">
            Your Journeys
          </div>
          
          <TripList />
        </div>

        {/* Footer navigation */}
        <div className="p-4 border-t border-brand-border">
          <nav className="space-y-1">
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-brand-secondary hover:text-brand-primary hover:bg-brand-bg rounded-md transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
              </svg>
              Settings
            </button>
          </nav>
        </div>
      </aside>

      {/* Settings Modal */}
      <Modal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} title="Platform Settings">
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-medium text-brand-primary mb-3">Appearance</h3>
            <div className="flex gap-4">
              <button 
                onClick={() => handleAppearanceChange('light')}
                className={`flex-1 py-3 px-4 rounded-lg border-2 font-medium text-sm transition-colors ${appearance === 'light' ? 'border-brand-accent bg-brand-bg text-brand-primary' : 'border-brand-border hover:border-brand-secondary text-brand-secondary'}`}
              >
                Nomad Light
              </button>
              <button 
                onClick={() => handleAppearanceChange('dark')}
                className={`flex-1 py-3 px-4 rounded-lg border-2 font-medium text-sm transition-colors ${appearance === 'dark' ? 'border-brand-accent bg-brand-bg text-brand-primary' : 'border-brand-border hover:border-brand-secondary text-brand-secondary'}`}
              >
                Midnight Dark
              </button>
            </div>
          </div>
          
          <div>
            <h3 className="text-sm font-medium text-brand-primary mb-3">Localization</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-brand-secondary mb-1">Currency</label>
                <select value={currency} onChange={handleCurrencyChange} className="w-full bg-brand-bg border border-brand-border rounded-md px-3 py-2 text-sm text-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-accent">
                  <option value="USD">USD ($)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="JPY">JPY (¥)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-brand-secondary mb-1">Regional Format</label>
                <select className="w-full bg-brand-bg border border-brand-border rounded-md px-3 py-2 text-sm text-brand-primary focus:outline-none focus:ring-1 focus:ring-brand-accent">
                  <option>English (US)</option>
                  <option>English (UK)</option>
                  <option>English (IN)</option>
                  <option>French (FR)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default Sidebar;
