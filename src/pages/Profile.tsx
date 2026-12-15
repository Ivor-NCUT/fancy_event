import React, { useEffect, useState } from 'react';
import { Header } from '../components/Header';
import { EventCard } from '../components/EventCard';
import { useAuth } from '../context/AuthContext';
import { client } from '../lib/client';
import { Event } from '../types/event';
import { Edit, Save, X, Loader2, User as UserIcon } from 'lucide-react';
import { ImageUpload } from '../components/ImageUpload';

export const Profile: React.FC = () => {
  const { user } = useAuth();
  const [bookmarkedEvents, setBookmarkedEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    image: ''
  });

  useEffect(() => {
    if (user) {
      setEditForm({
        name: user.name || '',
        image: user.image || ''
      });

      Promise.all([
        client.api.fetch('/api/bookmarks'),
        client.api.fetch('/api/public/events')
      ]).then(async ([bookmarksRes, eventsRes]) => {
        if (bookmarksRes.ok && eventsRes.ok) {
          const { data: bookmarksData } = await bookmarksRes.json();
          const { data: eventsData } = await eventsRes.json();
          
          const ids = new Set(bookmarksData.map((b: any) => b.eventId));
          const allEvents = eventsData.map((e: any) => ({ ...e, id: e.id.toString() }));
          setBookmarkedEvents(allEvents.filter((e: any) => ids.has(e.id)));
        }
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const res = await client.api.fetch('/api/user/profile', {
        method: 'PUT',
        body: JSON.stringify(editForm)
      });
      
      if (res.ok) {
        window.location.reload();
      } else {
        alert('保存失败');
      }
    } catch (e) {
      console.error('Failed to update profile', e);
      alert('保存失败');
    } finally {
      setSaving(false);
    }
  };

  if (!user && !loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f]">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Please login to view your profile</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0f] font-sans text-gray-900 dark:text-white transition-colors">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Profile Section */}
        <div className="bg-white dark:bg-[#12121a] rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-white/10 mb-8 transition-colors">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
            <div className="relative group">
              <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-100 dark:bg-[#1a1a24] border-4 border-white dark:border-[#12121a] shadow-md">
                {isEditing ? (
                  <div className="w-full h-full">
                     <ImageUpload 
                       value={editForm.image} 
                       onChange={val => setEditForm({...editForm, image: val})} 
                     />
                  </div>
                ) : (
                  <img 
                    src={user?.image || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + user?.email} 
                    alt={user?.name} 
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            </div>
            
            <div className="flex-1 w-full">
              <div className="flex justify-between items-start">
                <div className="space-y-2 w-full max-w-md">
                  {isEditing ? (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">昵称</label>
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={e => setEditForm({...editForm, name: e.target.value})}
                          className="w-full px-4 py-2 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2072F3]/20 focus:border-[#2072F3] bg-white dark:bg-[#1a1a24] text-gray-900 dark:text-white"
                          placeholder="设置一个昵称"
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{user?.name || '未设置昵称'}</h1>
                      <p className="text-gray-500 dark:text-gray-400">{user?.email}</p>
                    </>
                  )}
                </div>
                
                <div>
                  {isEditing ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => setIsEditing(false)}
                        className="px-4 py-2 bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-white/20 transition-colors flex items-center gap-2"
                      >
                        <X className="w-4 h-4" />
                        取消
                      </button>
                      <button
                        onClick={handleSaveProfile}
                        disabled={saving}
                        className="px-4 py-2 bg-[#2072F3] text-white rounded-xl font-medium hover:bg-[#1a65d8] transition-colors flex items-center gap-2"
                      >
                        {saving ? <Loader2 className="w-4 h-4 animate-spin\" /> : <Save className="w-4 h-4\" />}
                        保存
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="px-4 py-2 bg-white dark:bg-[#1a1a24] border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-white/5 transition-colors flex items-center gap-2"
                    >
                      <Edit className="w-4 h-4" />
                      编辑资料
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">我的收藏</h2>
        
        {loading ? (
          <div className="text-center py-20 text-gray-500 dark:text-gray-400">Loading...</div>
        ) : bookmarkedEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {bookmarkedEvents.map(event => (
              <EventCard 
                key={event.id} 
                event={event} 
                isBookmarked={true}
                onToggleBookmark={() => {
                   setBookmarkedEvents(prev => prev.filter(e => e.id !== event.id));
                   client.api.fetch(`/api/bookmarks/${event.id}`, { method: 'DELETE' });
                }}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-gray-500 dark:text-gray-400 bg-white dark:bg-[#12121a] rounded-2xl border border-gray-100 dark:border-white/10 transition-colors">
            <div className="flex justify-center mb-4">
              <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-full">
                <UserIcon className="w-8 h-8 text-gray-400 dark:text-gray-500" />
              </div>
            </div>
            <p>暂无收藏活动</p>
            <a href="/" className="text-[#2072F3] hover:underline mt-2 inline-block">去首页看看</a>
          </div>
        )}
      </main>
    </div>
  );
};
