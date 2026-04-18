
import React, { useState, useEffect } from 'react';
import { Button } from './ui/Button';
import { CalendarEvent, Member } from '../types';
import { generateCalendarEvents, STORAGE_KEYS } from '../services/geminiService';

export const CalendarView: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  
  // Event Management States
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [formState, setFormState] = useState({
    title: '',
    date: new Date().toISOString().split('T')[0],
    type: 'EVENT' as 'EVENT' | 'HOLIDAY',
    description: ''
  });

  useEffect(() => {
    const userStr = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (userStr) {
      const user = JSON.parse(userStr);
      setIsAdmin(!!user.isAdmin || !!user.adminRole);
    }
    loadEvents();
  }, [currentDate]);

  const loadEvents = () => {
    // 1. Load Custom Events from Storage
    const storedEvents = JSON.parse(localStorage.getItem(STORAGE_KEYS.CALENDAR) || '[]');
    
    // 2. Load Birthdays from ALL Active Users
    const users: Member[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    const birthdayEvents: CalendarEvent[] = users
      .filter(u => u.status === 'active' && u.birthday)
      .map(u => {
        const bdayDate = new Date(u.birthday);
        const currentYearBday = new Date(currentDate.getFullYear(), bdayDate.getMonth(), bdayDate.getDate());
        
        return {
          id: `bday-${u.id}-${currentDate.getFullYear()}`,
          title: `🎉 ${u.name}'s Birthday`,
          date: currentYearBday.toISOString().split('T')[0],
          type: 'BIRTHDAY',
          description: `Celebrating the birth of Supreme Indigene ${u.name}.`
        };
      });

    setEvents([...storedEvents, ...birthdayEvents]);
  };

  const handleSaveEvent = () => {
    if (!formState.title || !formState.date) return;
    
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.CALENDAR) || '[]');
    let updated;

    if (editingEvent) {
      updated = existing.map((e: CalendarEvent) => 
        e.id === editingEvent.id ? { ...formState, id: e.id } : e
      );
    } else {
      const newEvent: CalendarEvent = {
        ...formState,
        id: crypto.randomUUID()
      };
      updated = [...existing, newEvent];
    }

    localStorage.setItem(STORAGE_KEYS.CALENDAR, JSON.stringify(updated));
    loadEvents();
    closeModal();
  };

  const handleDeleteEvent = (id: string) => {
    if (id.startsWith('bday-')) {
      alert("Birthdays are derived from member profiles and cannot be deleted here.");
      return;
    }
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.CALENDAR) || '[]');
    const updated = existing.filter((e: CalendarEvent) => e.id !== id);
    localStorage.setItem(STORAGE_KEYS.CALENDAR, JSON.stringify(updated));
    loadEvents();
  };

  const openEdit = (evt: CalendarEvent) => {
    setEditingEvent(evt);
    setFormState({
      title: evt.title,
      date: evt.date,
      type: evt.type as 'EVENT' | 'HOLIDAY',
      description: evt.description || ''
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingEvent(null);
    setFormState({
      title: '',
      date: new Date().toISOString().split('T')[0],
      type: 'EVENT',
      description: ''
    });
  };

  const handleAIGenerate = async () => {
    setLoading(true);
    try {
      const monthName = currentDate.toLocaleString('default', { month: 'long' });
      const year = currentDate.getFullYear();
      const newEvents = await generateCalendarEvents(monthName, year);
      
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.CALENDAR) || '[]');
      const updated = [...existing, ...newEvents];
      localStorage.setItem(STORAGE_KEYS.CALENDAR, JSON.stringify(updated));
      loadEvents();
    } catch (e) {
      alert("Failed to generate events");
    } finally {
      setLoading(false);
    }
  };

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const changeMonth = (delta: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + delta, 1));
  };

  const getEventsForDay = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(e => e.date === dateStr);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-obsidian-panel p-6 rounded-xl shadow-sm border border-gold-border/20">
        <h2 className="text-xl font-serif font-black gold-text flex items-center gap-2 uppercase tracking-tighter">
          📅 Club Ledger
        </h2>
        <div className="flex items-center gap-2 mt-4 md:mt-0 overflow-x-auto no-scrollbar pb-1">
          <Button onClick={() => changeMonth(-1)} variant="ghost" className="text-gold-mid">←</Button>
          <span className="text-[10px] font-black uppercase gold-text min-w-[120px] text-center tracking-widest">
            {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </span>
          <Button onClick={() => changeMonth(1)} variant="ghost" className="text-gold-mid">→</Button>
          
          {isAdmin && (
            <div className="flex gap-1 ml-4">
               <Button onClick={() => setShowModal(true)} className="text-[7px] px-3 whitespace-nowrap">
                  + Add Event
               </Button>
               <Button onClick={handleAIGenerate} isLoading={loading} variant="outline" className="text-[7px] px-3 whitespace-nowrap">
                  ✨ AI Fill
               </Button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px bg-gold-border/20 rounded-xl overflow-hidden border border-gold-border/20 shadow-xl">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="bg-gold-start/10 p-3 text-center font-black gold-text uppercase text-[8px] tracking-widest">
            {day}
          </div>
        ))}

        {Array.from({ length: firstDayOfMonth }).map((_, i) => (
          <div key={`empty-${i}`} className="bg-black/10 min-h-[80px]" />
        ))}

        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dayEvents = getEventsForDay(day);
          const isToday = new Date().toDateString() === new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString();
          
          return (
            <div key={day} className="bg-white dark:bg-obsidian-panel min-h-[80px] p-1.5 hover:bg-gold-start/5 transition-colors relative group border-t border-l border-gold-border/5">
              <span className={`text-[9px] font-black block text-center mb-1 ${isToday ? 'gold-bg text-royal-950 rounded-full w-4 h-4 mx-auto leading-4' : 'text-gray-500'}`}>
                {day}
              </span>
              
              <div className="space-y-1">
                {dayEvents.map(evt => (
                  <div 
                    key={evt.id} 
                    onClick={(e) => { e.stopPropagation(); if(isAdmin && !evt.id.startsWith('bday-')) openEdit(evt); }}
                    className={`text-[6px] p-1 rounded-sm border truncate font-black uppercase tracking-tighter cursor-pointer ${
                      evt.type === 'BIRTHDAY' ? 'bg-pink-500/10 text-pink-500 border-pink-500/30' :
                      evt.type === 'HOLIDAY' ? 'bg-green-500/10 text-green-500 border-green-500/30' :
                      'bg-gold-start/10 text-gold-mid border-gold-border/20'
                    }`}
                  >
                    {evt.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white dark:bg-obsidian-panel p-6 rounded-xl shadow-xl border border-gold-border/10">
         <h3 className="text-[10px] font-black gold-text uppercase tracking-widest mb-4">Supreme Gatherings & Birthdays</h3>
         {events.length === 0 ? (
           <p className="text-[8px] text-gray-500 uppercase">No events scheduled.</p>
         ) : (
           <div className="space-y-2">
             {events
               .filter(e => {
                  const evtDate = new Date(e.date);
                  return evtDate.getMonth() === currentDate.getMonth();
               })
               .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
               .slice(0, 15)
               .map(evt => (
                 <div key={evt.id} className="flex gap-4 items-center p-3 border border-gold-border/5 bg-black/5 rounded-sm hover:border-gold-border/30 transition-all group">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 border border-gold-border/10 ${
                        evt.type === 'BIRTHDAY' ? 'bg-pink-500/5' : 'bg-gold-start/5'
                    }`}>
                        {evt.type === 'BIRTHDAY' ? '🎂' : '🗓️'}
                    </div>
                    <div className="text-left flex-1 min-w-0">
                        <p className="text-[9px] font-black text-white uppercase group-hover:gold-text truncate">{evt.title}</p>
                        <p className="text-[7px] text-gray-500 font-bold uppercase tracking-widest truncate">{new Date(evt.date).toDateString()} • {evt.description}</p>
                    </div>
                    {isAdmin && !evt.id.startsWith('bday-') && (
                      <div className="flex gap-2">
                         <button onClick={() => openEdit(evt)} className="text-[7px] font-black uppercase text-gold-mid hover:underline">Edit</button>
                         <button onClick={() => handleDeleteEvent(evt.id)} className="text-[7px] font-black uppercase text-red-500 hover:underline">Del</button>
                      </div>
                    )}
                 </div>
               ))
             }
           </div>
         )}
      </div>

      {/* Event Management Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
           <div className="regal-card w-full max-w-[400px] p-6 bg-obsidian-panel rounded-lg shadow-2xl space-y-4" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center border-b border-gold-border/20 pb-2">
                 <h3 className="text-xs font-black gold-text uppercase tracking-widest">
                    {editingEvent ? 'Edit Gathering' : 'New Gathering'}
                 </h3>
                 <button onClick={closeModal} className="text-gold-mid/40 hover:text-white">✕</button>
              </div>

              <div className="space-y-4 text-left">
                 <div>
                    <label className="block text-[7px] font-black text-gold-mid/40 uppercase tracking-widest mb-1 ml-1">Title</label>
                    <input 
                      type="text" 
                      value={formState.title}
                      onChange={e => setFormState({...formState, title: e.target.value})}
                      placeholder="e.g. DFW Gala Night"
                      className="w-full bg-black/40 border border-gold-border/20 p-2.5 text-[10px] font-bold text-white rounded-sm outline-none focus:border-gold-mid"
                    />
                 </div>
                 <div className="grid grid-cols-2 gap-3">
                    <div>
                       <label className="block text-[7px] font-black text-gold-mid/40 uppercase tracking-widest mb-1 ml-1">Date</label>
                       <input 
                         type="date" 
                         value={formState.date}
                         onChange={e => setFormState({...formState, date: e.target.value})}
                         className="w-full bg-black/40 border border-gold-border/20 p-2.5 text-[10px] font-bold text-white rounded-sm outline-none focus:border-gold-mid"
                       />
                    </div>
                    <div>
                       <label className="block text-[7px] font-black text-gold-mid/40 uppercase tracking-widest mb-1 ml-1">Classification</label>
                       <select 
                         value={formState.type}
                         onChange={e => setFormState({...formState, type: e.target.value as any})}
                         className="w-full bg-black/40 border border-gold-border/20 p-2.5 text-[10px] font-bold text-gold-mid rounded-sm outline-none focus:border-gold-mid"
                       >
                          <option value="EVENT">GENERAL EVENT</option>
                          <option value="HOLIDAY">CULTURAL HOLIDAY</option>
                       </select>
                    </div>
                 </div>
                 <div>
                    <label className="block text-[7px] font-black text-gold-mid/40 uppercase tracking-widest mb-1 ml-1">Ancestral Context</label>
                    <textarea 
                      value={formState.description}
                      onChange={e => setFormState({...formState, description: e.target.value})}
                      className="w-full bg-black/40 border border-gold-border/20 p-2.5 text-[10px] font-bold text-white rounded-sm h-20 outline-none focus:border-gold-mid resize-none"
                      placeholder="Details about this gathering..."
                    />
                 </div>
              </div>

              <div className="flex gap-2 pt-2">
                 <Button variant="ghost" onClick={closeModal} className="flex-1 py-3 text-[9px]">Cancel</Button>
                 <Button onClick={handleSaveEvent} className="flex-1 py-3 text-[9px]">Inscribe in Ledger</Button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
