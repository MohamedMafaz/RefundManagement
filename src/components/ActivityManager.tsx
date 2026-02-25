import { 
  Search, 
  Filter, 
  MoreHorizontal, 
  ChevronDown, 
  Check, 
  Download, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle,
  Clock,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Loader2
} from 'lucide-react';
import { type RefundRequest } from '../types';
import { format } from 'date-fns';
import { cn } from '../lib/utils';
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { subDays, startOfDay, endOfDay, isWithinInterval, parseISO } from 'date-fns';

interface ActivityManagerProps {
  refunds: RefundRequest[];
  onViewDetails: (refund: RefundRequest) => void;
  onBulkUpdate: (ids: string[], updates: Partial<RefundRequest>) => Promise<void>;
  onBulkDelete: (ids: string[]) => Promise<void>;
}

const ActivityManager: React.FC<ActivityManagerProps> = ({ 
  refunds, 
  onViewDetails, 
  onBulkUpdate, 
  onBulkDelete 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  
  // Filter states
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [fraudFilter, setFraudFilter] = useState<'all' | 'flagged' | 'clean'>('all');
  const [stationFilter, setStationFilter] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<{ start: string; end: string } | null>(null);
  
  // Sorting state
  const [sortConfig, setSortConfig] = useState<{ 
    key: keyof RefundRequest | 'customer' | 'date'; 
    direction: 'asc' | 'desc' 
  }>({ key: 'created_at', direction: 'desc' });

  // Bulk selection states
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);

  const uniqueStations = useMemo(() => {
    return Array.from(new Set(refunds.map(r => r.station || 'Internal'))).filter(Boolean);
  }, [refunds]);

  const filteredRefunds = useMemo(() => {
    const filtered = refunds.filter(item => {
      const matchesSearch = 
        item.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.customer_email?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter.length === 0 || statusFilter.includes(item.refund_status);
      
      const matchesFraud = 
        fraudFilter === 'all' || 
        (fraudFilter === 'flagged' && item.fraud_flag) || 
        (fraudFilter === 'clean' && !item.fraud_flag);
      
      const matchesStation = stationFilter.length === 0 || stationFilter.includes(item.station || 'Internal');

      const itemDate = parseISO(item.created_at);
      const matchesDate = !dateRange || isWithinInterval(itemDate, {
        start: startOfDay(parseISO(dateRange.start)),
        end: endOfDay(parseISO(dateRange.end))
      });

      return matchesSearch && matchesStatus && matchesFraud && matchesStation && matchesDate;
    });

    // Sorting logic
    return filtered.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (sortConfig.key) {
        case 'customer':
          aValue = a.customer_name?.toLowerCase() || '';
          bValue = b.customer_name?.toLowerCase() || '';
          break;
        case 'date':
        case 'created_at':
          aValue = new Date(a.created_at).getTime();
          bValue = new Date(b.created_at).getTime();
          break;
        default:
          aValue = (a as any)[sortConfig.key] || '';
          bValue = (b as any)[sortConfig.key] || '';
      }

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [refunds, searchTerm, statusFilter, fraudFilter, stationFilter, dateRange, sortConfig]);

  const handleSort = (key: typeof sortConfig.key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const SortIcon = ({ column }: { column: typeof sortConfig.key }) => {
    if (sortConfig.key !== column) return <ArrowUpDown className="w-3 h-3 opacity-20 group-hover:opacity-50 transition-opacity" />;
    return sortConfig.direction === 'asc' ? <ArrowUp className="w-3 h-3 text-premium-orange" /> : <ArrowDown className="w-3 h-3 text-premium-orange" />;
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredRefunds.length) setSelectedIds([]);
    else setSelectedIds(filteredRefunds.map(r => r.id));
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleBulkApprove = async () => {
    setIsBulkProcessing(true);
    try {
      await onBulkUpdate(selectedIds, { refund_status: 'done' });
      setSelectedIds([]);
    } catch (error) {
      console.error(error);
      alert('Failed to approve items');
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkRemove = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} items?`)) return;
    setIsBulkProcessing(true);
    try {
      await onBulkDelete(selectedIds);
      setSelectedIds([]);
    } catch (error) {
      console.error(error);
      alert('Failed to delete items');
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleExport = () => {
    const csvContent = [
      ['Customer', 'Email', 'Status', 'Date', 'Station', 'Fraud Flag'],
      ...filteredRefunds.map(r => [
        r.customer_name, r.customer_email, r.refund_status, r.issue_date, r.station, r.fraud_flag
      ])
    ].map(e => e.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `refunds_report_${format(new Date(), 'yyyyMMdd_HHmm')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="premium-card !p-0 overflow-visible bg-white mb-10 relative">
      <div className="px-10 py-8 border-b border-premium-gray-light flex items-center justify-between bg-white sticky top-0 z-20 rounded-t-4xl">
        <div className="flex items-center gap-6">
          <input 
            type="checkbox" 
            checked={selectedIds.length === filteredRefunds.length && filteredRefunds.length > 0}
            onChange={toggleSelectAll}
            className="w-5 h-5 rounded-md border-2 border-premium-gray-dark text-premium-orange focus:ring-premium-orange cursor-pointer"
          />
          <div>
            <h3 className="text-xl font-bold text-premium-black">Refund Activities</h3>
            <p className="text-sm text-premium-gray-dark font-medium mt-1">
              {selectedIds.length > 0 ? `${selectedIds.length} items selected` : `Showing ${filteredRefunds.length} transactions`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-premium-gray-dark group-focus-within:text-premium-orange transition-colors" />
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Quick search..."
              className="pl-12 pr-6 py-3 bg-premium-gray rounded-2xl border-none outline-none text-sm text-premium-black placeholder:text-premium-gray-dark w-[200px] focus:ring-2 focus:ring-premium-orange/20 transition-all"
            />
          </div>
          
          <button 
            onClick={handleExport}
            className="p-3 bg-premium-gray rounded-2xl text-premium-black hover:bg-premium-gray-light transition-all flex items-center gap-2 text-sm font-bold"
          >
            <Download className="w-4 h-4" />
            <span className="hidden md:inline">Export CSV</span>
          </button>

          <div className="relative">
            <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold transition-all",
                (statusFilter.length > 0 || stationFilter.length > 0 || fraudFilter !== 'all' || dateRange !== null) 
                  ? "bg-premium-orange text-white" 
                  : "bg-premium-gray text-premium-black hover:bg-premium-gray-light"
              )}
            >
              <Filter className="w-4 h-4" />
              Filters
              <ChevronDown className={cn("w-4 h-4 transition-transform", isFilterOpen && "rotate-180")} />
            </button>
            {/* Filter Dropdown content remains same as before but encapsulated here */}
            {isFilterOpen && (
              <div className="absolute right-0 mt-4 w-[350px] bg-white rounded-3xl shadow-2xl border border-premium-gray-light p-8 z-50 animate-in fade-in zoom-in duration-200">
                <div className="space-y-8 max-h-[70vh] overflow-y-auto scrollbar-hide">
                  <div className="space-y-4">
                    <p className="text-[10px] font-bold text-premium-gray-dark uppercase tracking-widest">Date Range</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <span className="text-[8px] font-bold text-premium-gray-dark uppercase ml-2">Start</span>
                        <input 
                          type="date" 
                          value={dateRange?.start || ''} 
                          onChange={(e) => setDateRange(prev => ({ start: e.target.value, end: prev?.end || e.target.value }))}
                          className="w-full px-4 py-2 bg-premium-gray rounded-xl text-[10px] font-bold border-none outline-none focus:ring-1 focus:ring-premium-orange"
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[8px] font-bold text-premium-gray-dark uppercase ml-2">End</span>
                        <input 
                          type="date" 
                          value={dateRange?.end || ''} 
                          onChange={(e) => setDateRange(prev => ({ start: prev?.start || e.target.value, end: e.target.value }))}
                          className="w-full px-4 py-2 bg-premium-gray rounded-xl text-[10px] font-bold border-none outline-none focus:ring-1 focus:ring-premium-orange"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 pt-1 border-t border-dashed border-premium-gray-light">
                      <button 
                        onClick={() => {
                          const today = format(new Date(), 'yyyy-MM-dd');
                          setDateRange({ start: today, end: today });
                        }}
                        className="flex-1 py-1.5 bg-premium-gray rounded-lg text-[8px] font-bold uppercase hover:bg-black hover:text-white transition-all"
                      >
                        Today
                      </button>
                      <button 
                        onClick={() => {
                          const end = format(new Date(), 'yyyy-MM-dd');
                          const start = format(subDays(new Date(), 7), 'yyyy-MM-dd');
                          setDateRange({ start, end });
                        }}
                        className="flex-1 py-1.5 bg-premium-gray rounded-lg text-[8px] font-bold uppercase hover:bg-black hover:text-white transition-all"
                      >
                        Last 7 Days
                      </button>
                      <button 
                         onClick={() => {
                          const end = format(new Date(), 'yyyy-MM-dd');
                          const start = format(subDays(new Date(), 30), 'yyyy-MM-dd');
                          setDateRange({ start, end });
                        }}
                        className="flex-1 py-1.5 bg-premium-gray rounded-lg text-[8px] font-bold uppercase hover:bg-black hover:text-white transition-all"
                      >
                        Last 30 Days
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <p className="text-[10px] font-bold text-premium-gray-dark uppercase tracking-widest">Processing Status</p>
                    <div className="flex flex-wrap gap-2">
                      {['pending', 'scheduled', 'done'].map(s => (
                        <button 
                          key={s} 
                          onClick={() => setStatusFilter(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])}
                          className={cn(
                            "px-4 py-2 rounded-full text-[10px] font-bold uppercase transition-all",
                            statusFilter.includes(s) ? "bg-black text-white" : "bg-premium-gray text-premium-gray-dark"
                          )}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <p className="text-[10px] font-bold text-premium-gray-dark uppercase tracking-widest">Fraud Security</p>
                    <div className="grid grid-cols-3 gap-2">
                      {['all', 'flagged', 'clean'].map(f => (
                        <button 
                          key={f} 
                          onClick={() => setFraudFilter(f as any)}
                          className={cn(
                            "py-2 rounded-xl text-[10px] font-bold uppercase transition-all",
                            fraudFilter === f ? "bg-red-600 text-white" : "bg-premium-gray text-premium-gray-dark"
                          )}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <p className="text-[10px] font-bold text-premium-gray-dark uppercase tracking-widest">Stations</p>
                    <div className="flex flex-col gap-2 max-h-[150px] overflow-y-auto scrollbar-hide">
                      {uniqueStations.map(station => (
                        <button 
                          key={station} 
                          onClick={() => setStationFilter(prev => prev.includes(station) ? prev.filter(x => x !== station) : [...prev, station])}
                          className={cn(
                            "px-4 py-3 rounded-xl text-[10px] font-bold uppercase text-left transition-all",
                            stationFilter.includes(station) ? "bg-premium-orange text-white" : "bg-premium-gray text-premium-gray-dark"
                          )}
                        >
                          {station}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="pt-6 border-t mt-6 flex gap-4">
                   <button onClick={() => { setStatusFilter([]); setFraudFilter('all'); setStationFilter([]); setDateRange(null); }} className="flex-1 py-3 text-[10px] font-bold text-premium-gray-dark uppercase tracking-widest">Reset All</button>
                   <button onClick={() => { setIsFilterOpen(false); }} className="px-8 py-3 bg-black text-white rounded-xl text-[10px] font-bold uppercase tracking-widest">Done</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto scrollbar-hide">
        <table className="w-full text-left border-collapse min-w-[800px]">
          {/* ... table content remains same but adds checkbox to each row ... */}
          <thead>
            <tr className="bg-premium-gray/50 border-b border-premium-gray-light">
              <th className="px-10 py-5 w-10"></th>
              <th 
                className="px-5 py-5 text-[10px] font-bold text-premium-gray-dark uppercase tracking-widest cursor-pointer group hover:text-premium-black transition-colors"
                onClick={() => handleSort('customer')}
              >
                <div className="flex items-center gap-2">
                  Customer <SortIcon column="customer" />
                </div>
              </th>
              <th 
                className="px-10 py-5 text-[10px] font-bold text-premium-gray-dark uppercase tracking-widest cursor-pointer group hover:text-premium-black transition-colors"
                onClick={() => handleSort('refund_status')}
              >
                <div className="flex items-center gap-2">
                  Status <SortIcon column="refund_status" />
                </div>
              </th>
              <th 
                className="px-10 py-5 text-[10px] font-bold text-premium-gray-dark uppercase tracking-widest cursor-pointer group hover:text-premium-black transition-colors"
                onClick={() => handleSort('date')}
              >
                <div className="flex items-center gap-2">
                  Date <SortIcon column="date" />
                </div>
              </th>
              <th 
                className="px-10 py-5 text-[10px] font-bold text-premium-gray-dark uppercase tracking-widest cursor-pointer group hover:text-premium-black transition-colors"
                onClick={() => handleSort('station')}
              >
                <div className="flex items-center gap-2">
                  Station <SortIcon column="station" />
                </div>
              </th>
              <th className="px-10 py-5 text-[10px] font-bold text-premium-gray-dark uppercase tracking-widest"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-premium-gray-light">
            {filteredRefunds.map((refund) => (
              <tr key={refund.id} className={cn("hover:bg-premium-gray/30 transition-colors group", selectedIds.includes(refund.id) && "bg-orange-50/50")}>
                <td className="px-10 py-6">
                  <input 
                    type="checkbox" 
                    checked={selectedIds.includes(refund.id)}
                    onChange={() => toggleSelect(refund.id)}
                    className="w-5 h-5 rounded-md border-2 border-premium-gray-dark text-premium-orange focus:ring-premium-orange cursor-pointer"
                  />
                </td>
                <td className="px-5 py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-premium-gray flex items-center justify-center font-bold text-premium-black relative">
                      {refund.customer_name?.[0]}
                      {refund.fraud_flag && <AlertTriangle className="absolute -top-1 -right-1 w-4 h-4 text-red-600 fill-white" />}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-premium-black">{refund.customer_name}</p>
                      <p className="text-[11px] text-premium-gray-dark font-medium">{refund.customer_email}</p>
                    </div>
                  </div>
                </td>
                {/* ... other cells ... */}
                <td className="px-10 py-6">
                   <div className={cn("px-4 py-1 rounded-full text-[10px] font-bold uppercase", refund.refund_status === 'done' ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700")}>
                     {refund.refund_status}
                   </div>
                </td>
                <td className="px-10 py-6">
                   <div className="flex items-center gap-1 text-[10px] font-bold text-premium-gray-dark uppercase tracking-wider">
                      <Clock className="w-3 h-3" />
                      {format(new Date(refund.created_at), 'MMM dd, HH:mm')}
                   </div>
                </td>
                <td className="px-10 py-6 text-sm font-bold text-premium-black">
                   {refund.station || 'Internal'}
                </td>
                <td className="px-10 py-6 text-right">
                  <button onClick={() => onViewDetails(refund)} className="p-2 hover:bg-premium-gray rounded-xl transition-all opacity-0 group-hover:opacity-100">
                    <MoreHorizontal className="w-5 h-5 text-premium-gray-dark" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Floating Bulk Action Bar */}
      <AnimatePresence>
        {selectedIds.length > 0 && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-40 bg-black rounded-[2rem] px-8 py-4 shadow-2xl flex items-center gap-8 border border-white/10"
          >
            <span className="text-white text-sm font-bold">{selectedIds.length} items selected</span>
            <div className="w-[1px] h-6 bg-white/20" />
            <div className="flex gap-4">
               <button 
                onClick={handleBulkApprove}
                disabled={isBulkProcessing}
                className="flex items-center gap-2 px-6 py-2 bg-white text-black rounded-xl text-[10px] font-bold uppercase tracking-widest hover:brightness-90 transition-all disabled:opacity-50"
               >
                  {isBulkProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Approve Bulk
               </button>
               <button 
                onClick={handleBulkRemove}
                disabled={isBulkProcessing}
                className="flex items-center gap-2 px-6 py-2 bg-red-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:brightness-110 transition-all disabled:opacity-50"
               >
                  {isBulkProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  Delete
               </button>
            </div>
            <button onClick={() => setSelectedIds([])} className="text-white/50 hover:text-white transition-colors">
               <Check className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ActivityManager;
