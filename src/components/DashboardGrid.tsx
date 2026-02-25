import { type DashboardStats } from '../types';
import { ClipboardCheck, Hourglass, ShieldAlert, CheckCircle2, TrendingUp, CalendarDays, History, Zap } from 'lucide-react';

interface DashboardGridProps {
  stats: DashboardStats;
  onProcessNow: () => void;
}

const DashboardGrid: React.FC<DashboardGridProps> = ({ stats, onProcessNow }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-10 mb-14">
      {/* Action Hero Section */}
      <div className="col-span-1 lg:col-span-2 premium-card bg-black flex flex-col justify-between overflow-hidden relative group">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-premium-orange/20 rounded-xl flex items-center justify-center">
              <Zap className="w-5 h-5 text-premium-orange" />
            </div>
            <span className="text-white/60 font-bold text-[10px] uppercase tracking-[0.2em]">Active Operations</span>
          </div>
          <h3 className="text-white text-3xl font-bold mb-4">Daily Refund Summary</h3>
          <p className="text-premium-gray-dark text-lg font-medium max-w-[350px]">
            There are {stats.pending} pending requests requiring validation. Speed up resolution by processing them now.
          </p>
        </div>
        
        <div className="mt-10 relative z-10">
          <button 
            onClick={onProcessNow}
            className="px-10 py-5 bg-premium-orange text-white font-bold rounded-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-4 shadow-xl shadow-premium-orange/20 w-fit text-lg"
          >
            Process Operations
            <ClipboardCheck className="w-6 h-6" />
          </button>
        </div>

        {/* Abstract Background Element */}
        <div className="absolute -right-24 -bottom-24 w-72 h-72 bg-premium-orange opacity-20 rounded-full blur-[100px] group-hover:scale-110 transition-transform duration-700"></div>
      </div>

      {/* Real-time Volume Insights */}
      <div className="col-span-1 lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-10">
        <div className="premium-card p-10 flex flex-col justify-between group overflow-hidden relative">
          <div>
            <div className="flex justify-between items-start mb-10">
              <div className="w-12 h-12 bg-premium-gray rounded-xl flex items-center justify-center">
                <CalendarDays className="w-6 h-6 text-premium-black" />
              </div>
              <span className="text-[10px] font-bold text-premium-orange uppercase tracking-widest bg-premium-orange/5 px-2 py-1 rounded-lg">Today</span>
            </div>
            <p className="text-premium-gray-dark font-bold text-[10px] uppercase tracking-[0.2em] mb-2 font-sans">New Requests</p>
            <h4 className="text-4xl font-bold text-premium-black mb-1">{stats.today}</h4>
            <p className="text-[10px] text-premium-gray-dark font-medium">Incoming workflow hits</p>
          </div>
          <div className="absolute -right-6 -bottom-6 opacity-[0.03] group-hover:scale-125 transition-transform duration-500">
             <CalendarDays className="w-32 h-32" />
          </div>
        </div>

        <div className="premium-card p-10 flex flex-col justify-between group overflow-hidden relative border-premium-orange/10">
          <div>
            <div className="flex justify-between items-start mb-10">
              <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center">
                <History className="w-6 h-6 text-white" />
              </div>
              <span className="text-[10px] font-bold text-premium-black uppercase tracking-widest bg-premium-gray px-2 py-1 rounded-lg">Weekly</span>
            </div>
            <p className="text-premium-gray-dark font-bold text-[10px] uppercase tracking-[0.2em] mb-2 font-sans">Total Volume</p>
            <h4 className="text-4xl font-bold text-premium-black mb-1">{stats.weekly}</h4>
            <p className="text-[10px] text-premium-gray-dark font-medium">Aggregate cycle load</p>
          </div>
          <div className="absolute -right-6 -bottom-6 opacity-[0.03] group-hover:scale-125 transition-transform duration-500">
             <History className="w-32 h-32" />
          </div>
        </div>
      </div>

      {/* Status Hub */}
      <div className="col-span-1 lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="premium-card !p-8 flex flex-col justify-between hover:border-premium-orange/40 transition-colors">
          <div className="flex justify-between items-start mb-6">
            <div className="w-14 h-14 bg-premium-gray rounded-2xl flex items-center justify-center">
              <ClipboardCheck className="w-7 h-7 text-premium-black" />
            </div>
            <TrendingUp className="w-4 h-4 text-green-500" />
          </div>
          <div>
            <p className="text-premium-gray-dark font-bold text-[10px] uppercase tracking-[0.2em] mb-2">Lifetime Hits</p>
            <h5 className="text-3xl font-bold text-premium-black">{stats.total}</h5>
          </div>
        </div>

        <div className="premium-card !p-8 flex flex-col justify-between hover:border-premium-orange/40 transition-colors">
          <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center mb-6">
            <Hourglass className="w-7 h-7 text-premium-orange" />
          </div>
          <div>
            <p className="text-premium-gray-dark font-bold text-[10px] uppercase tracking-[0.2em] mb-2">Queue Length</p>
            <h5 className="text-3xl font-bold text-premium-black">{stats.pending}</h5>
          </div>
        </div>

        <div className="premium-card !p-8 flex flex-col justify-between hover:border-green-500/40 transition-colors">
          <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center mb-6">
            <CheckCircle2 className="w-7 h-7 text-green-600" />
          </div>
          <div>
            <p className="text-premium-gray-dark font-bold text-[10px] uppercase tracking-[0.2em] mb-2">Live Payouts</p>
            <h5 className="text-3xl font-bold text-premium-black">{stats.done}</h5>
          </div>
        </div>

        <div className="premium-card !p-8 flex flex-col justify-between hover:border-red-600/40 transition-colors">
          <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mb-6">
            <ShieldAlert className="w-7 h-7 text-red-600" />
          </div>
          <div>
            <p className="text-premium-gray-dark font-bold text-[10px] uppercase tracking-[0.2em] mb-2">Blocked Flags</p>
            <h5 className="text-3xl font-bold text-premium-black">{stats.fraud}</h5>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardGrid;
