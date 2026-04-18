
import React, { useState, useEffect } from 'react';
import { Button } from './ui/Button';
import { Post, Member } from '../types';
import { createNotification } from '../services/notificationService';

interface CreatePostProps {
  currentUser: Member;
  onPostCreated: () => void;
  editPost?: Post | null;
}

export const CreatePost: React.FC<CreatePostProps> = ({ currentUser, onPostCreated, editPost }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editPost) {
      setTitle(editPost.title);
      setContent(editPost.content);
      setImageUrl(editPost.imageUrl || '');
    }
  }, [editPost]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImageUrl(ev.target?.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handlePublish = () => {
    if (!title.trim() || !content.trim()) {
      alert("Post requires a title and content.");
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const existingPosts: Post[] = JSON.parse(localStorage.getItem('ysi_posts') || '[]');
      
      if (editPost) {
        const updatedPosts = existingPosts.map(p => p.id === editPost.id ? {
          ...p,
          title,
          content,
          imageUrl,
          status: currentUser.isAdmin ? 'approved' : 'pending' as any 
        } : p);
        localStorage.setItem('ysi_posts', JSON.stringify(updatedPosts));
      } else {
        // Fix: Add missing 'likes' property to conform to Post interface
        const newPost: Post = {
          id: crypto.randomUUID(),
          title,
          content,
          imageUrl,
          authorId: currentUser.id,
          authorName: currentUser.name,
          authorRole: currentUser.role,
          authorTribe: currentUser.tribe,
          date: Date.now(),
          likes: [],
          status: currentUser.isAdmin ? 'approved' : 'pending',
          comments: []
        };
        localStorage.setItem('ysi_posts', JSON.stringify([newPost, ...existingPosts]));
        
        if (!currentUser.isAdmin) {
          createNotification(
            "Review Required", 
            `${currentUser.name} submitted a new community post for review.`, 
            'POST_CREATED'
          );
        }
      }

      setLoading(false);
      onPostCreated();
    }, 800);
  };

  return (
    <div className="animate-fade-in space-y-3 pb-20">
      <div className="regal-card p-4 rounded-md bg-white dark:bg-obsidian-panel border-gold-border/30 shadow-md">
        <div className="flex justify-between items-center mb-4 pb-2 border-b border-gold-border/10">
          <h2 className="text-sm font-black text-royal-950 dark:text-gold-mid font-serif uppercase tracking-widest">
            {editPost ? 'Edit Update' : 'New Community Update'}
          </h2>
          <div className="text-[6px] font-bold uppercase text-gold-heritage dark:text-gold-mid opacity-60 tracking-[0.1em] font-sans">
            Review: {currentUser.isAdmin ? 'Instant' : 'Queue'}
          </div>
        </div>

        <div className="space-y-4">
          <div className="text-left">
            <label className="block text-[6px] font-bold uppercase text-gray-500 mb-1 ml-1 font-sans">Headline</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-2.5 border border-gold-border/20 rounded-sm focus:border-gold-mid outline-none text-[10px] font-bold dark:text-white bg-black/5 font-sans"
              placeholder="Descriptive title..."
            />
          </div>

          <div className="text-left">
             <label className="block text-[6px] font-bold uppercase text-gray-500 mb-1 ml-1 font-sans">Attach Image</label>
             <div 
               className="border-2 border-dashed border-gold-border/20 rounded-md p-4 text-center hover:bg-gold-start/5 transition-all cursor-pointer bg-black/5"
               onClick={() => !imageUrl && document.getElementById('post-img')?.click()}
             >
                {imageUrl ? (
                  <div className="relative inline-block">
                    <img src={imageUrl} alt="Preview" className="max-h-32 mx-auto rounded-sm" />
                    <button 
                      onClick={(e) => { e.stopPropagation(); setImageUrl(''); }}
                      className="absolute -top-2 -right-2 bg-red-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-[8px]"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <label className="cursor-pointer block">
                    <input id="post-img" type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    <span className="text-2xl block mb-1">📸</span>
                    <span className="text-gold-mid/40 font-bold uppercase text-[7px] tracking-widest font-sans">Upload Asset</span>
                  </label>
                )}
             </div>
          </div>

          <div className="text-left">
            <label className="block text-[6px] font-bold uppercase text-gray-500 mb-1 ml-1 font-sans">Content Body</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-2.5 border border-gold-border/20 rounded-sm h-32 focus:border-gold-mid outline-none text-[10px] font-bold dark:text-white bg-black/5 resize-none leading-relaxed font-sans"
              placeholder="What would you like to share?"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={onPostCreated} className="px-4 text-[8px] font-sans">Cancel</Button>
            <Button onClick={handlePublish} isLoading={loading} className="flex-1 py-3 text-[10px] font-sans">
              {editPost ? 'Save Changes' : 'Submit for Review'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
