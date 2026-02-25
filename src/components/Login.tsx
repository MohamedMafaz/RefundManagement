import { useState } from 'react';
import { User, ShieldAlert, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoggingIn(true);
    
    // Artificial delay for premium feel
    setTimeout(async () => {
      const success = await login(username, password);
      if (!success) {
        setError('Invalid credentials. Access restricted.');
        setIsLoggingIn(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-premium-gray flex items-center justify-center p-6 font-sans">
      <div className="bg-white w-full max-w-[500px] rounded-[3.5rem] shadow-premium p-12 flex flex-col items-center animate-in fade-in zoom-in duration-500">
        <div className="w-20 h-20 bg-black rounded-[2rem] flex items-center justify-center mb-10 shadow-xl shadow-black/20">
          <span className="text-white text-3xl font-bold">Rº</span>
        </div>
        
        <h2 className="text-4xl font-bold text-premium-black mb-2">Refund System</h2>
        <p className="text-premium-gray-dark font-medium mb-12">Authorized Access Only</p>

        <form onSubmit={handleSubmit} className="w-full space-y-6">
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-premium-black uppercase tracking-[0.2em] ml-6">Admin Username</label>
            <div className="relative group">
              <User className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-premium-gray-dark group-focus-within:text-premium-orange transition-colors" />
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="w-full pl-16 pr-8 py-6 bg-premium-gray rounded-3xl border-none focus:ring-4 focus:ring-premium-orange/10 outline-none text-lg transition-all"
                required
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-bold text-premium-black uppercase tracking-[0.2em] ml-6">Security Password</label>
            <div className="relative group">
              <ArrowRight className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-premium-gray-dark group-focus-within:text-premium-orange transition-colors" />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-16 pr-8 py-6 bg-premium-gray rounded-3xl border-none focus:ring-4 focus:ring-premium-orange/10 outline-none text-lg transition-all"
                required
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-3 px-6 py-4 bg-red-50 text-red-600 rounded-2xl text-[10px] font-bold uppercase tracking-widest border border-red-100 animate-shake">
              <ShieldAlert className="w-5 h-5 transition-transform" />
              {error}
            </div>
          )}

          <button 
            type="submit" 
            disabled={isLoggingIn}
            className="w-full py-6 bg-premium-orange text-white font-bold rounded-3xl shadow-2xl shadow-premium-orange/30 hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-4 text-lg disabled:opacity-50"
          >
            {isLoggingIn ? (
              <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                Login to Console
                <ArrowRight className="w-6 h-6" />
              </>
            )}
          </button>
        </form>

        <div className="mt-12 pt-10 border-t border-premium-gray-light w-full">
          <p className="text-[10px] font-bold text-premium-gray-dark uppercase tracking-[0.2em] mb-4 text-center">Authorized Operators</p>
          <div className="flex flex-wrap justify-center gap-2">
            {['mafaz', 'ashok', 'fahamidha'].map(u => (
              <span key={u} className="px-5 py-2.5 bg-premium-gray rounded-full text-[10px] font-bold text-black border border-premium-gray-light uppercase tracking-widest">{u}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
