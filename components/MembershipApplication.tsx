
import React, { useState } from 'react';
import { Member, PhotoSettings } from '../types';
import { Button } from './ui/Button';

interface MembershipApplicationProps {
  user: Member;
  onSubmitted: (updatedUser: Member) => void;
  onLogout: () => void;
}

export const MembershipApplication: React.FC<MembershipApplicationProps> = ({ user, onSubmitted, onLogout }) => {
  const [formData, setFormData] = useState<Partial<Member>>({
    name: user.name,
    tribe: '',
    profession: '',
    role: '',
    bio: '',
    photoUrl: '',
    photoSettings: { scale: 100, x: 50, y: 50 },
    birthday: ''
  });
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setFormData({ ...formData, photoUrl: ev.target?.result as string, photoSettings: { scale: 100, x: 50, y: 50 } });
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const updatePhotoSetting = (key: keyof PhotoSettings, val: number) => {
    setFormData({
      ...formData,
      photoSettings: { ...(formData.photoSettings || { scale: 100, x: 50, y: 50 }), [key]: val }
    });
  };

  const validateAge = (birthday: string): boolean => {
    if (!birthday) return false;
    const birthDate = new Date(birthday);
    const today = new Date();
    if (isNaN(birthDate.getTime())) return false;
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age >= 18;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.tribe || !formData.profession || !formData.bio || !formData.photoUrl || !formData.birthday) {
      setError("Please complete all mandatory fields to finalize your application.");
      return;
    }

    if (!validateAge(formData.birthday)) {
      setError("Imperial status requires full adulthood. You must be at least 18 years of age to join the Supreme Indigenes.");
      return;
    }

    const updatedUser: Member = {
      ...user,
      ...formData,
      status: 'intending',
      onboardingComplete: true
    } as Member;

    const users: Member[] = JSON.parse(localStorage.getItem('ysi_users') || '[]');
    const updatedUsers = users.map(u => u.id === user.id ? updatedUser : u);
    localStorage.setItem('ysi_users', JSON.stringify(updatedUsers));

    onSubmitted(updatedUser);
  };

  const ps = formData.photoSettings || { scale: 100, x: 50, y: 50 };

  return (
    <div className="min-h-screen bg-obsidian-light flex items-center justify-center p-4">
      <div className="regal-card p-6 rounded-md w-full max-w-[450px] bg-obsidian/80 backdrop-blur-xl border-gold-border/40 animate-fade-in shadow-2xl">
        <div className="text-center mb-6">
          <img src="https://file-service.aistudio.google.com/file/files/978h4g5j2k3l" className="w-16 h-16 mx-auto mb-3" />
          <h1 className="text-xl font-black gold-text font-serif uppercase tracking-widest">Membership Application</h1>
          <p className="text-[7px] font-bold text-gold-mid/40 uppercase tracking-[0.2em] mt-1 font-sans">Comprehensive Indigene Profile</p>
        </div>

        {error && (
          <div className="mb-4 bg-red-950/40 border border-red-500/30 p-3 rounded-sm text-center animate-fade-in">
             <p className="text-[8px] font-bold uppercase text-red-400 tracking-widest leading-relaxed font-sans">
               ⚠️ {error}
             </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col items-center gap-4">
            <div 
              className={`w-24 h-24 rounded-full border-2 border-dashed flex items-center justify-center cursor-pointer overflow-hidden bg-black/20 transition-all ${formData.photoUrl ? 'border-gold-border/80' : 'border-gold-border/30 hover:border-gold-mid'}`}
              onClick={() => document.getElementById('onboarding-photo')?.click()}
            >
              {formData.photoUrl ? (
                <img 
                  src={formData.photoUrl} 
                  className="w-full h-full object-cover" 
                  style={{ transform: `scale(${ps.scale / 100})`, objectPosition: `${ps.x}% ${ps.y}%` }}
                />
              ) : (
                <span className="text-2xl opacity-40">👤</span>
              )}
            </div>
            
            {formData.photoUrl && (
              <div className="w-full grid grid-cols-1 gap-2 bg-black/20 p-3 rounded-sm border border-gold-border/10">
                <p className="text-[6px] font-black uppercase text-gold-mid/40 tracking-widest text-left">Align Presence</p>
                <div className="flex items-center gap-2">
                   <span className="text-[6px] text-gray-500 uppercase font-bold min-w-[30px]">Zoom</span>
                   <input type="range" min="100" max="300" value={ps.scale} onChange={e => updatePhotoSetting('scale', parseInt(e.target.value))} className="flex-1 accent-gold-start h-1" />
                </div>
                <div className="flex items-center gap-2">
                   <span className="text-[6px] text-gray-500 uppercase font-bold min-w-[30px]">Horiz</span>
                   <input type="range" min="0" max="100" value={ps.x} onChange={e => updatePhotoSetting('x', parseInt(e.target.value))} className="flex-1 accent-gold-start h-1" />
                </div>
                <div className="flex items-center gap-2">
                   <span className="text-[6px] text-gray-500 uppercase font-bold min-w-[30px]">Vert</span>
                   <input type="range" min="0" max="100" value={ps.y} onChange={e => updatePhotoSetting('y', parseInt(e.target.value))} className="flex-1 accent-gold-start h-1" />
                </div>
              </div>
            )}
            
            <input id="onboarding-photo" type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </div>

          <div className="grid grid-cols-2 gap-3 text-left">
            <div>
              <label className="block text-[6px] font-bold uppercase text-gold-start mb-1 tracking-widest font-sans">Name</label>
              <input type="text" value={formData.name} disabled className="w-full bg-black/40 p-2.5 border border-gold-border/10 rounded-sm text-white/50 font-bold text-[10px] font-sans" />
            </div>
            <div>
              <label className="block text-[6px] font-bold uppercase text-gold-start mb-1 tracking-widest font-sans">Birthday (18+)</label>
              <input 
                type="date" 
                value={formData.birthday} 
                onChange={e => setFormData({...formData, birthday: e.target.value})} 
                className={`w-full bg-black/40 p-2.5 border rounded-sm text-white font-bold text-[10px] font-sans outline-none focus:border-gold-mid transition-colors ${formData.birthday && !validateAge(formData.birthday) ? 'border-red-500/50' : 'border-gold-border/20'}`} 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-left">
            <div>
              <label className="block text-[6px] font-bold uppercase text-gold-start mb-1 tracking-widest font-sans">Ancestry (Tribe)</label>
              <input type="text" value={formData.tribe} onChange={e => setFormData({...formData, tribe: e.target.value})} className="w-full bg-black/40 p-2.5 border border-gold-border/20 rounded-sm text-white font-bold text-[10px] font-sans focus:border-gold-mid outline-none" placeholder="Oyo, Egba, etc" />
            </div>
            <div>
              <label className="block text-[6px] font-bold uppercase text-gold-start mb-1 tracking-widest font-sans">Daily Calling</label>
              <input type="text" value={formData.profession} onChange={e => setFormData({...formData, profession: e.target.value})} className="w-full bg-black/40 p-2.5 border border-gold-border/20 rounded-sm text-white font-bold text-[10px] font-sans focus:border-gold-mid outline-none" placeholder="Profession" />
            </div>
          </div>

          <div className="text-left">
            <label className="block text-[6px] font-bold uppercase text-gold-start mb-1 tracking-widest font-sans">Ancestral Bio</label>
            <textarea 
              value={formData.bio} 
              onChange={e => setFormData({...formData, bio: e.target.value})} 
              className="w-full bg-black/40 p-2.5 border border-gold-border/20 rounded-sm h-20 text-white font-bold text-[10px] font-sans resize-none focus:border-gold-mid outline-none leading-relaxed" 
              placeholder="Tell us about your connection to the heritage..."
            />
          </div>

          <div className="pt-2">
            <Button type="submit" className="w-full py-4 text-[11px] font-sans shadow-lg">Submit Application</Button>
          </div>
        </form>

        <button onClick={onLogout} className="w-full mt-6 text-center text-[8px] font-bold text-red-500/60 uppercase tracking-widest hover:text-red-500 transition-colors font-sans">
          Sever Portal Connection
        </button>
      </div>
    </div>
  );
};
