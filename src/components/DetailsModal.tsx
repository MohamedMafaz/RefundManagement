import React, { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  ShieldAlert, 
  CreditCard
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { type RefundRequest } from '../types';
import { cn } from '../lib/utils';

interface DetailsModalProps {
  refund: RefundRequest | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<RefundRequest>) => Promise<void>;
}

const DetailsModal: React.FC<DetailsModalProps> = ({ refund, isOpen, onClose, onUpdate }) => {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [last4Digits, setLast4Digits] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [finalizedDate, setFinalizedDate] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<RefundRequest['refund_status']>('pending');
  const [paymentStatus, setPaymentStatus] = useState<RefundRequest['payment_verified']>('unverified');
  const [isFraud, setIsFraud] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (refund) {
      setCustomerName(refund.customer_name || '');
      setCustomerEmail(refund.customer_email || '');
      setLast4Digits(refund.last4_card_digits || '');
      setIssueDate(refund.issue_date || '');
      setTargetDate(refund.refund_scheduled_date || '');
      setFinalizedDate(refund.refund_processed_date || '');
      setNotes(refund.internal_notes || '');
      setStatus(refund.refund_status);
      setPaymentStatus(refund.payment_verified || 'unverified');
      setIsFraud(refund.fraud_flag);
    }
  }, [refund]);



  const handleSave = async () => {
    if (!refund) return;
    setIsSaving(true);
    try {
      await onUpdate(refund.id, {
        customer_name: customerName,
        customer_email: customerEmail,
        last4_card_digits: last4Digits,
        issue_date: issueDate,
        refund_scheduled_date: targetDate,
        refund_processed_date: status === 'done' ? (finalizedDate || new Date().toISOString()) : (status === 'pending' ? null : finalizedDate),
        internal_notes: notes,
        refund_status: status,
        payment_verified: paymentStatus,
        fraud_flag: isFraud,
      });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };


  if (!refund) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/40 backdrop-blur-md" />
           <motion.div initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 10 }} className="bg-white w-full max-w-[950px] rounded-[2.5rem] shadow-2xl overflow-hidden relative flex flex-col max-h-[95vh]">
             
             {/* Header - Editable */}
             <div className="px-10 py-6 border-b border-premium-gray-light flex items-center justify-between">
                <div className="flex items-center gap-6 grow">
                  <div className="w-14 h-14 rounded-2xl bg-premium-gray flex items-center justify-center font-bold text-xl text-premium-orange shadow-inner shrink-0">
                    {customerName?.[0]}
                  </div>
                  <div className="space-y-1 grow max-w-xl">
                    <input 
                      value={customerName} 
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="text-2xl font-bold text-premium-black bg-transparent border-none outline-none focus:ring-0 w-full p-0"
                      placeholder="Customer Name"
                    />
                    <div className="flex items-center gap-3">
                       <input 
                         value={customerEmail} 
                         onChange={(e) => setCustomerEmail(e.target.value)}
                         className="text-xs text-premium-gray-dark font-medium bg-transparent border-none outline-none focus:ring-0 w-64 p-0 shrink-0"
                         placeholder="Email Address"
                       />
                       <div className="w-1 h-1 rounded-full bg-premium-gray-light shrink-0" />
                       <span className="px-2.5 py-0.5 bg-premium-gray rounded-full text-[8px] font-bold text-premium-black uppercase tracking-widest shrink-0">{status}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <button onClick={onClose} className="p-4 hover:bg-premium-gray rounded-2xl transition-colors">
                    <X className="w-6 h-6 text-premium-gray-dark" />
                  </button>
                </div>
             </div>

             <div className="flex-1 overflow-y-auto p-10 py-8 scrollbar-hide">
                <div className="space-y-8">
                    <div className="grid grid-cols-4 gap-4">
                       <div className="premium-card !p-4 flex flex-col gap-1 bg-premium-gray/30 border border-premium-gray-light">
                         <p className="text-[8px] font-bold text-premium-gray-dark uppercase tracking-widest">Card Ref</p>
                         <div className="flex items-center gap-1.5 mt-0.5">
                           <CreditCard className="w-3 h-3 text-premium-gray-dark" />
                           <input 
                             value={last4Digits} 
                             onChange={(e) => setLast4Digits(e.target.value.replace(/\D/g, '').slice(0, 4))}
                             className="text-xs font-bold text-premium-black bg-transparent border-none outline-none focus:ring-0 p-0 w-12"
                             placeholder="0000"
                           />
                         </div>
                       </div>
                       <div className="premium-card !p-4 flex flex-col gap-1 bg-premium-gray/30 border border-premium-gray-light">
                         <p className="text-[8px] font-bold text-premium-gray-dark uppercase tracking-widest">Issue Date</p>
                         <input 
                            type="date"
                            value={issueDate ? issueDate.split('T')[0] : ''}
                            onChange={(e) => setIssueDate(e.target.value ? new Date(e.target.value).toISOString() : '')}
                            className="text-[10px] font-bold text-premium-black bg-transparent border-none outline-none focus:ring-0 p-0 mt-0.5"
                         />
                       </div>
                       <div className="premium-card !p-4 flex flex-col gap-1 bg-premium-gray/30 border border-premium-gray-light">
                         <p className="text-[8px] font-bold text-premium-gray-dark uppercase tracking-widest">Target</p>
                         <input 
                            type="date"
                            value={targetDate ? targetDate.split('T')[0] : ''}
                            onChange={(e) => setTargetDate(e.target.value ? new Date(e.target.value).toISOString() : '')}
                            className="text-[10px] font-bold text-premium-black bg-transparent border-none outline-none focus:ring-0 p-0 mt-0.5"
                         />
                       </div>
                       <div className="premium-card !p-4 flex flex-col gap-1 bg-premium-gray/30 border border-premium-gray-light">
                         <p className="text-[8px] font-bold text-premium-gray-dark uppercase tracking-widest">Finalized</p>
                         <input 
                            type="date"
                            value={finalizedDate ? finalizedDate.split('T')[0] : ''}
                            onChange={(e) => setFinalizedDate(e.target.value ? new Date(e.target.value).toISOString() : '')}
                            className="text-[10px] font-bold text-green-600 bg-transparent border-none outline-none focus:ring-0 p-0 mt-0.5"
                         />
                       </div>
                    </div>

                  <div className="grid grid-cols-1 gap-8">
                     <div className="space-y-2.5">
                       <label className="text-[9px] font-bold text-premium-black uppercase tracking-widest ml-4">Internal Tracking Context</label>
                       <textarea 
                          value={notes} 
                          onChange={(e) => setNotes(e.target.value)} 
                          rows={3} 
                          className="w-full px-6 py-4 bg-premium-gray rounded-2xl border-none outline-none focus:ring-1 focus:ring-premium-orange transition-all resize-none text-sm" 
                        />
                     </div>
                  </div>
                </div>
             </div>

             {/* Footer Actions */}
             <div className="px-12 py-10 bg-premium-gray-light flex flex-col gap-8">
                <div className="flex items-center justify-between">
                   <div className="space-y-4">
                      <p className="text-[10px] font-bold text-premium-gray-dark uppercase tracking-[0.2em] ml-2">Refund status</p>
                      <div className="flex gap-4">
                         {['pending', 'scheduled', 'done'].map((s) => (
                           <button key={s} onClick={() => setStatus(s as any)} className={cn("px-8 py-3 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all", status === s ? "bg-black text-white shadow-lg" : "bg-white text-premium-gray-dark hover:bg-premium-gray")}>
                             {s}
                           </button>
                         ))}
                      </div>
                   </div>

                   <div className="space-y-4">
                      <p className="text-[10px] font-bold text-premium-gray-dark uppercase tracking-[0.2em] ml-2">Payment Verification</p>
                      <div className="flex gap-4">
                         {['unverified', 'pending', 'verified', 'failed'].map((v) => (
                           <button key={v} onClick={() => setPaymentStatus(v as any)} className={cn(
                             "px-6 py-3 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all",
                             paymentStatus === v ? (
                               v === 'verified' ? "bg-green-600 text-white shadow-lg" :
                               v === 'failed' ? "bg-red-600 text-white shadow-lg" :
                               "bg-black text-white shadow-lg"
                             ) : "bg-white text-premium-gray-dark hover:bg-premium-gray"
                           )}>
                             {v}
                           </button>
                         ))}
                      </div>
                   </div>
                </div>
                
                <div className="flex items-center justify-between border-t border-premium-gray-light pt-6">
                   <button onClick={() => setIsFraud(!isFraud)} className={cn("px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 transition-all", isFraud ? "bg-red-50 text-red-600 border border-red-100" : "bg-premium-orange/5 text-premium-orange hover:bg-premium-orange/10")}>
                      <ShieldAlert className="w-4 h-4" />
                      {isFraud ? 'Security Alert Active' : 'Report Security Concern'}
                   </button>
                   <button onClick={handleSave} disabled={isSaving} className="px-10 py-3 bg-premium-orange text-white font-bold rounded-xl shadow-lg shadow-premium-orange/20 hover:scale-[1.02] active:scale-98 transition-all text-xs flex items-center gap-2 uppercase tracking-widest">
                      <Save className="w-4 h-4" />
                      {isSaving ? 'Saving...' : 'Save Changes'}
                   </button>
                </div>
             </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default DetailsModal;
