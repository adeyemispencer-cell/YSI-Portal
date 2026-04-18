
import React, { useState, useMemo } from 'react';
import { Member, AdminRole } from '../types';

interface GuideContent {
  role: string;
  tabs: { name: string; icon: string; desc: string }[];
  actions: string[];
}

const ROLE_GUIDES: Record<string, GuideContent> = {
  MEMBER: {
    role: "Supreme Member",
    tabs: [
      { name: "Home", icon: "🏠", desc: "View the Community Plaza and receive Daily Decree proverbs." },
      { name: "Explorer", icon: "🌍", desc: "Access Heritage Archives and Cultural Territory maps." },
      { name: "Language", icon: "🔬", desc: "Practice Yoruba via the Translator and interactive games." },
      { name: "Ledger", icon: "📜", desc: "Check meeting attendance history and standing." },
      { name: "Studio", icon: "🎨", desc: "Create and share AI-generated cultural art." },
      { name: "Dispatch", icon: "💬", desc: "Chat in the Community Square or send Direct Dispatches." }
    ],
    actions: [
      "Create and honor community posts",
      "Enroll in linguistics challenges",
      "Manage personal profile and photo alignment",
      "Track dues payment history"
    ]
  },
  TREASURER: {
    role: "Royal Treasurer",
    tabs: [
      { name: "Admin > Treasury", icon: "💰", desc: "The Treasury Vault. Audit payments and generate reports." },
      { name: "Profile", icon: "👤", desc: "Monitor the financial status of the chapter." }
    ],
    actions: [
      "Verify dues payments",
      "Generate AI-powered financial summaries",
      "Monitor chapter-wide financial health"
    ]
  },
  SECRETARY: {
    role: "Imperial Secretary",
    tabs: [
      { name: "Admin > Registry", icon: "🛡️", desc: "Review and approve new member applications." },
      { name: "Admin > Attendance", icon: "📝", desc: "Manage meeting logs and the Public Ledger." },
      { name: "Calendar", icon: "📅", desc: "Schedule and manage club events." }
    ],
    actions: [
      "Approve pending member applications",
      "Update the Attendance Ledger",
      "Manage the Imperial Calendar"
    ]
  },
  PRO: {
    role: "Public Relations Officer",
    tabs: [
      { name: "Admin > Moderation", icon: "✍️", desc: "Review and approve community board posts." },
      { name: "Creative Studio", icon: "🎨", desc: "Curate the Global Creation Feed." }
    ],
    actions: [
      "Moderate community content",
      "Promote cultural events",
      "Oversee the Community Plaza quality"
    ]
  },
  SUPER: {
    role: "Grand Sovereign",
    tabs: [
      { name: "Admin > Master Key", icon: "🏛️", desc: "Palace Control. Update Logo, Wisdom, and Anthem." },
      { name: "Admin > Mandates", icon: "🔑", desc: "Assign roles and specific permissions to members." },
      { name: "Admin > Logs", icon: "🗒️", desc: "Monitor all portal activity and system alerts." }
    ],
    actions: [
      "Force change the Daily Decree (Wisdom)",
      "Inscribe the Imperial Logo and Chapter Anthem",
      "Assign or revoke officer mandates",
      "Final authority on member verification"
    ]
  }
};

interface HelpSectionProps {
  currentUser: Member;
}

export const HelpSection: React.FC<HelpSectionProps> = ({ currentUser }) => {
  // Determine visible roles based on the user's mandate
  const visibleRoles = useMemo(() => {
    const role = currentUser.adminRole;
    if (role === 'SUPER') return ['MEMBER', 'SECRETARY', 'TREASURER', 'PRO', 'SUPER'];
    if (role === 'SECRETARY') return ['MEMBER', 'SECRETARY'];
    if (role === 'TREASURER') return ['MEMBER', 'TREASURER'];
    if (role === 'PRO') return ['MEMBER', 'PRO'];
    return ['MEMBER'];
  }, [currentUser]);

  const [selectedRole, setSelectedRole] = useState<string>(visibleRoles[0]);
  const [copyStatus, setCopyStatus] = useState<'IDLE' | 'COPIED'>('IDLE');

  const guide = ROLE_GUIDES[selectedRole];

  const handleExportManual = () => {
    const manualText = `
YORUBA SUPREME INDIGENES - TAILORED OPERATING MANUAL
=====================================================
ISSUED TO: Supreme ${currentUser.name}
MANDATE: ${currentUser.adminRole || 'Member'}
DATE: ${new Date().toLocaleDateString()}

I. SYSTEM OVERVIEW
------------------
The YSI Imperial Portal is a secular, modern platform for the Yoruba diaspora in DFW. 
It integrates AI-driven cultural wisdom, heritage mapping, and community governance.

II. YOUR AUTHORIZED PROTOCOLS
-----------------------------
${visibleRoles.map(roleKey => {
  const data = ROLE_GUIDES[roleKey];
  return `
[${data.role} Manual Section]
Navigation:
${data.tabs.map(t => `- ${t.icon} ${t.name}: ${t.desc}`).join('\n')}

Key Responsibilities:
${data.actions.map(a => `- ${a}`).join('\n')}
`;
}).join('\n')}

III. SUPPORT
------------
For technical inquiries or permission escalations, contact the Palace Secretariat at portal@ysi-dfw.org.
    `;

    navigator.clipboard.writeText(manualText.trim());
    setCopyStatus('COPIED');
    setTimeout(() => setCopyStatus('IDLE'), 3000);
  };

  return (
    <div className="space-y-4 animate-fade-in pb-10">
      <div className="regal-card p-5 rounded-md bg-obsidian-light relative overflow-hidden border-gold-border/40 shadow-xl text-left">
        <h2 className="text-sm font-black font-serif gold-text mb-1 tracking-tight uppercase leading-none">Palace Library</h2>
        <p className="text-[7px] font-bold uppercase tracking-widest opacity-60 leading-none font-sans">Mandate-Specific Operating Manuals</p>
        <div className="absolute top-0 right-0 opacity-10 text-5xl transform translate-x-3 -translate-y-3">📜</div>
        
        <button 
          onClick={handleExportManual}
          className={`mt-4 w-full py-2.5 rounded-sm border text-[8px] font-black uppercase tracking-widest transition-all ${copyStatus === 'COPIED' ? 'bg-green-600 text-white border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.3)]' : 'gold-bg text-royal-950 border-gold-mid shadow-lg hover:scale-[1.02]'}`}
        >
          {copyStatus === 'COPIED' ? '✓ Tailored Manual Copied' : '📋 Export My Mandate Manual'}
        </button>
      </div>

      {/* Role Tabs - Only show if user has more than one visible manual */}
      {visibleRoles.length > 1 && (
        <div className="flex overflow-x-auto no-scrollbar gap-1.5 p-1 bg-black/20 rounded-sm border border-gold-border/10">
          {visibleRoles.map(r => (
            <button
              key={r}
              onClick={() => setSelectedRole(r)}
              className={`px-3 py-1.5 rounded-sm text-[7px] font-black uppercase tracking-widest transition-all border shrink-0 ${selectedRole === r ? 'gold-bg text-royal-950 border-gold-mid shadow-md' : 'text-gold-mid/40 border-gold-border/10'}`}
            >
              {r === 'SUPER' ? 'Sovereign' : r === 'PRO' ? 'PR Officer' : r}
            </button>
          ))}
        </div>
      )}

      <div className="animate-fade-in-up space-y-4">
        <div className="regal-card p-5 bg-white dark:bg-obsidian-panel border-gold-border/20 text-left">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full gold-bg flex items-center justify-center text-sm shadow-lg">
              {selectedRole === 'MEMBER' ? '👥' : '👑'}
            </div>
            <div>
              <h3 className="text-xs font-black gold-text uppercase tracking-widest font-serif leading-none">{guide.role} Protocols</h3>
              <p className="text-[6px] font-bold text-gray-500 uppercase tracking-widest mt-1">Authorized View</p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="space-y-2.5">
              <h4 className="text-[8px] font-black text-gold-mid/60 uppercase tracking-widest border-b border-gold-border/10 pb-1">Interfaces & Navigation</h4>
              <div className="grid grid-cols-1 gap-2.5">
                {guide.tabs.map((tab, i) => (
                  <div key={i} className="flex gap-3 items-start p-3 bg-black/5 rounded-sm border border-gold-border/5">
                    <span className="text-base shrink-0">{tab.icon}</span>
                    <div className="min-w-0">
                      <p className="text-[9px] font-black text-white uppercase leading-none mb-1.5">{tab.name}</p>
                      <p className="text-[8px] text-gray-400 leading-tight font-sans italic opacity-80">{tab.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-[8px] font-black text-gold-mid/60 uppercase tracking-widest border-b border-gold-border/10 pb-1">Essential Mandates</h4>
              <ul className="space-y-2">
                {guide.actions.map((action, i) => (
                  <li key={i} className="flex items-center gap-2.5 text-[9px] font-bold text-gray-300">
                    <span className="text-gold-mid">✦</span> {action}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="p-4 bg-gold-start/5 border border-gold-border/20 rounded-md text-left">
          <h4 className="text-[8px] font-bold uppercase text-gold-mid mb-1 tracking-widest font-sans">Security Notice</h4>
          <p className="text-[7px] dark:text-gray-400 text-gray-500 font-sans italic leading-relaxed">
            This library view is restricted to your specific mandate. Sharing officer protocols with unauthorized indigenes is a breach of Palace security.
          </p>
        </div>
      </div>
    </div>
  );
};
