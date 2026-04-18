
import React, { useState, useRef } from 'react';
import { Member, PhotoSettings } from '../types';
import { Button } from './ui/Button';

interface MemberProfileProps {
  profile: Member;
  onUpdate: (member: Member) => void;
  onLogout: () => void;
}

export const MemberProfile: React.FC<MemberProfileProps> = ({ profile, onUpdate, onLogout }) => {
  const [formData, setFormData] = useState<Partial<Member>>(profile);
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const defaultSettings: PhotoSettings = { scale: 100, x: 50, y: 50 };
  const photoSettings = formData.photoSettings || defaultSettings;

  const handleProfileSave = () => {
    // Merging existing profile with form data to ensure persistence
    const updatedMember = { ...profile, ...formData } as Member;
    onUpdate(updatedMember);
    setIsEditing(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setFormData({ 
          ...formData, 
          photoUrl: ev.target?.result as string,
          photoSettings: defaultSettings
        });
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const updatePhotoSetting = (key: keyof PhotoSettings, val: number) => {
    setFormData({
      ...formData,
      photoSettings: { ...photoSettings, [key]: val }
    });
  };

  if (isEditing) {
     return (
        <div className="animate-fade-in space-y-3 pb-10">
            <div className="regal-card p-5 rounded-md bg-white dark:bg-obsidian-panel border-gold-border/30 shadow-2xl">
                <div className="border-b border-gold-border/10 pb-3 mb-6 flex justify-between items-center">
                    <h2 className="text-sm font-black text-yoruba-950 dark:text-gold-mid font-serif uppercase tracking-widest text-left">Refine Credentials</h2>
                    <span className="text-[7px] font-black uppercase text-gold-mid/40 tracking-widest">Supreme Registry</span>
                </div>
                
                <div className="flex flex-col items-center mb-8 space-y-6">
                    <div className="relative">
                        <div 
                          className="w-28 h-28 rounded-full border-4 border-gold-heritage overflow-hidden bg-black/60 cursor-pointer shadow-[0_0_20px_rgba(179,135,40,0.2)]" 
                          onClick={() => fileInputRef.current?.click()}
                        >
                            <img 
                              src={formData.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=451a03&color=fffbf2`} 
                              className="w-full h-full object-cover transition-transform"
                              style={{ 
                                transform: `scale(${photoSettings.scale / 100})`,
                                objectPosition: `${photoSettings.x}% ${photoSettings.y}%`
                              }} 
                            />
                        </div>
                        <button 
                          onClick={() => fileInputRef.current?.click()}
                          className="absolute bottom-1 right-1 bg-gold-start text-royal-950 w-8 h-8 rounded-full flex items-center justify-center border-2 border-white dark:border-obsidian text-[12px] shadow-lg active:scale-90 transition-transform"
                        >
                          📸
                        </button>
                    </div>

                    <div className="w-full space-y-4 bg-black/10 p-5 rounded-md border border-gold-border/20 shadow-inner">
                        <div className="flex items-center gap-2 mb-2">
                           <span className="text-lg">⚖️</span>
                           <p className="text-[8px] font-black uppercase text-gold-mid tracking-widest">Precision Alignment</p>
                        </div>
                        
                        <div className="space-y-1">
                          <label className="flex justify-between text-[7px] font-black uppercase text-gray-500 tracking-widest">
                            <span>Zoom Aspect ({photoSettings.scale}%)</span>
                          </label>
                          <input 
                            type="range" min="100" max="400" 
                            value={photoSettings.scale} 
                            onChange={(e) => updatePhotoSetting('scale', parseInt(e.target.value))}
                            className="w-full accent-gold-start h-1.5 cursor-pointer bg-black/20 rounded-full"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="flex justify-between text-[7px] font-black uppercase text-gray-500 tracking-widest">
                              <span>Horizontal Pan</span>
                            </label>
                            <input 
                              type="range" min="0" max="100" 
                              value={photoSettings.x} 
                              onChange={(e) => updatePhotoSetting('x', parseInt(e.target.value))}
                              className="w-full accent-gold-start h-1.5 cursor-pointer bg-black/20 rounded-full"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="flex justify-between text-[7px] font-black uppercase text-gray-500 tracking-widest">
                              <span>Vertical Pan</span>
                            </label>
                            <input 
                              type="range" min="0" max="100" 
                              value={photoSettings.y} 
                              onChange={(e) => updatePhotoSetting('y', parseInt(e.target.value))}
                              className="w-full accent-gold-start h-1.5 cursor-pointer bg-black/20 rounded-full"
                            />
                          </div>
                        </div>
                    </div>

                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handlePhotoUpload} 
                      className="hidden" 
                      accept="image/*" 
                    />
                </div>

                <div className="space-y-5">
                    <div className="text-left">
                        <label className="block text-[8px] font-black uppercase text-gold-mid/60 mb-1.5 ml-1 tracking-widest font-sans">Imperial Legal Name</label>
                        <input type="text" value={formData.name || ''} onChange={e=>setFormData({...formData, name: e.target.value})} className="w-full p-3.5 border border-gold-border/20 rounded-sm focus:border-gold-mid outline-none text-[12px] font-black bg-black/5 dark:text-white" placeholder="Enter full name..." />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-left">
                          <label className="block text-[8px] font-black uppercase text-gold-mid/60 mb-1.5 ml-1 tracking-widest font-sans">Chapter Role</label>
                          <input type="text" value={formData.role || ''} onChange={e=>setFormData({...formData, role: e.target.value})} className="w-full p-3.5 border border-gold-border/20 rounded-sm focus:border-gold-mid outline-none text-[12px] font-black bg-black/5 dark:text-white" placeholder="e.g. Member, Lead" />
                      </div>
                      <div className="text-left">
                          <label className="block text-[8px] font-black uppercase text-gold-mid/60 mb-1.5 ml-1 tracking-widest font-sans">Tribe / Lineage</label>
                          <input type="text" value={formData.tribe || ''} onChange={e=>setFormData({...formData, tribe: e.target.value})} className="w-full p-3.5 border border-gold-border/20 rounded-sm focus:border-gold-mid outline-none text-[12px] font-black bg-black/5 dark:text-white" placeholder="Ancestral root" />
                      </div>
                    </div>
                    <div className="text-left">
                        <label className="block text-[8px] font-black uppercase text-gold-mid/60 mb-1.5 ml-1 tracking-widest font-sans">Daily Profession</label>
                        <input type="text" value={formData.profession || ''} onChange={e=>setFormData({...formData, profession: e.target.value})} className="w-full p-3.5 border border-gold-border/20 rounded-sm focus:border-gold-mid outline-none text-[12px] font-black bg-black/5 dark:text-white" placeholder="What is your calling?" />
                    </div>
                    <div className="text-left">
                        <label className="block text-[8px] font-black uppercase text-gold-mid/60 mb-1.5 ml-1 tracking-widest font-sans">Ancestral Narrative (Bio)</label>
                        <textarea 
                          value={formData.bio || ''} 
                          onChange={e=>setFormData({...formData, bio: e.target.value})} 
                          className="w-full p-3.5 border border-gold-border/20 rounded-sm focus:border-gold-mid outline-none text-[11px] font-bold bg-black/5 h-28 resize-none leading-relaxed dark:text-white"
                          placeholder="Tell the community about your journey and connection to the Yoruba heritage..."
                        />
                    </div>
                </div>
                <div className="flex gap-3 pt-8">
                    <Button variant="ghost" onClick={()=>setIsEditing(false)} className="px-6 py-4 text-[10px]">Cancel</Button>
                    <Button onClick={handleProfileSave} className="flex-1 py-4 text-[11px] shadow-xl">Inscribe into Ledger</Button>
                </div>
            </div>
        </div>
     );
  }

  const s = profile.photoSettings || defaultSettings;

  return (
    <div className="animate-fade-in space-y-4 pb-10">
       <div className="regal-card p-6 rounded-md bg-white dark:bg-obsidian-panel border-gold-border/30 relative overflow-hidden flex items-center gap-5 shadow-xl">
          <div className="relative shrink-0">
             <div className="w-20 h-20 rounded-full border-4 border-gold-border/40 overflow-hidden shadow-[0_0_15px_rgba(0,0,0,0.1)]">
               <img 
                 src={profile.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=451a03&color=fffbf2`} 
                 className="w-full h-full object-cover" 
                 style={{ 
                   transform: `scale(${s.scale / 100})`,
                   objectPosition: `${s.x}% ${s.y}%`
                 }}
               />
             </div>
             <div className="absolute -bottom-1 -right-1 bg-gold-start text-white w-6 h-6 rounded-full flex items-center justify-center border-2 border-white dark:border-obsidian text-[10px] shadow-md">👑</div>
          </div>
          <div className="flex-1 text-left min-w-0">
             <h2 className="text-xl font-black text-yoruba-950 dark:text-white font-serif tracking-tight truncate leading-tight">Supreme {profile.name}</h2>
             <p className="text-[8px] font-black uppercase tracking-[0.2em] text-gold-heritage dark:text-gold-mid mb-2 opacity-80">{profile.role || 'Supreme Indigene'}</p>
             <div className="flex gap-1.5">
                <span className="bg-yoruba-950 dark:bg-white/10 text-white px-2.5 py-1 rounded-sm text-[7px] font-black uppercase tracking-widest">{profile.tribe || 'Ancestry Unset'}</span>
                <span className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 px-2.5 py-1 rounded-sm text-[7px] font-black uppercase tracking-widest">Verified</span>
             </div>
          </div>
       </div>

       <div className="grid grid-cols-2 gap-4">
          <div className="regal-card p-5 rounded-md bg-white dark:bg-obsidian-panel border-gold-border/20 text-left shadow-sm">
             <p className="text-[7px] font-black uppercase text-gray-500 tracking-[0.2em] mb-1">Calling</p>
             <p className="font-black text-[11px] text-yoruba-950 dark:text-white truncate">{profile.profession || 'Undisclosed'}</p>
          </div>
          <div className="regal-card p-5 rounded-md bg-white dark:bg-obsidian-panel border-gold-border/20 text-left shadow-sm">
             <p className="text-[7px] font-black uppercase text-gray-500 tracking-[0.2em] mb-1">Chapter</p>
             <p className="font-black text-[11px] text-yoruba-950 dark:text-white truncate">{profile.isAdmin ? 'Grand Palace' : 'DFW METRO'}</p>
          </div>
       </div>

       <div className="regal-card p-6 rounded-md bg-gold-start/[0.03] border-gold-border/20 text-left relative overflow-hidden">
          <div className="absolute top-0 right-0 opacity-[0.03] text-6xl p-2">📜</div>
          <p className="text-[7px] font-black uppercase text-gold-mid tracking-[0.3em] mb-3">Ancestral Narrative</p>
          <p className="text-[11px] dark:text-white/80 text-royal-950 leading-relaxed italic font-bold font-serif">"{profile.bio || 'Your story is yet to be inscribed in the Great Ledger...'}"</p>
       </div>

       <div className="regal-card p-5 rounded-md bg-obsidian text-white border-gold-border/40 text-left shadow-2xl">
          <div className="flex justify-between items-center mb-5 border-b border-gold-border/20 pb-2">
             <h3 className="text-[10px] font-black font-serif uppercase tracking-widest gold-text">Treasury Standing</h3>
             {profile.isPaidMember && <span className="text-[7px] bg-gold-start text-royal-950 px-2.5 py-1 rounded-sm font-black uppercase tracking-widest shadow-md">Patron</span>}
          </div>
          <div className="space-y-4">
             {profile.paymentHistory.length === 0 ? (
                <div className="py-6 text-center opacity-30">
                  <p className="text-[8px] text-white italic uppercase tracking-[0.2em]">No treasury scrolls recorded.</p>
                </div>
             ) : (
                profile.paymentHistory.map(p => (
                   <div key={p.id} className="flex justify-between items-center border-b border-white/5 pb-3 last:border-0 last:pb-0 group">
                      <div>
                         <p className="font-black text-[10px] text-white/90 uppercase tracking-tight group-hover:gold-text transition-colors">{p.description}</p>
                         <p className="text-[7px] text-white/40 uppercase tracking-widest mt-1">{new Date(p.date).toLocaleDateString()}</p>
                      </div>
                      <p className="text-lg font-serif font-black gold-text">${p.amount}</p>
                   </div>
                ))
             )}
          </div>
       </div>

       <div className="flex flex-col gap-3 pt-6 pb-12">
          <Button variant="outline" className="w-full py-4 text-[10px] shadow-lg" onClick={()=>setIsEditing(true)}>Refine Credentials</Button>
          <button onClick={onLogout} className="text-red-500 text-[9px] font-black uppercase tracking-[0.4em] hover:text-red-400 hover:underline transition-all py-4">Sever Portal Connection</button>
       </div>
    </div>
  );
};
