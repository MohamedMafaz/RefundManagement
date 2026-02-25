import { Search, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  onNewRequest: () => void;
}

const Header: React.FC<HeaderProps> = ({ onNewRequest }) => {
  const { user } = useAuth();

  return (
    <header className="flex items-center justify-between px-2 py-6">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold text-premium-black">Refund</h1>
        <span className="text-xl text-premium-gray-dark">Management</span>
      </div>

      <div className="flex items-center gap-10">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-premium-gray-dark" />
          <input 
            type="text" 
            placeholder="Search refund requests..."
            className="pl-12 pr-6 py-4 bg-transparent border-none outline-none text-premium-black placeholder:text-premium-gray-dark w-[400px]"
          />
        </div>

        <div className="flex items-center gap-6">
          <button 
            onClick={onNewRequest}
            className="p-3 bg-white rounded-full shadow-premium hover:scale-105 transition-transform"
          >
            <Plus className="w-5 h-5 text-premium-black" />
          </button>
          
          <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-full shadow-premium">
            <img 
              src={`https://ui-avatars.com/api/?name=${user?.displayName || user?.username}&background=FF5C35&color=fff`} 
              alt="Avatar" 
              className="w-10 h-10 rounded-full object-cover"
            />
            <div className="text-left hidden md:block">
              <p className="text-sm font-bold text-premium-black capitalize">{user?.displayName || user?.username}</p>
              <p className="text-[10px] text-premium-gray-dark font-bold uppercase tracking-wider">{user?.role || 'Refund Administrator'}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
