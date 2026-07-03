import { useAuth } from '../context/AuthContext.jsx';
import { Navigate } from 'react-router-dom';

const Landing = () => {
  const { isAuthenticated, login, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-bg">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-accent"></div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-brand-accent/5 to-transparent pointer-events-none"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-accent/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header */}
      <header className="px-8 py-6 flex justify-between items-center z-10">
        <div className="text-2xl font-display font-bold text-brand-primary tracking-tight">
          GlobeTrotter
        </div>
        <button 
          onClick={() => login()} 
          className="text-brand-secondary hover:text-brand-primary font-medium transition-colors duration-300 ease-premium"
        >
          Sign In
        </button>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col justify-center items-center text-center px-4 z-10 mt-[-10vh]">
        <h1 className="text-5xl md:text-7xl font-display font-bold text-brand-primary max-w-4xl mx-auto leading-tight tracking-tight mb-6">
          Design your perfect journey, <span className="italic text-brand-secondary font-serif">effortlessly.</span>
        </h1>
        <p className="text-lg md:text-xl text-brand-secondary max-w-2xl mx-auto mb-10 leading-relaxed font-sans">
          A minimalist approach to travel planning. Organize itineraries, track budgets, and focus on what truly matters: the experience.
        </p>
        
        <button 
          onClick={() => login()}
          className="btn-premium px-8 py-4 text-lg"
        >
          Plan your journey
        </button>
      </main>
      
      {/* Footer minimal */}
      <footer className="py-6 text-center text-brand-secondary/60 text-sm z-10">
        &copy; {new Date().getFullYear()} GlobeTrotter. Minimalist travel OS.
      </footer>
    </div>
  );
};

export default Landing;
