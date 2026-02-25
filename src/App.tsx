import { useEffect, useState, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardGrid from './components/DashboardGrid';
import ActivityManager from './components/ActivityManager';
import AnalyticsView from './components/AnalyticsView';
import Login from './components/Login';
import DetailsModal from './components/DetailsModal';
import NewRequestModal from './components/NewRequestModal';
import SettingsView from './components/SettingsView';
import { AuthProvider, useAuth } from './context/AuthContext';
import { supabase } from './lib/supabase';
import { type RefundRequest, type DashboardStats } from './types';
import { motion } from 'framer-motion';

const DashboardContent = () => {
  const { user, isLoading: authLoading } = useAuth();
  const [refunds, setRefunds] = useState<RefundRequest[]>([]);
  const [selectedRefund, setSelectedRefund] = useState<RefundRequest | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isNewOpen, setIsNewOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  const fetchRefunds = async () => {
    try {
      const { data, error } = await supabase
        .from('refund_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setRefunds(data);
    } catch (error) {
      console.error('Error fetching refunds:', error);
    }
  };

  useEffect(() => {
    if (!authLoading && user) {
      fetchRefunds();

      const channel = supabase
        .channel('premium_sync')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'refund_requests' }, (payload) => {
          if (payload.eventType === 'INSERT') setRefunds((curr) => [payload.new as RefundRequest, ...curr]);
          else if (payload.eventType === 'UPDATE') setRefunds((curr) => curr.map((i) => (i.id === payload.new.id ? { ...i, ...payload.new } : i)));
          else if (payload.eventType === 'DELETE') setRefunds((curr) => curr.filter((i) => i.id !== payload.old.id));
        })
        .subscribe();

      return () => { supabase.removeChannel(channel); };
    }
  }, [authLoading, user]);

  const stats = useMemo<DashboardStats>(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday

    return {
      total: refunds.length,
      pending: refunds.filter((r) => r.refund_status === 'pending').length,
      scheduled: refunds.filter((r) => r.refund_status === 'scheduled').length,
      done: refunds.filter((r) => r.refund_status === 'done').length,
      fraud: refunds.filter((r) => r.fraud_flag).length,
      today: refunds.filter((r) => new Date(r.created_at) >= startOfToday).length,
      weekly: refunds.filter((r) => new Date(r.created_at) >= startOfWeek).length,
    };
  }, [refunds]);

  const handleUpdate = async (id: string, updates: Partial<RefundRequest>) => {
    try {
      const { error } = await supabase.from('refund_requests').update(updates).eq('id', id);
      if (error) throw error;
    } catch (error) {
      console.error(error);
    }
  };

  const handleBulkUpdate = async (ids: string[], updates: Partial<RefundRequest>) => {
    try {
      const { error } = await supabase.from('refund_requests').update(updates).in('id', ids);
      if (error) throw error;
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  const handleBulkDelete = async (ids: string[]) => {
    try {
      const { error } = await supabase.from('refund_requests').delete().in('id', ids);
      if (error) throw error;
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  const handleCreate = async (newReq: any) => {
    try {
      const { error } = await supabase.from('refund_requests').insert([newReq]);
      if (error) throw error;
      setIsNewOpen(false);
    } catch (error) {
      console.error(error);
      alert('Failed to create request');
    }
  };

  if (authLoading) return (
    <div className="min-h-screen bg-premium-gray flex items-center justify-center">
       <div className="w-16 h-16 border-8 border-premium-orange border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!user) return <Login />;

  return (
    <div className="flex bg-premium-gray min-h-screen font-sans overflow-hidden">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onNewRequest={() => setIsNewOpen(true)} 
      />
      <div className="flex-1 flex flex-col h-screen overflow-hidden px-6 md:px-10 lg:px-14">
        <Header onNewRequest={() => setIsNewOpen(true)} />
        <main className="flex-1 overflow-y-auto pb-20 scrollbar-hide">
          <motion.div 
            key={activeTab}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {activeTab === 'dashboard' && (
              <>
                <DashboardGrid 
                  stats={stats} 
                  onProcessNow={() => setActiveTab('requests')} 
                />
                <ActivityManager 
                  refunds={refunds} 
                  onViewDetails={(r) => { setSelectedRefund(r); setIsDetailsOpen(true); }} 
                  onBulkUpdate={handleBulkUpdate}
                  onBulkDelete={handleBulkDelete}
                />
              </>
            )}
            {activeTab === 'requests' && (
              <ActivityManager 
                refunds={refunds} 
                onViewDetails={(r) => { setSelectedRefund(r); setIsDetailsOpen(true); }} 
                onBulkUpdate={handleBulkUpdate}
                onBulkDelete={handleBulkDelete}
              />
            )}
            {activeTab === 'analytics' && (
              <AnalyticsView refunds={refunds} />
            )}
            {activeTab === 'settings' && (
              <SettingsView />
            )}
          </motion.div>
        </main>
      </div>

      <DetailsModal 
        refund={selectedRefund}
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        onUpdate={handleUpdate}
      />

      <NewRequestModal 
        isOpen={isNewOpen}
        onClose={() => setIsNewOpen(false)}
        onSubmit={handleCreate}
      />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <DashboardContent />
    </AuthProvider>
  );
}

export default App;
