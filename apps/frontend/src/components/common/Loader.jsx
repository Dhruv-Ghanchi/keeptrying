const Loader = () => {
  return (
    <div className="w-full h-full min-h-[400px] p-8 animate-pulse">
      {/* Header Skeleton */}
      <div className="h-10 bg-brand-border/40 rounded w-1/3 mb-4"></div>
      <div className="h-6 bg-brand-border/30 rounded w-1/4 mb-10"></div>
      
      {/* Cards Skeleton Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-premium p-6 border-brand-border/50">
          <div className="h-5 bg-brand-border/40 rounded w-1/3 mb-6"></div>
          <div className="h-4 bg-brand-border/30 rounded w-1/2 mb-3"></div>
          <div className="h-4 bg-brand-border/30 rounded w-1/2"></div>
        </div>
        <div className="card-premium p-6 border-brand-border/50">
          <div className="h-5 bg-brand-border/40 rounded w-1/3 mb-6"></div>
          <div className="h-4 bg-brand-border/30 rounded w-1/2 mb-3"></div>
          <div className="h-4 bg-brand-border/30 rounded w-1/2"></div>
        </div>
      </div>
    </div>
  );
};

export default Loader;
