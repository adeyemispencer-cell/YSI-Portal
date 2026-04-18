
import React, { useState, useEffect, useRef } from 'react';
import { Member, Notification, Post, Permission, AdminRole, MemberStatus } from '../types';
import { Button } from './ui/Button';
import { getNotifications, createNotification } from '../services/notificationService';
import { generateDailyWisdom, STORAGE_KEYS } from '../services/geminiService';

const PERMISSIONS_LIST: { id: Permission; label: string; icon: string; tier: 'Standard' | 'Elevated' | 'Imperial' }[] = [
  { id: 'CREATE_POST', label: 'Create Content', icon: '✍️', tier: 'Standard' },
  { id: 'LIKE_POST', label: 'Honor Posts', icon: '⚔️', tier: 'Standard' },
  { id: 'COMMENT_POST', label: 'Inscribe Comments', icon: '📜', tier: 'Standard' },
  { id: 'APPROVE_MEMBER', label: 'Approve Members', icon: '🛡️', tier: 'Elevated' },
  { id: 'moderation_access', label: 'Post Moderation', icon: '⚖️', tier: 'Elevated' },
  { id: 'MANAGE_FINANCES', label: 'Treasury Vault', icon: '💰', tier: 'Elevated' },
  { id: 'attendance_access', label: 'Attendance Ledger', icon: '📝', tier: 'Elevated' },
  { id: 'directory_access', label: 'Full Directory', icon: '👥', tier: 'Elevated' },
  { id: 'ASSIGN_ROLES', label: 'Assign Mandates', icon: '🔑', tier: 'Imperial' },
  { id: 'VIEW_LOGS', label: 'Imperial Chronicles', icon: '🗒️', tier: 'Imperial' },
  { id: 'master_access', label: 'Master Key Control', icon: '🏛️', tier: 'Imperial' },
];

const ROLE_TEMPLATES: Record<string, Permission[]> = {
  'SECRETARY': ['APPROVE_MEMBER', 'attendance_access', 'directory_access', 'CREATE_POST', 'LIKE_POST', 'COMMENT_POST'],
  'TREASURER': ['MANAGE_FINANCES', 'treasury_access', 'CREATE_POST', 'LIKE_POST', 'COMMENT_POST'],
  'PRO': ['moderation_access', 'CREATE_POST', 'LIKE_POST', 'COMMENT_POST'],
  'ADMIN': ['APPROVE_MEMBER', 'moderation_access', 'directory_access', 'CREATE_POST', 'LIKE_POST', 'COMMENT_POST'],
  'SUPER': PERMISSIONS_LIST.map(p => p.id),
  'MEMBER': ['CREATE_POST', 'LIKE_POST', 'COMMENT_POST']
};

export const AdminDashboard: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<Member | null>(null);
  const [users, setUsers] = useState<Member[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState<string>('');
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [transferTargetId, setTransferTargetId] = useState<string>('');
  
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Master Settings States
  const [masterLogo, setMasterLogo] = useState(localStorage.getItem(STORAGE_KEYS.MASTER_LOGO) || '');
  const [masterWisdom, setMasterWisdom] = useState(localStorage.getItem(STORAGE_KEYS.MASTER_WISDOM) || '');
  const [masterChapter, setMasterChapter] = useState(localStorage.getItem(STORAGE_KEYS.MASTER_CHAPTER) || '');
  const [masterMusic, setMasterMusic] = useState(localStorage.getItem(STORAGE_KEYS.MASTER_MUSIC) || '');
  const [isUpdatingMaster, setIsUpdatingMaster] = useState(false);

  useEffect(() => {
    loadData();
    const handleMasterUpdate = () => {
      setMasterLogo(localStorage.getItem(STORAGE_KEYS.MASTER_LOGO) || '');
      setMasterWisdom(localStorage.getItem(STORAGE_KEYS.MASTER_WISDOM) || '');
      setMasterChapter(localStorage.getItem(STORAGE_KEYS.MASTER_CHAPTER) || '');
      setMasterMusic(localStorage.getItem(STORAGE_KEYS.MASTER_MUSIC) || '');
    };
    window.addEventListener('ysi_master_update', handleMasterUpdate);
    return () => window.removeEventListener('ysi_master_update', handleMasterUpdate);
  }, []);

  const loadData = () => {
    const userStr = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    const u: Member | null = userStr ? JSON.parse(userStr) : null;
    setCurrentUser(u);

    const allUsers: Member[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    setUsers(allUsers);
    setPosts(JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS) || '[]'));

    const allowed = getTabsForUser(u);
    if (allowed.length > 0 && !activeTab) setActiveTab(allowed[0].id);
  };

  const hasPerm = (u: Member | null, perm: Permission): boolean => {
    if (!u) return false;
    if (u.adminRole === 'SUPER') return true;
    return (u.permissions || []).includes(perm);
  };

  const getTabsForUser = (u: Member | null) => {
    const tabs = [];
    if (hasPerm(u, 'APPROVE_MEMBER')) tabs.push({ id: 'ACCESS', label: 'Registry Hub', icon: '🛡️' });
    if (hasPerm(u, 'moderation_access')) tabs.push({ id: 'CONTENT', label: 'Moderation', icon: '✍️' });
    if (hasPerm(u, 'MANAGE_FINANCES')) tabs.push({ id: 'TREASURY', label: 'Treasury', icon: '💰' });
    if (hasPerm(u, 'master_access')) tabs.push({ id: 'MASTER', label: 'Master Key', icon: '🏛️' });
    if (hasPerm(u, 'attendance_access')) tabs.push({ id: 'ATTENDANCE', label: 'Attendance', icon: '📝' });
    if (hasPerm(u, 'directory_access')) tabs.push({ id: 'INDIGENES', label: 'Directory', icon: '👥' });
    if (hasPerm(u, 'ASSIGN_ROLES')) tabs.push({ id: 'SYSTEM', label: 'Mandates', icon: '🔑' });
    if (hasPerm(u, 'VIEW_LOGS')) tabs.push({ id: 'ALERTS', label: 'Chronicles', icon: '🗒️' });
    return tabs;
  };

  const syncUsers = (updatedUsers: Member[]) => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updatedUsers));
    setUsers(updatedUsers);
    const updatedSelf = updatedUsers.find(u => u.id === currentUser?.id);
    if (updatedSelf) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedSelf));
      setCurrentUser(updatedSelf);
    }
  };

  const handleApproveUser = (userId: string) => {
    const updatedUsers = users.map(u => u.id === userId ? { 
      ...u, 
      status: 'active' as MemberStatus,
      adminRole: u.adminRole || 'MEMBER',
      permissions: u.permissions.length > 0 ? u.permissions : ROLE_TEMPLATES['MEMBER']
    } : u);
    syncUsers(updatedUsers);
    
    const approvedUser = users.find(u => u.id === userId);
    if (approvedUser) {
      createNotification("Membership Active", `Welcome Supreme ${approvedUser.name}. Your account is now active in the Imperial Portal.`, 'SYSTEM');
    }
  };

  const handleApplyRoleTemplate = (userId: string, role: AdminRole) => {
    if (role === 'SUPER' && currentUser?.adminRole !== 'SUPER') {
      alert("Only the current Grand Sovereign can appoint a successor.");
      return;
    }
    const template = ROLE_TEMPLATES[role as string] || ROLE_TEMPLATES['MEMBER'];
    const updatedUsers = users.map(u => u.id === userId ? { 
      ...u, 
      adminRole: role, 
      permissions: template,
      isAdmin: role !== 'MEMBER' && role !== null
    } : u);
    syncUsers(updatedUsers);
  };

  const handleTogglePermission = (userId: string, perm: Permission) => {
    const permDetail = PERMISSIONS_LIST.find(p => p.id === perm);
    if (permDetail?.tier === 'Imperial' && currentUser?.adminRole !== 'SUPER') {
      alert("This honor key is reserved for the Grand Sovereign.");
      return;
    }

    const updatedUsers = users.map(u => {
      if (u.id !== userId) return u;
      const currentPerms = u.permissions || [];
      const newPerms = currentPerms.includes(perm) 
        ? currentPerms.filter(p => p !== perm) 
        : [...currentPerms, perm];
      
      return { 
        ...u, 
        permissions: newPerms, 
        isAdmin: newPerms.length > 0 || !!u.adminRole 
      };
    });
    syncUsers(updatedUsers);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setMasterLogo(ev.target?.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleTransferPower = () => {
    if (!transferTargetId || !currentUser) return;
    const target = users.find(u => u.id === transferTargetId);
    if (!target) return;

    if (!confirm(`SOVEREIGN SUCCESSION: Are you certain you wish to transfer the Grand Sovereign mandate to Supreme ${target.name}? Your master access will be revoked.`)) return;

    const updatedUsers = users.map(u => {
      if (u.id === currentUser.id) {
        return { ...u, adminRole: 'MEMBER' as AdminRole, permissions: ROLE_TEMPLATES['MEMBER'], isAdmin: false };
      }
      if (u.id === transferTargetId) {
        return { ...u, adminRole: 'SUPER' as AdminRole, permissions: ROLE_TEMPLATES['SUPER'], isAdmin: true };
      }
      return u;
    });

    syncUsers(updatedUsers);
    createNotification("Succession Complete", `The Grand Sovereignty has been passed to Supreme ${target.name}.`, 'SYSTEM');
    setActiveTab('ACCESS'); 
    alert("The transition is inscribed. Long live the new Grand Sovereign.");
  };

  const handleUpdateMasterSettings = () => {
    setIsUpdatingMaster(true);
    setTimeout(() => {
      localStorage.setItem(STORAGE_KEYS.MASTER_LOGO, masterLogo);
      localStorage.setItem(STORAGE_KEYS.MASTER_WISDOM, masterWisdom);
      localStorage.setItem(STORAGE_KEYS.MASTER_CHAPTER, masterChapter);
      localStorage.setItem(STORAGE_KEYS.MASTER_MUSIC, masterMusic);
      
      window.dispatchEvent(new Event('ysi_master_update'));
      setIsUpdatingMaster(false);
      alert("Imperial configurations synchronized.");
    }, 1000);
  };

  const handleForceWisdom = async () => {
    setIsUpdatingMaster(true);
    try {
      const wisdom = await generateDailyWisdom();
      setMasterWisdom(wisdom);
      localStorage.setItem(STORAGE_KEYS.MASTER_WISDOM, wisdom);
      window.dispatchEvent(new Event('ysi_master_update'));
    } finally {
      setIsUpdatingMaster(false);
    }
  };

  const getTierColor = (tier: string) => {
    switch(tier) {
      case 'Imperial': return 'text-purple-400 bg-purple-500/10 border-purple-500/20 shadow-[0_0_10px_rgba(168,85,247,0.2)]';
      case 'Elevated': return 'text-gold-mid bg-gold-mid/10 border-gold-mid/20';
      default: return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
    }
  };

  const pendingUsers = users.filter(u => u.status === 'intending');
  const activeMembers = users.filter(u => u.status === 'active');
  const filteredPosts = posts.filter(p => p.status === 'pending');
  const allowedTabs = getTabsForUser(currentUser);

  return (
    <div className="space-y-3 animate-fade-in pb-10 text-left">
      <div className="regal-card p-4 rounded-md bg-obsidian text-white relative overflow-hidden border-b-4 border-gold-border/40 shadow-xl">
        <h2 className="text-md font-serif font-black gold-text uppercase tracking-tight leading-none mb-1">
          {currentUser?.adminRole === 'SUPER' ? 'Grand Sovereignty (Master Key)' : 
           currentUser?.adminRole === 'TREASURER' ? 'Royal Treasury' :
           currentUser?.adminRole === 'SECRETARY' ? 'Imperial Secretariat' :
           currentUser?.adminRole === 'PRO' ? 'Imperial Communications' : 'Palace Governance'}
        </h2>
        <p className="text-[7px] font-bold uppercase tracking-widest opacity-60 italic font-sans">
          Sovereign Mandate • {activeTab} Control Active
        </p>
      </div>

      <div className="flex overflow-x-auto no-scrollbar gap-1 p-0.5 bg-black/10 rounded-sm">
        {allowedTabs.map(tab => (
          <AdminTab 
            key={tab.id}
            id={tab.id} 
            icon={tab.icon} 
            label={tab.label} 
            active={activeTab === tab.id} 
            onClick={setActiveTab} 
            badge={tab.id === 'ACCESS' ? pendingUsers.length : tab.id === 'CONTENT' ? filteredPosts.length : 0} 
          />
        ))}
      </div>

      <div className="animate-fade-in-up mt-4">
        {activeTab === 'MASTER' && (
          <div className="space-y-4">
             <div className="regal-card p-5 bg-obsidian-panel border-gold-border/30 space-y-6">
                <div className="flex justify-between items-center border-b border-gold-border/10 pb-3">
                   <h3 className="text-[9px] font-black uppercase text-gold-mid tracking-widest">Imperial Sovereignty Keys</h3>
                   <div className="text-[6px] font-black uppercase text-purple-400 tracking-[0.2em] animate-pulse">Palace Root Access</div>
                </div>

                <div className="space-y-6">
                   <div className="flex flex-col items-center gap-4 bg-black/20 p-6 rounded-md border border-gold-border/10 shadow-inner">
                      <div className="relative group">
                        <div className="w-24 h-24 rounded-full border-2 border-gold-mid overflow-hidden bg-black flex items-center justify-center shadow-[0_0_30px_rgba(191,149,63,0.1)] group-hover:shadow-[0_0_40px_rgba(191,149,63,0.3)] transition-all">
                           <img src={masterLogo} className="w-full h-full object-contain p-2" alt="Sacred Seal" />
                        </div>
                        <button 
                          onClick={() => logoInputRef.current?.click()}
                          className="absolute -bottom-2 -right-2 bg-gold-start text-royal-950 p-2 rounded-full border-2 border-black shadow-lg hover:scale-110 active:scale-90 transition-all text-sm"
                        >
                          📸
                        </button>
                      </div>
                      <div className="text-center">
                        <p className="text-[8px] font-black uppercase text-gold-mid mb-1">Palace Identity</p>
                        <p className="text-[6px] text-gray-500 font-bold uppercase tracking-widest">Inscribed Sacred Seal</p>
                      </div>
                      <input 
                        type="file" 
                        ref={logoInputRef} 
                        onChange={handleLogoUpload} 
                        className="hidden" 
                        accept="image/*" 
                      />
                   </div>

                   <div className="text-left">
                      <label className="block text-[7px] font-black uppercase text-gold-mid/60 mb-1.5 ml-1 tracking-widest">Chapter Designation</label>
                      <input type="text" value={masterChapter} onChange={e => setMasterChapter(e.target.value)} className="w-full p-3 bg-black/40 border border-gold-border/20 rounded-sm text-[10px] font-bold outline-none focus:border-gold-mid text-white" />
                   </div>

                   <div className="text-left">
                      <label className="block text-[7px] font-black uppercase text-gold-mid/60 mb-1.5 ml-1 tracking-widest">Chapter Anthem (Music URL)</label>
                      <input type="text" value={masterMusic} onChange={e => setMasterMusic(e.target.value)} className="w-full p-3 bg-black/40 border border-gold-border/20 rounded-sm text-[10px] font-bold outline-none focus:border-gold-mid text-white" />
                   </div>

                   <div className="text-left">
                      <div className="flex justify-between items-center mb-1.5">
                         <label className="text-[7px] font-black uppercase text-gold-mid/60 ml-1 tracking-widest">Daily Decree (Wisdom)</label>
                         <button onClick={handleForceWisdom} className="text-[6px] font-black uppercase text-gold-mid hover:underline">✨ Force Oracle Inscription</button>
                      </div>
                      <textarea value={masterWisdom} onChange={e => setMasterWisdom(e.target.value)} className="w-full p-3 bg-black/40 border border-gold-border/20 rounded-sm text-[10px] font-bold outline-none focus:border-gold-mid h-20 resize-none leading-relaxed text-white" />
                   </div>
                </div>

                <Button onClick={handleUpdateMasterSettings} isLoading={isUpdatingMaster} className="w-full py-4 text-[10px] shadow-xl">Synchronize Palace Mandates</Button>
                
                <div className="pt-6 border-t border-red-500/20 space-y-4">
                   <div className="flex items-center gap-2">
                      <span className="text-lg">👑</span>
                      <h4 className="text-[8px] font-black uppercase text-red-500 tracking-[0.2em]">Ceremony of Succession</h4>
                   </div>
                   <p className="text-[7px] text-gray-400 font-sans italic leading-relaxed mb-4">Choose a worthy indigene to inherit the Grand Sovereignty. Your access will be revoked.</p>
                   <div className="flex gap-2">
                      <select 
                        value={transferTargetId} 
                        onChange={e => setTransferTargetId(e.target.value)}
                        className="flex-1 bg-black/40 border border-gold-border/20 p-3 text-[10px] font-bold text-white rounded-sm outline-none"
                      >
                         <option value="">Select Successor...</option>
                         {activeMembers.filter(m => m.id !== currentUser?.id).map(m => (
                            <option key={m.id} value={m.id}>Supreme {m.name}</option>
                         ))}
                      </select>
                      <Button 
                        onClick={handleTransferPower} 
                        disabled={!transferTargetId}
                        className="px-6 bg-red-600 text-white border-none text-[9px]"
                      >
                         Execute Succession
                      </Button>
                   </div>
                </div>
             </div>
          </div>
        )}

        {activeTab === 'SYSTEM' && (
          <div className="space-y-4">
             <div className="regal-card p-4 bg-obsidian-panel border-gold-border/30 space-y-4">
                <div className="flex justify-between items-center border-b border-gold-border/10 pb-2">
                   <h3 className="text-[9px] font-black uppercase text-gold-mid tracking-widest">Inscribe Mandates</h3>
                   <div className="text-[6px] font-black uppercase text-gold-mid/40">Credential Delegation</div>
                </div>
                
                <div className="space-y-2">
                  {users.filter(u => u.status === 'active').map(m => (
                    <div key={m.id} className={`p-3 rounded-sm border transition-all ${editingUserId === m.id ? 'bg-gold-start/5 border-gold-mid shadow-lg' : 'bg-black/20 border-gold-border/10 opacity-80'}`}>
                       <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                             <img src={m.photoUrl || `https://ui-avatars.com/api/?name=${m.name}`} className="w-6 h-6 rounded-full border border-gold-border/20" />
                             <div>
                                <p className="text-[9px] font-black text-white uppercase">Supreme {m.name}</p>
                                <p className={`text-[6px] font-black uppercase tracking-widest ${m.adminRole === 'SUPER' ? 'text-purple-400' : 'text-gold-mid opacity-60'}`}>{m.adminRole || 'MEMBER'}</p>
                             </div>
                          </div>
                          <button onClick={() => setEditingUserId(editingUserId === m.id ? null : m.id)} className="text-[7px] font-black uppercase text-gold-mid hover:underline">
                             {editingUserId === m.id ? 'Close' : 'Adjust'}
                          </button>
                       </div>
                       
                       {editingUserId === m.id && (
                          <div className="mt-4 animate-fade-in border-t border-gold-border/10 pt-4 space-y-6">
                             <div>
                                <label className="block text-[7px] font-black uppercase text-gray-500 mb-2 tracking-widest">Palace Role Presets</label>
                                <div className="grid grid-cols-2 gap-2">
                                  {Object.keys(ROLE_TEMPLATES)
                                    .filter(role => role !== 'SUPER' || currentUser?.adminRole === 'SUPER')
                                    .map(role => (
                                    <button 
                                      key={role} 
                                      onClick={() => handleApplyRoleTemplate(m.id, role as AdminRole)}
                                      className={`p-2.5 text-[7px] font-black uppercase border rounded-sm transition-all ${m.adminRole === role ? 'gold-bg text-royal-950 border-gold-mid shadow-lg' : 'bg-black/40 text-gray-500 border-gold-border/10 hover:text-white'}`}
                                    >
                                      {role}
                                    </button>
                                  ))}
                                </div>
                             </div>
                             
                             <div>
                                <label className="block text-[7px] font-black uppercase text-gray-500 mb-2 tracking-widest">Individual Sovereignty Keys</label>
                                <div className="grid grid-cols-1 gap-1.5">
                                   {PERMISSIONS_LIST
                                      .filter(p => p.tier !== 'Imperial' || currentUser?.adminRole === 'SUPER')
                                      .map(perm => (
                                      <button 
                                        key={perm.id} 
                                        onClick={() => handleTogglePermission(m.id, perm.id)} 
                                        className={`p-2.5 flex items-center justify-between rounded-sm border text-[8px] font-black uppercase tracking-widest transition-all ${ (m.permissions || []).includes(perm.id) ? getTierColor(perm.tier) : 'bg-black/40 border-gold-border/5 text-gray-600' }`}
                                      >
                                         <div className="flex items-center gap-2">
                                            <span>{perm.icon}</span> <span>{perm.label}</span>
                                         </div>
                                         <span className="text-[6px] opacity-40 font-black">{perm.tier}</span>
                                      </button>
                                   ))}
                                </div>
                             </div>
                          </div>
                       )}
                    </div>
                  ))}
                </div>
             </div>
          </div>
        )}

        {activeTab === 'ACCESS' && (
          <div className="space-y-3">
            {pendingUsers.map(u => (
              <div key={u.id} className="regal-card p-4 bg-obsidian-panel border-gold-border/20 flex flex-col gap-3 text-left shadow-lg">
                <div className="flex items-center gap-3">
                  <img src={u.photoUrl || `https://ui-avatars.com/api/?name=${u.name}`} className="w-12 h-12 rounded-full border border-gold-border/40" />
                  <div className="flex-1 text-left">
                    <h4 className="text-[11px] font-black text-white uppercase">{u.name}</h4>
                    <p className="text-[6px] text-gold-mid uppercase opacity-60">{u.tribe} • {u.profession}</p>
                    <p className="text-[6px] text-gray-400 uppercase mt-1">D.O.B: {u.birthday}</p>
                  </div>
                </div>
                <Button onClick={() => handleApproveUser(u.id)} className="w-full text-[9px] py-3 shadow-md">Verify Active Status</Button>
              </div>
            ))}
            {pendingUsers.length === 0 && <EmptyState label="Ledger Current" />}
          </div>
        )}
      </div>
    </div>
  );
};

const AdminTab = ({ id, icon, label, active, onClick, badge }: any) => (
  <button onClick={()=>onClick(id)} className={`px-4 py-2 rounded-sm text-[8px] font-black uppercase tracking-widest transition-all shrink-0 border relative flex items-center gap-2 ${ active ? 'gold-bg text-royal-950 border-gold-mid shadow-lg' : 'text-gold-mid/40 border-gold-border/10 hover:text-gold-mid' }`}>
    <span>{icon}</span> {label} {badge > 0 && <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[6px] w-3 h-3 flex items-center justify-center rounded-full border border-white/20">{badge}</span>}
  </button>
);

const EmptyState = ({ label }: { label: string }) => (
  <div className="flex flex-col items-center justify-center py-20 opacity-10">
    <div className="text-4xl mb-4">📜</div>
    <p className="text-[9px] font-black uppercase tracking-[0.4em]">{label}</p>
  </div>
);
