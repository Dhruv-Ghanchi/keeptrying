import { useState } from 'react';
import { useTripContext } from '../../context/TripContext.jsx';
import Modal from '../common/Modal.jsx';

const TripForm = ({ isOpen, onClose }) => {
  const { createTrip } = useTripContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    destination: '',
    start_date: '',
    end_date: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await createTrip(formData);
      setFormData({ title: '', destination: '', start_date: '', end_date: '' });
      onClose(); // Close modal on success
    } catch (err) {
      setError(err.message || 'Failed to create journey. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Plan a New Journey">
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div className="p-3 text-sm text-brand-accent bg-brand-accent/10 rounded-lg border border-brand-accent/20">
            {error}
          </div>
        )}
        
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-brand-primary mb-1">Journey Title</label>
          <input
            type="text"
            id="title"
            name="title"
            required
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Summer in Kyoto"
            className="input-premium"
          />
        </div>
        
        <div>
          <label htmlFor="destination" className="block text-sm font-medium text-brand-primary mb-1">Destination</label>
          <input
            type="text"
            id="destination"
            name="destination"
            required
            value={formData.destination}
            onChange={handleChange}
            placeholder="e.g. Kyoto, Japan"
            className="input-premium"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="start_date" className="block text-sm font-medium text-brand-primary mb-1">Start Date</label>
            <input
              type="date"
              id="start_date"
              name="start_date"
              required
              value={formData.start_date}
              onChange={handleChange}
              className="input-premium"
            />
          </div>
          <div>
            <label htmlFor="end_date" className="block text-sm font-medium text-brand-primary mb-1">End Date</label>
            <input
              type="date"
              id="end_date"
              name="end_date"
              required
              value={formData.end_date}
              onChange={handleChange}
              className="input-premium"
            />
          </div>
        </div>
        
        <div className="pt-4 flex justify-end gap-3 border-t border-brand-border mt-6">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-brand-secondary font-medium hover:text-brand-primary transition-colors"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-premium"
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create Journey'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default TripForm;
