
import React from 'react';
import { Member } from '../types';
import { STORAGE_KEYS } from '../services/geminiService';

interface WaitingRoomProps {
  onLogout: () => void;
}

export const WaitingRoom: React.FC<WaitingRoomProps> = ({ onLogout }) => {
  
  const handleSimulateApproval = () => {
  const userStr = localStorage.getItem(STORAGE_KEYS.CURRENT_USER) || 
                  sessionStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  
  if (!userStr) return;
  
  const currentUser: Member = JSON.parse(userStr);
  
  const updatedUser: Member = { 
    ...currentUser, 
    status: 'active' as MemberStatus,
    role: 'Active Member',
    permissions: ['CREATE_POST', 'LIKE_POST', 'COMMENT_POST', 'COMMENT_POST', 'VIEW_LOGS'],
    onboardingComplete: true,
    isPaidMember: true
  };

  // Update both storages
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedUser));
  sessionStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedUser));

  // Update the full users list
  const allUsers: Member[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
  const updatedList = allUsers.map(u => 
    u.id === updatedUser.id ? updatedUser : u
  );
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updatedList));

  // Force full reload
  window.location.reload();
};
  return (
    <div className="min-h-screen bg-obsidian-light flex items-center justify-center p-4 text-center">
      <div className="regal-card p-10 rounded-md w-full max-w-[400px] bg-obsidian/80 backdrop-blur-xl border-gold-border/40 animate-fade-in flex flex-col items-center">
        <div className="mb-6 relative">
          <div className="absolute inset-0 bg-gold-start blur-[40px] opacity-20 animate-pulse"></div>
          <img src="https://file-service.aistudio.google.com/file/files/978h4g5j2k3l" className="w-20 h-20 relative z-10" />
        </div>
        
        <h1 className="text-xl font-black gold-text font-serif uppercase tracking-widest mb-4 leading-tight">Identity Verification in Progress</h1>
        
        <div className="p-4 bg-gold-start/5 border border-gold-border/10 rounded-sm mb-6">
          <p className="text-[10px] text-gold-mid/80 font-sans leading-relaxed">
            Your comprehensive profile has been submitted to the community leads. 
            Once your ancestry and credentials are verified, you will be granted a full access pass to the hub.
          </p>
        </div>

        <div className="flex items-center gap-2 mb-8">
          <span className="w-1.5 h-1.5 bg-gold-mid rounded-full animate-bounce"></span>
          <span className="w-1.5 h-1.5 bg-gold-mid rounded-full animate-bounce [animation-delay:0.2s]"></span>
          <span className="w-1.5 h-1.5 bg-gold-mid rounded-full animate-bounce [animation-delay:0.4s]"></span>
          <span className="text-[8px] font-bold uppercase text-gold-mid/40 tracking-widest ml-2 font-sans">Awaiting Approval</span>
        </div>

        <div className="w-full space-y-3">
          <button 
            onClick={handleSimulateApproval}
            className="w-full py-3 bg-gold-start/10 border border-gold-border/20 rounded-sm text-[8px] font-black uppercase text-gold-mid tracking-[0.2em] hover:bg-gold-start/20 transition-all"
          >
            🛠️ Tester: Simulate Admin Approval
          </button>
          
          <button onClick={onLogout} className="text-[8px] font-bold text-red-500 opacity-60 hover:opacity-100 uppercase tracking-widest transition-all font-sans">
            Sign Out of Portal
          </button>
        </div>
      </div>
    </div>
  );
};
