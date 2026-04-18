
import React, { useState, useEffect } from 'react';
import { Member } from '../types';
import { Button } from './ui/Button';
import { STORAGE_KEYS } from '../services/geminiService';

type SortOption = 'name' | 'tribe' | 'role' | 'joinDate' | 'lastActive';

interface MemberDirectoryProps {
  onNavigateToDM?: (memberId: string) => void;
}

export const MemberDirectory: React.FC<MemberDirectoryProps> = ({ onNavigateToDM }) => {
  const [members, setMembers] = useState<Member[]>([]);
  const [filter, setFilter] = useState('');
  const [tribeFilter, setTribeFilter] = useState('All');
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [showAdminsOnly, setShowAdminsOnly] = useState(false);

  useEffect(() => {
    const storedUsers = localStorage.getItem(STORAGE_KEYS.USERS);
    if (storedUsers) {
      const allUsers: Member[] = JSON.parse(storedUsers);
      setMembers(allUsers.filter(u => u.status === 'active'));
    }
  }, []);

  const tribes = ['All', ...new Set(members.map(m => m.tribe).filter(Boolean) as string[])];

  const filteredAndSortedMembers = members
    .filter(m => {
      const matchesName = m.name.toLowerCase().includes(filter.toLowerCase());
      const matchesTribe = tribeFilter === 'All' || m.tribe === tribeFilter;
      const matchesAdmin = !showAdminsOnly || m.isAdmin;
      return matchesName && matchesTribe && matchesAdmin;
    })
    .sort((a, b) => {
      if (sortBy === 'joinDate' || sortBy === 'lastActive') {
        return (b[sortBy] || 0) - (a[sortBy] || 0);
      }
      const valA = (a[sortBy] || '').toLowerCase();
      const valB = (b[sortBy] || '').toLowerCase();
      return valA.localeCompare(valB);
    });

  const handleStartDM = (memberId: string) => {
    localStorage.setItem('ysi_pending_dm_target', memberId);
    if (onNavigateToDM) onNavigateToDM(memberId);
  };

  return (
    <div className="space-y-4 animate-fade-in pb-10 text-left">
      <div className="regal-card p-4 rounded-md bg-obsidian-light relative overflow-hidden border-gold-border/40 shadow-xl">
        <h2 className="text-sm font-black font-serif gold-text mb-0.5 tracking-tight uppercase leading-none">Indigene Directory</h2>
        <p className="text-[7px] font-bold uppercase tracking-widest opacity-60 font-sans">Sovereign Registry</p>
        <div className="absolute top-0 right-0 opacity-10 text-5xl transform translate-x-3 -translate-y-3">👥</div>
      </div>

      <div className="space-y-3">
        <input type="text" value={filter} onChange={e => setFilter(e.target.value)} placeholder="Search indigenes..." className="w-full p-3 bg-black/10 border border-gold-border/15 rounded-sm text-[10px] font-bold outline-none font-sans" />
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="block text-[6px] font-black uppercase text-gold-mid/40 mb-1 ml-1 font-sans">Ancestry</label>
            <select value={tribeFilter} onChange={e => setTribeFilter(e.target.value)} className="w-full p-2.5 bg-black/20 border border-gold-border/15 rounded-sm text-[9px] font-bold outline-none text-gold-mid">
              {tribes.map(t => <option key={t} value={t} className="bg-obsidian text-white">{t}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-[6px] font-black uppercase text-gold-mid/40 mb-1 ml-1 font-sans">Order By</label>
            <select value={sortBy} onChange={e => setSortBy(e.target.value as SortOption)} className="w-full p-2.5 bg-black/20 border border-gold-border/15 rounded-sm text-[9px] font-bold outline-none text-gold-mid">
              <option value="name" className="bg-obsidian text-white">Name</option>
              <option value="joinDate" className="bg-obsidian text-white">Newest Indigenes</option>
              <option value="lastActive" className="bg-obsidian text-white">Most Active</option>
              <option value="tribe" className="bg-obsidian text-white">Ancestry</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {filteredAndSortedMembers.map(m => (
          <div key={m.id} className="regal-card rounded-md p-4 bg-white dark:bg-obsidian-panel border-gold-border/20 group cursor-pointer hover:border-gold-mid transition-colors shadow-sm" onClick={() => setSelectedMember(m)}>
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <div className="w-12 h-12 rounded-full border border-gold-border/30 overflow-hidden bg-black/5">
                   <img 
                      src={m.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(m.name)}`} 
                      className="w-full h-full object-cover"
                      style={m.photoSettings ? { transform: `scale(${m.photoSettings.scale / 100})`, objectPosition: `${m.photoSettings.x}% ${m.photoSettings.y}%` } : {}}
                   />
                </div>
                {m.isAdmin && <div className="absolute -bottom-1 -right-1 bg-gold-start text-white w-4 h-4 rounded-full flex items-center justify-center border border-white text-[7px] shadow-sm">👑</div>}
              </div>
              <div className="flex-1 min-w-0 text-left">
                <div className="flex justify-between items-start mb-0.5">
                   <h3 className="text-[11px] font-black text-royal-950 dark:text-white font-serif truncate uppercase tracking-tight">Supreme {m.name}</h3>
                   <span className="text-[7px] font-black text-gold-heritage dark:text-gold-mid bg-gold-start/10 px-2 py-0.5 rounded-sm border border-gold-border/10 tracking-widest whitespace-nowrap">
                      ID: {m.memberId}
                   </span>
                </div>
                <p className="text-[7px] font-bold uppercase tracking-[0.1em] text-gold-heritage dark:text-gold-mid opacity-70 truncate font-sans">
                  {m.adminRole === 'SUPER' ? 'Grand Sovereign' : (m.role || 'Active Member')} • Joined {new Date(m.joinDate).getFullYear()}
                </p>
                <div className="flex items-center gap-1.5 mt-1">
                   <span className="text-[6px] font-bold text-gray-400 uppercase tracking-widest border border-gray-400/20 px-1 rounded-sm">{m.tribe || 'Lineage Unset'}</span>
                   {m.isPaidMember && <span className="text-[6px] font-bold text-green-500 uppercase tracking-widest">Patron</span>}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedMember && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/85 backdrop-blur-md animate-fade-in" onClick={() => setSelectedMember(null)}>
          <div className="regal-card w-full max-w-[340px] p-8 bg-obsidian-light border-gold-border/60 shadow-2xl flex flex-col items-center relative rounded-xl" onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelectedMember(null)} className="absolute top-5 right-5 text-gold-mid/40 text-lg">✕</button>
            <div className="relative mb-6">
              <div className="w-24 h-24 rounded-full border-4 border-gold-heritage overflow-hidden bg-black/20">
                 <img 
                    src={selectedMember.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedMember.name)}`} 
                    className="w-full h-full object-cover"
                    style={selectedMember.photoSettings ? { transform: `scale(${selectedMember.photoSettings.scale / 100})`, objectPosition: `${selectedMember.photoSettings.x}% ${selectedMember.photoSettings.y}%` } : {}}
                 />
              </div>
              <div className="absolute -bottom-2 right-0 left-0 flex justify-center">
                 <span className="bg-gold-start text-royal-950 px-3 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest shadow-lg border border-white">{selectedMember.memberId}</span>
              </div>
            </div>
            <h3 className="text-xl font-black gold-text font-serif uppercase mb-1">Supreme {selectedMember.name}</h3>
            <p className="text-[9px] font-black text-gold-mid/60 uppercase tracking-[0.3em] mb-4">
               {selectedMember.adminRole === 'SUPER' ? 'Grand Sovereign' : (selectedMember.role || 'Active Member')}
            </p>
            <div className="w-full space-y-3 mb-6 text-left">
              <div className="bg-gold-start/[0.03] p-4 rounded-md border border-gold-border/10">
                <p className="text-[10px] text-gray-300 italic font-sans leading-relaxed">"{selectedMember.bio || 'Ancestral narrative pending.'}"</p>
              </div>
              <div className="grid grid-cols-1 gap-2 text-[7px] font-black uppercase text-gold-mid/40">
                <div className="flex justify-between border-b border-gold-border/5 pb-1"><span>Ancestry:</span> <span className="text-white">{selectedMember.tribe || 'N/A'}</span></div>
                <div className="flex justify-between border-b border-gold-border/5 pb-1"><span>Inducted:</span> <span className="text-white">{new Date(selectedMember.joinDate).toLocaleDateString()}</span></div>
                <div className="flex justify-between"><span>Last Active:</span> <span className="text-white">{new Date(selectedMember.lastActive).toLocaleDateString()}</span></div>
              </div>
            </div>
            <div className="w-full flex flex-col gap-2">
              <Button onClick={() => handleStartDM(selectedMember.id)} className="w-full py-3">Send Direct Dispatch</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
