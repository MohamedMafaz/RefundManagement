import React, { useMemo } from 'react';
import { type RefundRequest } from '../types';
import { 
  MapPin, 
  Clock,
  PieChart,
  Zap,
  Calendar,
  ChevronUp
} from 'lucide-react';
import { format, subDays, isSameDay, parseISO, differenceInHours } from 'date-fns';
import { cn } from '../lib/utils';

interface AnalyticsViewProps {
  refunds: RefundRequest[];
}

const AnalyticsView: React.FC<AnalyticsViewProps> = ({ refunds }) => {
  // 1. Data Processing for Trend Chart (Last 14 Days)
  const trendData = useMemo(() => {
    const last14Days = Array.from({ length: 14 }, (_, i) => subDays(new Date(), 13 - i));
    return last14Days.map(date => {
      const count = refunds.filter(r => isSameDay(parseISO(r.created_at), date)).length;
      return {
        date: format(date, 'MMM dd'),
        count
      };
    });
  }, [refunds]);

  // 2. Category Distribution
  const categoryStats = useMemo(() => {
    const categories: Record<string, number> = {};
    refunds.forEach(r => {
      const cat = r.complaint_category || 'Other';
      categories[cat] = (categories[cat] || 0) + 1;
    });
    return Object.entries(categories)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [refunds]);

  // 3. Efficiency Metrics
  const efficiencyMetrics = useMemo(() => {
    const processedRefunds = refunds.filter(r => r.refund_status === 'done' && r.refund_processed_date);
    if (processedRefunds.length === 0) return { avgHours: 0, peakDay: 'N/A' };

    const totalHours = processedRefunds.reduce((acc, r) => {
      const start = parseISO(r.created_at);
      const end = parseISO(r.refund_processed_date!);
      return acc + Math.max(0, differenceInHours(end, start));
    }, 0);

    // Peak Activity Day
    const dayCounts: Record<string, number> = {};
    refunds.forEach(r => {
      const day = format(parseISO(r.created_at), 'EEEE');
      dayCounts[day] = (dayCounts[day] || 0) + 1;
    });
    const peakDay = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

    return {
      avgHours: Math.round(totalHours / processedRefunds.length),
      peakDay
    };
  }, [refunds]);

  // 4. Station Performance
  const stationPerformance = useMemo(() => {
    const stations: Record<string, { total: number; resolved: number }> = {};
    refunds.forEach(r => {
      const s = r.station || 'Portal';
      if (!stations[s]) stations[s] = { total: 0, resolved: 0 };
      stations[s].total++;
      if (r.refund_status === 'done') stations[s].resolved++;
    });
    return Object.entries(stations).sort((a, b) => b[1].total - a[1].total);
  }, [refunds]);

  const maxCount = Math.max(...trendData.map(d => d.count), 1);

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700 pb-10">
      {/* Hero Analytics: Daily Volume Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 premium-card bg-black text-white p-12 overflow-hidden relative group">
          <div className="flex justify-between items-start mb-12 relative z-10">
            <div>
              <h3 className="text-3xl font-bold flex items-center gap-4">
                Daily Volume Trend
                <span className="text-xs bg-premium-orange/20 text-premium-orange px-3 py-1 rounded-full border border-premium-orange/30">Live Data</span>
              </h3>
              <p className="text-premium-gray-dark mt-2 font-medium">Refund request trajectory over the last 14 days</p>
            </div>
            <div className="text-right">
              <span className="text-5xl font-bold text-premium-orange">{refunds.length}</span>
              <p className="text-[10px] uppercase tracking-widest text-premium-gray-dark mt-2">Total Requests</p>
            </div>
          </div>

          {/* Simple Sparkline / Activity Graph */}
          <div className="h-48 flex items-end gap-3 relative z-10 px-4">
             {trendData.map((d, i) => (
               <div key={i} className="flex-1 flex flex-col items-center gap-4 group/bar">
                  <div className="relative w-full flex flex-col justify-end h-full">
                    <div 
                      className={cn("w-full rounded-2xl transition-all duration-700 bg-white/10 group-hover/bar:bg-premium-orange")} 
                      style={{ height: `${(d.count / maxCount) * 100}%` }}
                    >
                       <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-white text-black text-[10px] px-2 py-1 rounded-lg font-bold opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap">
                          {d.count} reqs
                       </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-premium-gray-dark/60 uppercase group-hover/bar:text-white transition-colors">
                    {d.date.split(' ')[1]}
                  </span>
               </div>
             ))}
          </div>

          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-premium-orange/10 rounded-full blur-[100px]" />
        </div>

        {/* Category Breakdown */}
        <div className="premium-card p-12 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-xl font-bold text-premium-black flex items-center gap-3">
                <PieChart className="w-5 h-5 text-premium-orange" />
                Issue Groups
              </h3>
              <span className="text-[10px] font-bold text-premium-gray-dark uppercase">Top 5</span>
            </div>
            
            <div className="space-y-6">
               {categoryStats.map(([name, count], i) => (
                 <div key={name} className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                       <span className="font-bold text-premium-black truncate max-w-[150px]">{name}</span>
                       <span className="text-premium-gray-dark">{Math.round((count / refunds.length) * 100)}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-premium-gray rounded-full">
                       <div 
                         className={cn("h-full rounded-full transition-all duration-1000", i === 0 ? "bg-black" : "bg-premium-gray-dark")}
                         style={{ width: `${(count / refunds.length) * 100}%` }}
                       />
                    </div>
                 </div>
               ))}
            </div>
          </div>
          
          <div className="pt-8 border-t mt-8">
             <div className="flex items-center gap-3 text-premium-gray-dark">
                <Zap className="w-4 h-4 text-premium-orange" />
                <p className="text-xs font-medium">Most common: <span className="text-premium-black font-bold">{categoryStats[0]?.[0]}</span></p>
             </div>
          </div>
        </div>
      </div>

      {/* Insights Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
         <div className="premium-card !p-8 flex flex-col justify-between">
            <div className="w-12 h-12 bg-premium-gray rounded-xl flex items-center justify-center mb-6 self-start">
               <Clock className="w-6 h-6 text-premium-black" />
            </div>
            <div>
               <p className="text-[10px] font-bold text-premium-gray-dark uppercase tracking-widest mb-2">Resolution Time</p>
               <div className="flex items-baseline gap-2">
                  <h4 className="text-3xl font-bold text-premium-black">{efficiencyMetrics.avgHours}</h4>
                  <span className="text-xs font-bold text-premium-gray-dark uppercase">Hours</span>
               </div>
               <p className="text-[10px] text-green-600 font-bold flex items-center gap-1 mt-2">
                 <ChevronUp className="w-3 h-3" />
                 Optimal
               </p>
            </div>
         </div>

         <div className="premium-card !p-8 flex flex-col justify-between">
            <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center mb-6 self-start">
               <Calendar className="w-6 h-6 text-premium-orange" />
            </div>
            <div>
               <p className="text-[10px] font-bold text-premium-gray-dark uppercase tracking-widest mb-2">Peak Activity</p>
               <h4 className="text-2xl font-bold text-premium-black truncate">{efficiencyMetrics.peakDay}</h4>
               <p className="text-[10px] text-premium-gray-dark font-medium mt-2">Highest request influx</p>
            </div>
         </div>

         <div className="md:col-span-2 premium-card !p-0 overflow-hidden flex flex-col">
            <div className="px-10 py-6 border-b border-premium-gray-light flex items-center justify-between">
              <h3 className="text-lg font-bold text-premium-black">Station Performance</h3>
              <MapPin className="w-5 h-5 text-premium-gray-dark" />
            </div>
            <div className="flex-1 p-8 grid grid-cols-2 gap-8">
               {stationPerformance.slice(0, 4).map(([name, data]) => (
                 <div key={name} className="flex flex-col justify-between gap-4">
                    <div className="flex items-center gap-3">
                       <div className="w-8 h-8 bg-premium-gray rounded-lg flex items-center justify-center font-bold text-xs">
                          {name[0]}
                       </div>
                       <span className="text-sm font-bold truncate">{name}</span>
                    </div>
                    <div>
                        <div className="flex justify-between items-baseline mb-2">
                           <span className="text-xs font-bold text-premium-gray-dark uppercase">Success</span>
                           <span className="text-sm font-bold">{Math.round((data.resolved / data.total) * 100)}%</span>
                        </div>
                        <div className="w-full h-1 bg-premium-gray rounded-full">
                           <div 
                              className="h-full bg-premium-orange" 
                              style={{ width: `${(data.resolved / data.total) * 100}%` }}
                           />
                        </div>
                    </div>
                 </div>
               ))}
            </div>
         </div>
      </div>
    </div>
  );
};

export default AnalyticsView;
