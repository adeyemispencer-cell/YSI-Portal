
import React, { useState, useEffect, useRef } from 'react';
import { Member, CommunityMessage, DirectMessage } from '../types';
import { Button } from './ui/Button';
import { createNotification } from '../services/notificationService';
import { STORAGE_KEYS } from '../services/geminiService';

interface MessagingProps {
  currentUser: Member;
}

export const Messaging: React.FC<MessagingProps> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<'GROUP' | 'PRIVATE'>('GROUP');
  const [selectedContact, setSelectedContact] = useState<Member | null>(null);
  const [groupMessages, setGroupMessages] = useState<CommunityMessage[]>([]);
  const [directMessages, setDirectMessages] = useState<DirectMessage[]>([]);
  const [allMembers, setAllMembers] = useState<Member[]>([]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const targetId = localStorage.getItem('ysi_pending_dm_target');
    if (targetId) {
      const members: Member[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
      const target = members.find(m => m.id === targetId);
      if (target) {
        setActiveTab('PRIVATE');
        setSelectedContact(target);
      }
      localStorage.removeItem('ysi_pending_dm_target');
    }

    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener('ysi_chat_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('ysi_chat_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const loadData = () => {
    const group = JSON.parse(localStorage.getItem('ysi_group_messages') || '[]');
    const direct = JSON.parse(localStorage.getItem('ysi_direct_messages') || '[]');
    const members = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    
    setGroupMessages(group);
    setDirectMessages(direct);
    setAllMembers(members.filter((m: Member) => m.id !== currentUser.id && m.status === 'active'));
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [groupMessages, directMessages, selectedContact]);

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    if (activeTab === 'GROUP') {
      const msg: CommunityMessage = {
        id: crypto.randomUUID(),
        senderId: currentUser.id,
        senderName: currentUser.name,
        text: inputText.trim(),
        timestamp: Date.now(),
        photoUrl: currentUser.photoUrl
      };
      const updated = [...groupMessages, msg];
      localStorage.setItem('ysi_group_messages', JSON.stringify(updated));
      setGroupMessages(updated);
    } else if (selectedContact) {
      const msg: DirectMessage = {
        id: crypto.randomUUID(),
        senderId: currentUser.id,
        receiverId: selectedContact.id,
        text: inputText.trim(),
        timestamp: Date.now(),
        read: false
      };
      const updated = [...directMessages, msg];
      localStorage.setItem('ysi_direct_messages', JSON.stringify(updated));
      setDirectMessages(updated);
      
      createNotification(
        "New Dispatch", 
        `${currentUser.name} sent you a direct message.`, 
        'MESSAGE_RECEIVED'
      );
    }

    setInputText('');
    window.dispatchEvent(new Event('ysi_chat_updated'));
  };

  const filteredDMs = directMessages.filter(m => 
    (m.senderId === currentUser.id && m.receiverId === selectedContact?.id) ||
    (m.senderId === selectedContact?.id && m.receiverId === currentUser.id)
  );

  const getUnreadCount = (memberId: string) => {
    return directMessages.filter(m => m.senderId === memberId && m.receiverId === currentUser.id && !m.read).length;
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-fade-in bg-obsidian-panel rounded-md border border-gold-border/20 overflow-hidden shadow-2xl">
      <div className="flex border-b border-gold-border/10 p-1 bg-black/40">
        <button 
          onClick={() => setActiveTab('GROUP')}
          className={`flex-1 py-3 text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'GROUP' ? 'gold-text border-b-2 border-gold-mid' : 'text-gray-600'}`}
        >
          Community Square
        </button>
        <button 
          onClick={() => setActiveTab('PRIVATE')}
          className={`flex-1 py-3 text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'PRIVATE' ? 'gold-text border-b-2 border-gold-mid' : 'text-gray-600'}`}
        >
          Direct Dispatch
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {activeTab === 'PRIVATE' && (
          <div className="w-1/3 border-r border-gold-border/10 overflow-y-auto no-scrollbar bg-black/20">
            {allMembers.map(member => (
              <button 
                key={member.id}
                onClick={() => setSelectedContact(member)}
                className={`w-full p-3 flex items-center gap-2 border-b border-gold-border/5 transition-all text-left ${selectedContact?.id === member.id ? 'bg-gold-start/10 border-r-2 border-r-gold-mid' : 'hover:bg-white/5'}`}
              >
                <div className="relative">
                  <img src={member.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}`} className="w-8 h-8 rounded-full border border-gold-border/20" />
                  {getUnreadCount(member.id) > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[6px] w-3 h-3 flex items-center justify-center rounded-full animate-pulse font-black">
                      {getUnreadCount(member.id)}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] font-black text-white uppercase truncate">{member.name.split(' ')[0]}</p>
                  <p className="text-[6px] text-gray-500 uppercase tracking-widest truncate">{member.role || 'Member'}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="flex-1 flex flex-col bg-[url('https://www.transparenttextures.com/patterns/black-linen.png')] relative">
          {activeTab === 'PRIVATE' && !selectedContact ? (
            <div className="flex-1 flex flex-col items-center justify-center opacity-20 p-10 text-center">
              <span className="text-4xl mb-2">💬</span>
              <p className="text-[8px] font-black uppercase tracking-[0.3em]">Select a contact to start a Direct Dispatch</p>
            </div>
          ) : (
            <>
              <div className="p-3 bg-black/40 border-b border-gold-border/10 flex items-center gap-3">
                {activeTab === 'GROUP' ? (
                  <>
                    <div className="w-6 h-6 rounded-full gold-bg flex items-center justify-center text-xs">🏛️</div>
                    <h3 className="text-[10px] font-black gold-text uppercase">The Grand Plaza</h3>
                  </>
                ) : (
                  <>
                    <img src={selectedContact?.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedContact?.name || '')}`} className="w-6 h-6 rounded-full border border-gold-border/40" />
                    <h3 className="text-[10px] font-black gold-text uppercase">{selectedContact?.name}</h3>
                  </>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scroll">
                {(activeTab === 'GROUP' ? groupMessages : filteredDMs).map((msg: any) => {
                  const isMe = msg.senderId === currentUser.id;
                  return (
                    <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      {!isMe && activeTab === 'GROUP' && (
                        <span className="text-[6px] font-black text-gold-mid/40 uppercase tracking-widest mb-1 ml-2">{msg.senderName}</span>
                      )}
                      <div className={`max-w-[85%] px-3 py-2 rounded-sm text-[10px] font-bold leading-relaxed shadow-lg ${
                        isMe 
                          ? 'bg-gold-heritage text-white rounded-tr-none border border-gold-border/30' 
                          : 'bg-black/40 text-gold-mid border border-gold-border/10 rounded-tl-none'
                      }`}>
                        {msg.text}
                      </div>
                      <span className="text-[5px] text-gray-600 mt-1 uppercase tracking-tighter">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-3 bg-black/60 border-t border-gold-border/10">
                <div className="flex gap-2">
                  <input 
                    type="text"
                    value={inputText}
                    onChange={e => setInputText(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Type dispatch..."
                    className="flex-1 bg-black/40 border border-gold-border/20 p-2.5 text-[10px] font-bold text-gold-mid outline-none rounded-sm"
                  />
                  <Button onClick={handleSendMessage} className="px-5 shadow-xl">
                    ➤
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
