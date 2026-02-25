import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Lock, Mail, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

const SettingsView: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    displayName: user?.displayName || '',
    username: user?.username || '',
    password: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    const updates: any = {
      displayName: formData.displayName,
      username: formData.username,
    };
    
    if (formData.password) {
      updates.password = formData.password;
    }

    const success = await updateProfile(updates);
    if (success) {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }
    setIsSaving(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-premium-black">Account Settings</h2>
          <p className="text-premium-gray-dark font-medium mt-1">Manage your profile and security credentials</p>
        </div>
        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 bg-green-50 text-green-600 px-6 py-3 rounded-2xl font-bold text-sm shadow-sm"
          >
            <CheckCircle2 className="w-5 h-5" />
            Profile Updated Successfully
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Profile Card */}
        <div className="md:col-span-1 space-y-6">
          <div className="premium-card flex flex-col items-center text-center p-10 space-y-6">
            <div className="relative">
              <img 
                src={`https://ui-avatars.com/api/?name=${user?.displayName || user?.username}&background=FF5C35&color=fff&size=512`} 
                alt="Profile" 
                className="w-32 h-32 rounded-[2.5rem] object-cover shadow-2xl border-4 border-white"
              />
              <div className="absolute -bottom-2 -right-2 bg-black text-white p-2 rounded-xl shadow-lg">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-premium-black">{user?.displayName}</h3>
              <p className="text-[10px] font-bold text-premium-gray-dark uppercase tracking-widest mt-1">{user?.role}</p>
            </div>
          </div>
          
          <div className="premium-card p-8 bg-premium-gray/50 border border-premium-gray-light">
             <p className="text-[10px] font-bold text-premium-black uppercase tracking-widest mb-4">Security Status</p>
             <div className="space-y-4">
                <div className="flex items-center justify-between text-xs">
                   <span className="text-premium-gray-dark">Auth Level</span>
                   <span className="font-bold text-premium-black">Multi-tier</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                   <span className="text-premium-gray-dark">Data Access</span>
                   <span className="font-bold text-premium-black">Restricted</span>
                </div>
             </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="md:col-span-2">
          <form onSubmit={handleSubmit} className="premium-card p-12 space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-premium-black uppercase tracking-widest ml-6">Display Name</label>
                <div className="relative group">
                  <User className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-premium-gray-dark group-focus-within:text-premium-orange transition-colors" />
                  <input 
                    type="text" 
                    value={formData.displayName}
                    onChange={(e) => setFormData(p => ({...p, displayName: e.target.value}))}
                    className="w-full pl-16 pr-8 py-5 bg-premium-gray rounded-[2rem] border-none outline-none focus:ring-2 focus:ring-premium-orange transition-all text-lg font-medium"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-bold text-premium-black uppercase tracking-widest ml-6">Username</label>
                <div className="relative group">
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-premium-gray-dark group-focus-within:text-premium-orange transition-colors" />
                  <input 
                    type="text" 
                    value={formData.username}
                    onChange={(e) => setFormData(p => ({...p, username: e.target.value}))}
                    className="w-full pl-16 pr-8 py-5 bg-premium-gray rounded-[2rem] border-none outline-none focus:ring-2 focus:ring-premium-orange transition-all text-lg font-medium"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-bold text-premium-black uppercase tracking-widest ml-6">New Password</label>
              <div className="relative group">
                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-premium-gray-dark group-focus-within:text-premium-orange transition-colors" />
                <input 
                  type="password" 
                  value={formData.password}
                  onChange={(e) => setFormData(p => ({...p, password: e.target.value}))}
                  placeholder="Leave blank to keep current"
                  className="w-full pl-16 pr-8 py-5 bg-premium-gray rounded-[2rem] border-none outline-none focus:ring-2 focus:ring-premium-orange transition-all text-lg font-medium"
                />
              </div>
            </div>

            <div className="pt-6">
              <button 
                type="submit" 
                disabled={isSaving}
                className="w-full py-6 bg-premium-orange text-white font-bold rounded-[2rem] shadow-xl shadow-premium-orange/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-4 text-xl"
              >
                {isSaving ? 'Saving Changes...' : 'Update Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
