import React, { useState } from 'react';
import { X, Save, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { type RefundRequest } from '../types';
import { cn } from '../lib/utils';

interface NewRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (request: Omit<RefundRequest, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
}

const NewRequestModal: React.FC<NewRequestModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_email: '',
    station: '',
    complaint_category: 'Refund Request',
    last4_card_digits: '',
    issue_date: new Date().toISOString().split('T')[0],
    refund_status: 'pending' as RefundRequest['refund_status'],
    internal_notes: '',
    payment_verified: 'unverified' as RefundRequest['payment_verified'],
    fraud_flag: false,
    details_completed: true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(formData as any);
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-md"
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="bg-white w-full max-w-[800px] rounded-[3.5rem] shadow-2xl overflow-hidden relative flex flex-col max-h-[90vh]"
          >
            <div className="px-12 py-10 border-b border-premium-gray-light flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-premium-black">New Request</h2>
                <p className="text-premium-gray-dark font-medium mt-1">Create a manual refund entry</p>
              </div>
              <button onClick={onClose} className="p-4 hover:bg-premium-gray rounded-2xl transition-colors">
                <X className="w-6 h-6 text-premium-gray-dark" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-12 pt-10 space-y-10 scrollbar-hide">
              <div className="grid grid-cols-2 gap-10">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-premium-black uppercase tracking-[0.2em] ml-6">Customer Name</label>
                  <input 
                    name="customer_name"
                    value={formData.customer_name}
                    onChange={(e) => setFormData(p => ({...p, customer_name: e.target.value}))}
                    placeholder="Enter full name"
                    className="premium-input text-lg"
                    required
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-premium-black uppercase tracking-[0.2em] ml-6">Email Address</label>
                  <input 
                    name="customer_email"
                    type="email"
                    value={formData.customer_email}
                    onChange={(e) => setFormData(p => ({...p, customer_email: e.target.value}))}
                    placeholder="name@company.com"
                    className="premium-input text-lg"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-10">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-premium-black uppercase tracking-[0.2em] ml-6">Station / Platform</label>
                  <input 
                    name="station"
                    value={formData.station}
                    onChange={(e) => setFormData(p => ({...p, station: e.target.value}))}
                    placeholder="e.g. Station Alpha"
                    className="premium-input text-lg"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-premium-black uppercase tracking-[0.2em] ml-6">Card Last 4 Digits</label>
                  <input 
                    name="last4_card_digits"
                    maxLength={4}
                    value={formData.last4_card_digits}
                    onChange={(e) => setFormData(p => ({...p, last4_card_digits: e.target.value}))}
                    placeholder="0000"
                    className="premium-input text-lg font-mono tracking-widest"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-bold text-premium-black uppercase tracking-[0.2em] ml-6">Internal Tracking Notes</label>
                <textarea 
                  name="internal_notes"
                  value={formData.internal_notes}
                  onChange={(e) => setFormData(p => ({...p, internal_notes: e.target.value}))}
                  rows={4}
                  placeholder="Describe the issue or reason for refund..."
                  className="w-full px-8 py-6 bg-premium-gray rounded-[2rem] border-none outline-none focus:ring-2 focus:ring-premium-orange transition-all resize-none text-lg"
                />
              </div>

              <div className="flex gap-10 py-4 ml-6">
                <label className="flex items-center gap-4 cursor-pointer group">
                  <div className={cn(
                    "w-8 h-8 rounded-xl border-2 transition-all flex items-center justify-center",
                    formData.payment_verified ? "bg-premium-orange border-premium-orange" : "border-premium-gray-dark group-hover:border-premium-orange"
                  )}>
                    <input 
                      type="checkbox" 
                      className="hidden"
                      checked={formData.payment_verified === 'verified'}
                      onChange={(e) => setFormData(p => ({...p, payment_verified: e.target.checked ? 'verified' : 'unverified'}))}
                    />
                    {formData.payment_verified === 'verified' && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}><ShieldCheck className="w-5 h-5 text-white" /></motion.div>}
                  </div>
                  <span className="text-sm font-bold text-premium-black uppercase tracking-widest">Payment Verified</span>
                </label>
              </div>

              <div className="pt-10 flex gap-4">
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="flex-1 py-6 bg-premium-orange text-white font-bold rounded-3xl shadow-xl shadow-premium-orange/30 hover:brightness-110 transition-all flex items-center justify-center gap-4 text-xl"
                >
                  <Save className="w-6 h-6" />
                  {isSubmitting ? 'Creating...' : 'Create Entry'}
                </button>
                <button 
                  type="button" 
                  onClick={onClose}
                  className="px-10 py-6 bg-premium-gray-light text-premium-black font-bold rounded-3xl hover:bg-premium-gray transition-all text-xl"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default NewRequestModal;
