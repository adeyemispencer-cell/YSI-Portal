
import React, { useState, useEffect, useRef } from 'react';
import { Button } from './ui/Button';
import { Member } from '../types';

interface VirtualMeetingProps {
  currentUser: Member;
  onEndCall: () => void;
}

interface Participant {
  id: string;
  name: string;
  isMuted: boolean;
  isVideoOff: boolean;
  avatarUrl?: string;
}

export const VirtualMeeting: React.FC<VirtualMeetingProps> = ({ currentUser, onEndCall }) => {
  const [joined, setJoined] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // Simulated remote participants
  const [participants, setParticipants] = useState<Participant[]>([
    { id: '2', name: 'Supreme Bolu', isMuted: false, isVideoOff: false },
    { id: '3', name: 'Supreme Kemi', isMuted: true, isVideoOff: true },
    { id: '4', name: 'Supreme Tunde', isMuted: false, isVideoOff: false },
  ]);

  useEffect(() => {
    startCamera();
    return () => {
      // Cleanup tracks on unmount
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    // Attach stream to video element when stream is ready or camera is toggled
    if (videoRef.current && localStream) {
      videoRef.current.srcObject = localStream;
    }
  }, [localStream, joined]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setLocalStream(stream);
    } catch (err) {
      console.error("Error accessing media devices:", err);
      // Fallback or alert user
    }
  };

  const toggleMic = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach(track => track.enabled = !micOn);
      setMicOn(!micOn);
    }
  };

  const toggleCamera = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach(track => track.enabled = !cameraOn);
      setCameraOn(!cameraOn);
    }
  };

  const handleJoin = () => {
    setJoined(true);
  };

  if (!joined) {
    return (
      <div className="fixed inset-0 z-50 bg-gray-900 flex items-center justify-center p-4 animate-fade-in">
        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col md:flex-row">
           <div className="bg-yoruba-900 text-white p-8 md:w-1/2 flex flex-col justify-center items-center text-center">
              <h2 className="text-3xl font-serif font-bold mb-4">Meeting Room</h2>
              <p className="opacity-80 mb-8">YSI Weekly General Meeting</p>
              <div className="text-4xl mb-4">🎥</div>
              <p className="text-sm opacity-70">Check your audio and video settings before joining.</p>
           </div>
           
           <div className="p-8 md:w-1/2 flex flex-col items-center gap-6">
              <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden shadow-inner">
                 <video 
                    ref={videoRef} 
                    autoPlay 
                    muted 
                    playsInline 
                    className={`w-full h-full object-cover transform scale-x-[-1] ${!cameraOn ? 'hidden' : ''}`} 
                 />
                 {!cameraOn && (
                    <div className="absolute inset-0 flex items-center justify-center text-white">
                       <div className="w-20 h-20 rounded-full bg-gray-700 flex items-center justify-center text-2xl font-bold">
                          {currentUser.name.charAt(0)}
                       </div>
                    </div>
                 )}
                 <div className="absolute bottom-2 left-2 text-white text-xs bg-black/50 px-2 py-1 rounded">
                    You ({currentUser.name})
                 </div>
              </div>

              <div className="flex gap-4">
                 <button onClick={toggleMic} className={`p-4 rounded-full transition-colors ${micOn ? 'bg-gray-200 hover:bg-gray-300' : 'bg-red-100 text-red-600'}`}>
                    {micOn ? '🎤' : '🔇'}
                 </button>
                 <button onClick={toggleCamera} className={`p-4 rounded-full transition-colors ${cameraOn ? 'bg-gray-200 hover:bg-gray-300' : 'bg-red-100 text-red-600'}`}>
                    {cameraOn ? '📹' : '🚫'}
                 </button>
              </div>

              <div className="flex gap-2 w-full">
                 <Button variant="ghost" onClick={onEndCall} className="flex-1">Cancel</Button>
                 <Button onClick={handleJoin} className="flex-1 bg-green-600 hover:bg-green-700 border-transparent text-white">Join Meeting</Button>
              </div>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-gray-900 text-white flex flex-col animate-fade-in">
      {/* Header */}
      <div className="h-16 bg-gray-800 flex items-center justify-between px-6 shadow-md">
         <div className="flex items-center gap-2">
            <span className="text-xl">📹</span>
            <h3 className="font-bold">YSI General Meeting</h3>
            <span className="bg-green-500 text-xs px-2 py-0.5 rounded ml-2">LIVE</span>
         </div>
         <div className="text-sm opacity-70">
            {participants.length + 1} Participants
         </div>
      </div>

      {/* Grid */}
      <div className="flex-1 p-4 overflow-y-auto">
         <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 h-full content-center">
            {/* Local User */}
            <div className="aspect-video bg-gray-800 rounded-xl overflow-hidden relative shadow-lg ring-2 ring-green-500">
               <video 
                 ref={videoRef} 
                 autoPlay 
                 muted 
                 playsInline 
                 className={`w-full h-full object-cover transform scale-x-[-1] ${!cameraOn ? 'hidden' : ''}`} 
               />
               {!cameraOn && (
                  <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-20 h-20 rounded-full bg-gray-700 flex items-center justify-center text-2xl font-bold">
                        {currentUser.name.charAt(0)}
                      </div>
                  </div>
               )}
               <div className="absolute bottom-3 left-3 bg-black/60 px-2 py-1 rounded text-sm font-bold flex items-center gap-2">
                  You {micOn ? '' : '🔇'}
               </div>
            </div>

            {/* Remote Participants */}
            {participants.map(p => (
               <div key={p.id} className="aspect-video bg-gray-800 rounded-xl overflow-hidden relative shadow-lg flex items-center justify-center">
                  {p.isVideoOff ? (
                     <div className="w-20 h-20 rounded-full bg-yoruba-600 flex items-center justify-center text-2xl font-bold">
                        {p.name.split(' ')[1]?.charAt(0) || p.name.charAt(0)}
                     </div>
                  ) : (
                     <img 
                       src={`https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=random`} 
                       alt={p.name}
                       className="w-full h-full object-cover" 
                     />
                  )}
                  
                  <div className="absolute bottom-3 left-3 bg-black/60 px-2 py-1 rounded text-sm font-bold flex items-center gap-2">
                     {p.name} {p.isMuted ? '🔇' : '🎤'}
                  </div>
               </div>
            ))}
         </div>
      </div>

      {/* Control Bar */}
      <div className="h-20 bg-gray-800 flex items-center justify-center gap-6 px-4">
         <ControlBtn onClick={toggleMic} active={micOn} iconOn="🎤" iconOff="🔇" label={micOn ? "Mute" : "Unmute"} />
         <ControlBtn onClick={toggleCamera} active={cameraOn} iconOn="📹" iconOff="🚫" label={cameraOn ? "Stop Video" : "Start Video"} />
         
         <div className="h-10 w-px bg-gray-600 mx-2"></div>
         
         <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-white transition">
            <div className="p-3 rounded-xl bg-gray-700 hover:bg-gray-600">💻</div>
            <span className="text-xs">Share</span>
         </button>
         <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-white transition">
            <div className="p-3 rounded-xl bg-gray-700 hover:bg-gray-600">👥</div>
            <span className="text-xs">People</span>
         </button>
         <button className="flex flex-col items-center gap-1 text-gray-400 hover:text-white transition">
            <div className="p-3 rounded-xl bg-gray-700 hover:bg-gray-600">💬</div>
            <span className="text-xs">Chat</span>
         </button>

         <div className="h-10 w-px bg-gray-600 mx-2"></div>

         <button 
           onClick={onEndCall}
           className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg transition-transform hover:scale-105"
         >
            End Call
         </button>
      </div>
    </div>
  );
};

const ControlBtn: React.FC<{ onClick: () => void; active: boolean; iconOn: string; iconOff: string; label: string }> = ({ onClick, active, iconOn, iconOff, label }) => (
   <button onClick={onClick} className="flex flex-col items-center gap-1 min-w-[60px]">
      <div className={`p-3 rounded-xl transition-colors ${active ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-red-500/20 text-red-500 border border-red-500'}`}>
         {active ? iconOn : iconOff}
      </div>
      <span className="text-xs text-gray-300">{label}</span>
   </button>
);
