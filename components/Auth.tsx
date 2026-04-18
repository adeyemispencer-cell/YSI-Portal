
import React, { useState } from 'react';
import { Member, AdminRole } from '../types';
import { Button } from './ui/Button';
import { createNotification } from '../services/notificationService';

interface AuthProps {
  onLogin: (user: Member, remember: boolean) => void;
}

type AuthMode = 'LOGIN' | 'REGISTER';

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<AuthMode>('LOGIN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [birthday, setBirthday] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);

  const getUsers = (): Member[] => {
    const stored = localStorage.getItem('ysi_users');
    return stored ? JSON.parse(stored) : [];
  };

  const validateAge = (dob: string): boolean => {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age >= 18;
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      const users = getUsers();
      const userIdx = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

      if (userIdx !== -1) {
        const user = users[userIdx];
        if (user.status === 'rejected') {
           setError("Access moderated by the Palace.");
           setIsLoading(false);
           return;
        }
        const updatedUser = { ...user, lastActive: Date.now() };
        users[userIdx] = updatedUser;
        localStorage.setItem('ysi_users', JSON.stringify(users));
        onLogin(updatedUser, keepSignedIn);
      } else {
        setError("Invalid credentials.");
      }
      setIsLoading(false);
    }, 800);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !name || !birthday) { setError("All fields required."); return; }
    
    if (!validateAge(birthday)) {
      setError("Must be 18+ to join the Supreme Indigenes.");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      const users = getUsers();
      if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
        setError("Account already exists.");
        setIsLoading(false);
        return;
      }

      const isAdmin = email.toLowerCase().includes('admin');
      const newUser: Member = {
        id: crypto.randomUUID(),
        memberId: `YSI-${Math.floor(100000 + Math.random() * 900000)}`,
        name,
        email,
        password,
        birthday,
        lastPasswordReset: Date.now(),
        isPaidMember: false,
        status: 'pending',
        paymentHistory: [],
        dues: {},
        isAdmin,
        adminRole: isAdmin ? 'SUPER' : null,
        permissions: isAdmin ? ['APPROVE_MEMBER', 'ASSIGN_ROLES', 'MANAGE_FINANCES', 'CREATE_POST', 'VIEW_LOGS'] : [],
        onboardingComplete: false,
        role: isAdmin ? 'SUPER' : 'MEMBER',
        joinDate: Date.now(),
        lastActive: Date.now(),
      };

      localStorage.setItem('ysi_users', JSON.stringify([...users, newUser]));
      createNotification("New Indigene Application", `${name} seeks entry into the portal.`, 'MEMBER_JOIN');
      onLogin(newUser, keepSignedIn);
      setIsLoading(false);
    }, 1000);
  };

  const handleDevLogin = () => {
    const users = getUsers();
    let devUser = users.find(u => u.email === 'dev@ysi.org');
    if (!devUser) {
      devUser = {
        id: 'dev-user-id',
        memberId: 'YSI-DEV-001',
        name: 'Grand Vizier',
        email: 'dev@ysi.org',
        password: 'password',
        birthday: '1980-01-01',
        status: 'active',
        isAdmin: true,
        adminRole: 'SUPER',
        tribe: 'Oyo',
        profession: 'Software Lead',
        role: 'SUPER',
        bio: 'Overseeing the digital community platform.',
        isPaidMember: true,
        paymentHistory: [{ id: 'init', date: Date.now(), amount: 100, description: 'Subscription' }],
        dues: {},
        onboardingComplete: true,
        joinDate: Date.now() - 86400000 * 30,
        lastActive: Date.now(),
        permissions: ['APPROVE_MEMBER', 'ASSIGN_ROLES', 'MANAGE_FINANCES', 'CREATE_POST', 'VIEW_LOGS']
      };
      localStorage.setItem('ysi_users', JSON.stringify([...users, devUser]));
    }
    onLogin(devUser, true);
  };

  return (
    <div className="h-full flex items-center justify-center p-4 bg-obsidian-light overflow-hidden relative">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/black-linen.png')] opacity-20"></div>
      <div className="regal-card p-8 rounded-md w-full max-w-[400px] relative z-10 border-gold-border/40 backdrop-blur-xl bg-obsidian/80">
        <div className="text-center mb-8">
          <div className="gold-bg p-3 mb-2 rounded-sm shadow-[0_0_20px_rgba(191,149,63,0.3)]">
            <h1 className="text-[14px] md:text-base font-black text-royal-950 font-serif uppercase tracking-widest leading-none"> Yoruba Supreme Indigenes </h1>
          </div>
          <p className="text-gold-mid/40 uppercase text-[8px] font-bold tracking-[0.2em] font-sans"> {mode === 'LOGIN' ? 'Portal Entry' : 'Inscribe Application'} </p>
        </div>
        
        {error && <div className="mb-4 bg-red-950/40 text-red-400 p-3 rounded-sm border border-red-500/30 text-[9px] font-bold uppercase tracking-widest text-center animate-shake font-sans"> ⚠️ {error} </div>}

        <form onSubmit={mode === 'LOGIN' ? handleLogin : handleRegister} className="space-y-4 text-left">
          {mode === 'REGISTER' && (
            <>
              <div>
                <label className="block text-[8px] font-bold uppercase text-gold-start mb-1 tracking-widest font-sans">Imperial Legal Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-black/40 p-3 border border-gold-border/20 rounded-sm focus:border-gold-mid outline-none text-white font-bold text-xs" required />
              </div>
              <div>
                <label className="block text-[8px] font-bold uppercase text-gold-start mb-1 tracking-widest font-sans">Date of Birth</label>
                <input type="date" value={birthday} onChange={e => setBirthday(e.target.value)} className="w-full bg-black/40 p-3 border border-gold-border/20 rounded-sm focus:border-gold-mid outline-none text-white font-bold text-xs" required />
              </div>
            </>
          )}
          <div>
            <label className="block text-[8px] font-bold uppercase text-gold-start mb-1 tracking-widest font-sans">Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-black/40 p-3 border border-gold-border/20 rounded-sm focus:border-gold-mid outline-none text-white font-bold text-xs" required />
          </div>
          <div>
            <label className="block text-[8px] font-bold uppercase text-gold-start mb-1 tracking-widest font-sans">Palace Key (Password)</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-black/40 p-3 border border-gold-border/20 rounded-sm focus:border-gold-mid outline-none text-white font-bold text-xs" required />
          </div>

          <div className="flex items-center gap-2 py-1">
             <input 
               type="checkbox" 
               id="remember" 
               checked={keepSignedIn} 
               onChange={(e) => setKeepSignedIn(e.target.checked)}
               className="w-3 h-3 accent-gold-mid"
             />
             <label htmlFor="remember" className="text-[9px] font-bold text-gold-mid/60 uppercase tracking-widest cursor-pointer font-sans">Remember My Lineage</label>
          </div>

          <Button type="submit" className="w-full py-4 text-xs font-sans" isLoading={isLoading}> {mode === 'LOGIN' ? 'Enter Portal' : 'Inscribe Account'} </Button>
        </form>

        <div className="mt-8 space-y-4">
          <button onClick={() => { setMode(mode === 'LOGIN' ? 'REGISTER' : 'LOGIN'); setError(''); }} className="w-full text-center text-[8px] font-bold text-gold-start/40 uppercase tracking-[0.2em] hover:text-gold-mid transition-colors font-sans" > {mode === 'LOGIN' ? "Create an account" : "Back to entry"} </button>
          <div className="pt-4 border-t border-gold-border/10">
            <button onClick={handleDevLogin} className="w-full py-3 bg-white/5 hover:bg-white/10 text-gold-mid/20 hover:text-gold-mid rounded-sm text-[8px] font-bold uppercase tracking-[0.2em] font-sans"> 🏛️ Vizier Entrance </button>
          </div>
        </div>
      </div>
    </div>
  );
};
