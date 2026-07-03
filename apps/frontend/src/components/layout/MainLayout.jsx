import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';

const MainLayout = ({ children }) => {
  return (
    <div className="h-screen w-full flex overflow-hidden bg-brand-bg font-sans">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-full">
        <Sidebar />
      </div>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <Topbar />
        
        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-brand-bg relative">
          <div className="max-w-7xl mx-auto h-full">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Sidebar overlay (Optional future feature) */}
      {/* <div className="md:hidden fixed inset-0 z-40 bg-brand-primary/50 backdrop-blur-sm"> ... </div> */}
    </div>
  );
};

export default MainLayout;
