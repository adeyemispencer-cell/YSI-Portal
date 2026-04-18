import React, { useState, useEffect } from 'react';
import { Member, Meeting, AttendanceData } from '../types';
import { STORAGE_KEYS } from '../services/geminiService';

export const AttendanceLedger: React.FC<{ currentUser: Member }> = ({ currentUser }) => {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [attendance, setAttendance] = useState<AttendanceData>({});
  const [members, setMembers] = useState<Member[]>([]);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);

  useEffect(() => {
    const m = JSON.parse(localStorage.getItem(STORAGE_KEYS.MEETINGS) || '[]');
    const a = JSON.parse(localStorage.getItem(STORAGE_KEYS.ATTENDANCE) || '{}');
    const u = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    setMeetings(m.sort((a: Meeting, b: Meeting) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setAttendance(a);
    setMembers(u.filter((mem: Member) => mem.status === 'active'));
  }, []);

  const calculateAttendanceRate = (memberId: string) => {
    if (meetings.length === 0) return 0;
    let presentCount = 0;
    // Fix: cast Object.values result to string[][] to avoid 'unknown' type error on index signature object
    (Object.values(attendance) as string[][]).forEach(presentIds => {
      if (presentIds.includes(memberId)) presentCount++;
    });
    return Math.round((presentCount / meetings.length) * 100);
  };

  const rate = calculateAttendanceRate(currentUser.id);

  return (
    <div className="space-y-4 animate-fade-in pb-10 text-left">
      <div className="regal-card p-4 rounded-md bg-obsidian text-white relative overflow-hidden border-gold-border/40">
        <h2 className="text-md font-serif font-black gold-text uppercase tracking-tight leading-none mb-1">Public Ledger</h2>
        <p className="text-[7px] font-bold uppercase tracking-widest opacity-60 italic font-sans">Meeting Presence Registry</p>
        <div className="absolute top-0 right-0 opacity-10 text-6xl transform translate-x-3 -translate-y-3">📜</div>
      </div>

      <div className="regal-card p-4 bg-gold-start/[0.03] border-gold-border/20 flex items-center justify-between">
         <div>
            <p className="text-[7px] font-black uppercase text-gold-mid tracking-widest mb-1">Your Commitment Rate</p>
            <p className="text-xl font-serif font-black gold-text">{rate}%</p>
         </div>
         <div className="w-24 h-1.5 bg-black/40 rounded-full overflow-hidden border border-gold-border/10">
            <div className="h-full gold-bg transition-all duration-1000" style={{ width: `${rate}%` }} />
         </div>
      </div>

      <div className="space-y-3">
         {!selectedMeetingId ? (
            <div className="space-y-2">
               <h3 className="text-[9px] font-black uppercase text-gold-mid/40 tracking-widest px-1">Session Archives</h3>
               {meetings.map(m => (
                  <button key={m.id} onClick={() => setSelectedMeetingId(m.id)} className="w-full p-4 bg-black/20 border border-gold-border/10 rounded-sm flex justify-between items-center group hover:border-gold-mid transition-all">
                     <div className="text-left">
                        <p className="text-[10px] font-black text-white uppercase group-hover:gold-text">{m.title}</p>
                        <p className="text-[6px] text-gold-mid/40 font-bold uppercase tracking-widest">{new Date(m.date).toDateString()}</p>
                     </div>
                     <div className={`w-2 h-2 rounded-full ${(attendance[m.id] || []).includes(currentUser.id) ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-red-500/20'}`} title={(attendance[m.id] || []).includes(currentUser.id) ? "Present" : "Absent"} />
                  </button>
               ))}
               {meetings.length === 0 && <p className="text-center py-10 text-[8px] opacity-20 font-black uppercase">No records found</p>}
            </div>
         ) : (
            <div className="animate-fade-in space-y-4">
               <div className="flex justify-between items-center border-b border-gold-border/10 pb-2">
                  <button onClick={() => setSelectedMeetingId(null)} className="text-[7px] font-black uppercase text-gold-mid/40 hover:text-gold-mid">← Archives</button>
                  <p className="text-[9px] font-black gold-text uppercase">{meetings.find(m => m.id === selectedMeetingId)?.title}</p>
               </div>
               <div className="space-y-2 max-h-[400px] overflow-y-auto custom-scroll pr-1">
                  {members.map(m => {
                     const isPresent = (attendance[selectedMeetingId] || []).includes(m.id);
                     return (
                        <div key={m.id} className={`p-3 rounded-sm border flex items-center justify-between transition-all ${isPresent ? 'bg-gold-start/5 border-gold-border/20' : 'bg-black/10 border-gold-border/5 opacity-40'}`}>
                           <div className="flex items-center gap-2">
                              <div className="w-5 h-5 rounded-full bg-gold-start/20 flex items-center justify-center text-[7px] font-black text-gold-mid border border-gold-border/10">{m.name.charAt(0)}</div>
                              <p className="text-[9px] font-black text-white uppercase">{m.name}</p>
                           </div>
                           <span className="text-[6px] font-black uppercase tracking-widest text-gold-mid">{isPresent ? 'Present' : 'Absent'}</span>
                        </div>
                     );
                  })}
               </div>
            </div>
         )}
      </div>
    </div>
  );
};
