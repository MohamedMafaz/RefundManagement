import { 
  LayoutDashboard, 
  ClipboardList, 
  Settings, 
  LogOut,
  Plus,
  BarChart3
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onNewRequest: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onNewRequest }) => {
  const { logout } = useAuth();

  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard },
    { id: 'requests', icon: ClipboardList },
    { id: 'analytics', icon: BarChart3 },
    { id: 'settings', icon: Settings },
  ];

  return (
    <div className="flex flex-col w-[100px] h-[93vh] bg-white my-[3.5vh] ml-8 rounded-[3rem] shadow-premium items-center justify-between py-12 shrink-0">
      <div /> {/* Spacer for top alignment */}

      {/* Main Navigation */}
      <nav className="flex flex-col gap-4 items-center">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "p-4 rounded-2xl transition-all duration-300",
              activeTab === item.id 
                ? "bg-premium-orange text-white shadow-xl shadow-premium-orange/40 scale-110" 
                : "text-premium-gray-dark hover:bg-premium-gray hover:text-premium-black"
            )}
          >
            <item.icon className="w-6 h-6" />
          </button>
        ))}
      </nav>

      {/* Actions */}
      <div className="flex flex-col gap-4 items-center">
        <button 
          onClick={onNewRequest}
          className="p-4 rounded-2xl text-premium-orange bg-orange-50 hover:bg-premium-orange hover:text-white transition-all duration-300 shadow-sm"
        >
          <Plus className="w-6 h-6" />
        </button>
        
        <button 
          onClick={logout}
          className="p-4 rounded-2xl text-premium-gray-dark hover:bg-red-50 hover:text-red-600 transition-all duration-300"
        >
          <LogOut className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
