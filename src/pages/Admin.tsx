import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { client } from '../lib/client';
import { Event } from '../types/event';
import { Plus, Edit, Trash2, X, Save, Loader2, UserPlus, Home, ArrowLeft, Check, XCircle, Pin, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ImageUpload } from '../components/ImageUpload';
import { EventTypeSelect } from '../components/EventTypeSelect';
import { EventLocationSelect } from '../components/EventLocationSelect';

// Helper to format date string for date input
const formatDateForInput = (dateStr: string) => {
  if (!dateStr) return '';
  // If it's "YYYY-MM-DD HH:mm" or "YYYY-MM-DD"
  const match = dateStr.match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) {
    return match[1];
  }
  // If it's "MM-DD HH:mm", add current year
  if (dateStr.match(/^\d{2}-\d{2}/)) {
    const year = new Date().getFullYear();
    return `${year}-${dateStr.split(' ')[0]}`;
  }
  return '';
};

// Helper to format input value back to display string
const formatDateForSubmit = (dateStr: string) => {
  return dateStr;
};

export const Admin: React.FC = () => {
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [currentEvent, setCurrentEvent] = useState<Partial<Event>>({});
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'published' | 'pending' | 'admins'>('published');
  
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [admins, setAdmins] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      checkAdminStatus();
    } else {
      setCheckingAdmin(false);
    }
  }, [user]);

  const checkAdminStatus = async () => {
    try {
      const res = await client.api.fetch('/api/is-admin');
      if (res.ok) {
        const { isAdmin } = await res.json();
        setIsAdmin(isAdmin);
        if (isAdmin) {
          fetchEvents();
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setCheckingAdmin(false);
    }
  };

  const fetchAdmins = async () => {
    try {
      const res = await client.api.fetch('/api/admins');
      if (res.ok) {
        const { data } = await res.json();
        setAdmins(data);
      }
    } catch (e) {
      console.error('Failed to fetch admins', e);
    }
  };

  useEffect(() => {
    if (isAdmin && activeTab === 'admins') {
      fetchAdmins();
    }
  }, [activeTab, isAdmin]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await client.api.fetch('/api/admin/events');
      if (res.ok) {
        const { data } = await res.json();
        setEvents(data.map((e: any) => ({ ...e, id: e.id.toString() })));
      }
    } catch (error) {
      console.error('Failed to fetch events', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAdmin = async () => {
    if (!newAdminEmail) return;
    try {
      const res = await client.api.fetch('/api/admins', {
        method: 'POST',
        body: JSON.stringify({ email: newAdminEmail })
      });
      if (res.ok) {
        alert('添加管理员成功');
        setShowAddAdmin(false);
        setNewAdminEmail('');
        if (activeTab === 'admins') fetchAdmins();
      } else {
        alert('添加失败');
      }
    } catch (e) {
      alert('添加失败');
    }
  };

  const handleRemoveAdmin = async (email: string) => {
    if (!confirm(`确定要移除管理员 ${email} 吗？`)) return;
    try {
      const res = await client.api.fetch(`/api/admins/${email}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setAdmins(prev => prev.filter(a => a.email !== email));
      } else {
        const data = await res.json();
        alert(data.error || '移除失败');
      }
    } catch (e) {
      alert('移除失败');
    }
  };

  const handleSave = async () => {
    if (!currentEvent.title || !currentEvent.image || !currentEvent.type || !currentEvent.location || !currentEvent.time) {
      alert('请填写所有必填项');
      return;
    }

    setSaving(true);
    try {
      if (currentEvent.id) {
        // Update
        const res = await client.api.fetch(`/api/events/${currentEvent.id}`, {
          method: 'PUT',
          body: JSON.stringify(currentEvent)
        });
        if (res.ok) {
          const { data } = await res.json();
          setEvents(prev => prev.map(e => e.id === data.id.toString() ? { ...data, id: data.id.toString() } : e));
          setIsEditing(false);
          setCurrentEvent({});
        }
      } else {
        // Create
        const res = await client.api.fetch('/api/events', {
          method: 'POST',
          body: JSON.stringify(currentEvent)
        });
        if (res.ok) {
          const { data } = await res.json();
          setEvents(prev => [{ ...data, id: data.id.toString() }, ...prev]);
          setIsEditing(false);
          setCurrentEvent({});
        }
      }
    } catch (error) {
      console.error('Failed to save event', error);
      alert('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个活动吗？')) return;
    
    try {
      const res = await client.api.fetch(`/api/events/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setEvents(prev => prev.filter(e => e.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete event', error);
    }
  };

  const handlePin = async (event: Event) => {
    try {
      const newPinnedState = !event.isPinned;
      const res = await client.api.fetch(`/api/events/${event.id}/pin`, {
        method: 'PUT',
        body: JSON.stringify({ isPinned: newPinnedState })
      });
      if (res.ok) {
        setEvents(prev => prev.map(e => e.id === event.id ? { ...e, isPinned: newPinnedState ? 1 : 0 } : e));
      }
    } catch (error) {
      console.error('Failed to pin event', error);
    }
  };

  const handleApprove = async (event: Event) => {
    try {
      const res = await client.api.fetch(`/api/events/${event.id}`, {
        method: 'PUT',
        body: JSON.stringify({ ...event, status: 'approved' })
      });
      if (res.ok) {
        await fetchEvents();
      }
    } catch (error) {
      console.error('Failed to approve event', error);
    }
  };

  const handleReject = async (id: string) => {
    if (!confirm('确定要拒绝并删除这个活动吗？')) return;
    handleDelete(id);
  };

  if (checkingAdmin) {
    return (
      <div className="min-h-screen pt-24 flex justify-center bg-[#F7F8FE] dark:bg-[#0a0a0f]">
        <Loader2 className="w-8 h-8 animate-spin text-[#2072F3]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen pt-24 flex flex-col items-center justify-center bg-[#F7F8FE] dark:bg-[#0a0a0f]">
        <h1 className="text-2xl font-bold mb-4 dark:text-white">需要登录才能访问管理后台</h1>
        <button 
          onClick={login}
          className="px-6 py-3 bg-[#2072F3] text-white rounded-xl font-medium hover:bg-[#1a65d8] transition-colors"
        >
          立即登录
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen pt-24 flex flex-col items-center justify-center bg-[#F7F8FE] dark:bg-[#0a0a0f]">
        <h1 className="text-2xl font-bold mb-4 text-red-500">访问被拒绝</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8">您没有权限访问此页面</p>
        <button 
          onClick={() => navigate('/')}
          className="px-6 py-3 bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-white/20 transition-colors"
        >
          返回首页
        </button>
      </div>
    );
  }

  const filteredEvents = events.filter(e => {
    if (activeTab === 'published') return e.status === 'approved' || !e.status; // Default to approved if no status
    if (activeTab === 'pending') return e.status === 'pending';
    return false;
  });

  return (
    <div className="min-h-screen bg-[#F7F8FE] dark:bg-[#0a0a0f] pt-24 pb-12 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/')}
              className="p-2 hover:bg-white dark:hover:bg-white/10 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-500" />
            </button>
            <h1 className="text-3xl font-bold text-[#09090b] dark:text-white">活动管理</h1>
          </div>
          <div className="flex gap-3">
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-[#12121a] text-red-500 rounded-xl font-medium hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors shadow-sm"
            >
              <LogOut className="w-5 h-5" />
              退出登录
            </button>
            <button
              onClick={() => setShowAddAdmin(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-[#12121a] text-[#2072F3] rounded-xl font-medium hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors shadow-sm"
            >
              <UserPlus className="w-5 h-5" />
              添加管理员
            </button>
            <button
              onClick={() => {
                setCurrentEvent({});
                setIsEditing(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-[#2072F3] text-white rounded-xl font-medium hover:bg-[#1a65d8] transition-colors shadow-lg shadow-blue-500/20"
            >
              <Plus className="w-5 h-5" />
              新建活动
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-gray-200 dark:border-white/10">
          <button
            onClick={() => setActiveTab('published')}
            className={`pb-3 px-4 font-medium text-sm transition-colors relative ${
              activeTab === 'published' 
                ? 'text-[#2072F3]' 
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            已发布
            {activeTab === 'published' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2072F3]" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('pending')}
            className={`pb-3 px-4 font-medium text-sm transition-colors relative ${
              activeTab === 'pending' 
                ? 'text-[#2072F3]' 
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            待审核
            {events.filter(e => e.status === 'pending').length > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-full text-xs">
                {events.filter(e => e.status === 'pending').length}
              </span>
            )}
            {activeTab === 'pending' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2072F3]" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('admins')}
            className={`pb-3 px-4 font-medium text-sm transition-colors relative ${
              activeTab === 'admins' 
                ? 'text-[#2072F3]' 
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            管理员列表
            {activeTab === 'admins' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2072F3]" />
            )}
          </button>
        </div>

        {showAddAdmin && (
          <div className="mb-8 bg-white dark:bg-[#12121a] p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-white/10 animate-in slide-in-from-top-4">
            <h3 className="text-lg font-bold mb-4 dark:text-white">添加管理员</h3>
            <div className="flex gap-4">
              <input
                type="email"
                placeholder="输入邮箱地址"
                className="flex-1 px-4 py-2 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2072F3]/20 focus:border-[#2072F3] bg-white dark:bg-[#1a1a24] text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                value={newAdminEmail}
                onChange={e => setNewAdminEmail(e.target.value)}
              />
              <button
                onClick={handleAddAdmin}
                className="px-6 py-2 bg-[#2072F3] text-white rounded-xl font-medium hover:bg-[#1a65d8] transition-colors"
              >
                确认添加
              </button>
              <button
                onClick={() => setShowAddAdmin(false)}
                className="px-6 py-2 bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-white/20 transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[#2072F3]" />
          </div>
        ) : activeTab === 'admins' ? (
          <div className="bg-white dark:bg-[#12121a] rounded-2xl shadow-sm border border-gray-100 dark:border-white/10 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50 dark:bg-white/5 border-b border-gray-100 dark:border-white/10">
                <tr>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400">管理员</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400">邮箱</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400">添加时间</th>
                  <th className="px-6 py-4 text-sm font-semibold text-gray-500 dark:text-gray-400 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-white/10">
                {admins.map((admin) => (
                  <tr key={admin.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {admin.image ? (
                          <img src={admin.image} alt={admin.name} className="w-8 h-8 rounded-full object-cover" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center text-gray-400 dark:text-gray-500 text-xs font-bold">
                            {admin.name ? admin.name[0].toUpperCase() : 'A'}
                          </div>
                        )}
                        <span className="font-medium text-gray-900 dark:text-white">{admin.name || '未知用户'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">{admin.email}</td>
                    <td className="px-6 py-4 text-sm text-gray-400 dark:text-gray-500">
                      {new Date(admin.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleRemoveAdmin(admin.email)}
                        className="text-red-500 hover:text-red-600 text-sm font-medium hover:bg-red-50 dark:hover:bg-red-500/10 px-3 py-1 rounded-lg transition-colors"
                      >
                        移除
                      </button>
                    </td>
                  </tr>
                ))}
                {admins.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-gray-400 dark:text-gray-500">
                      暂无管理员数据
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map(event => {
              const image = (event.image || '').trim();
              const isDefault = image.includes('default-event') || image.includes('placeholder');
              const hasValidImage = image.length > 0 && !isDefault;
              return (
                <div key={event.id} className={`bg-white dark:bg-[#12121a] rounded-2xl shadow-sm border ${!hasValidImage ? 'border-red-300 dark:border-red-500/50 ring-4 ring-red-50 dark:ring-red-500/10' : 'border-gray-100 dark:border-white/10'} overflow-hidden group hover:shadow-md transition-all`}>
                  <div className="aspect-video relative overflow-hidden bg-gray-100 dark:bg-[#1a1a24]">
                    {hasValidImage ? (
                      <img 
                        src={event.image} 
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 bg-gray-50">
                        <span className="text-sm font-medium">暂无图片</span>
                      </div>
                    )}
                    
                    {!hasValidImage && (
                      <div className="absolute inset-0 bg-red-500/5 flex items-center justify-center pointer-events-none">
                        <div className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm">
                          缺少图片 (已隐藏)
                        </div>
                      </div>
                    )}

                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handlePin(event)}
                      className={`p-2 bg-white/90 backdrop-blur-sm rounded-lg hover:bg-white shadow-sm transition-colors ${event.isPinned ? 'text-[#2072F3]' : 'text-gray-400'}`}
                      title={event.isPinned ? "取消置顶" : "置顶活动"}
                    >
                      <Pin className={`w-4 h-4 ${event.isPinned ? 'fill-current' : ''}`} />
                    </button>
                    <button 
                      onClick={() => {
                        setCurrentEvent(event);
                        setIsEditing(true);
                      }}
                      className="p-2 bg-white/90 backdrop-blur-sm rounded-lg hover:bg-white text-gray-700 shadow-sm"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(event.id)}
                      className="p-2 bg-white/90 backdrop-blur-sm rounded-lg hover:bg-white text-red-500 shadow-sm"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {event.status === 'pending' && (
                    <div className="absolute top-4 left-4 px-3 py-1 bg-yellow-500/90 backdrop-blur-sm text-white text-xs font-bold rounded-full">
                      待审核
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-2.5 py-1 bg-[#F7F8FE] dark:bg-white/10 text-[#2072F3] text-xs font-bold rounded-lg">
                      {event.type}
                    </span>
                    <span className="text-xs text-gray-400 dark:text-gray-500">{event.time}</span>
                  </div>
                  <h3 className="font-bold text-lg mb-2 line-clamp-1 dark:text-white">{event.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-1">{event.location}</p>
                  
                  {activeTab === 'pending' && (
                    <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100 dark:border-white/10">
                      <button
                        onClick={() => handleApprove(event)}
                        className="flex-1 py-2 bg-green-50 dark:bg-green-500/20 text-green-600 dark:text-green-400 rounded-lg text-sm font-bold hover:bg-green-100 dark:hover:bg-green-500/30 transition-colors flex items-center justify-center gap-1"
                      >
                        <Check className="w-4 h-4" />
                        通过
                      </button>
                      <button
                        onClick={() => handleReject(event.id)}
                        className="flex-1 py-2 bg-red-50 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-lg text-sm font-bold hover:bg-red-100 dark:hover:bg-red-500/30 transition-colors flex items-center justify-center gap-1"
                      >
                        <XCircle className="w-4 h-4" />
                        拒绝
                      </button>
                    </div>
                  )}
                  
                  {event.submittedBy && (
                    <div className="mt-2 text-xs text-gray-400 dark:text-gray-500">
                      提交者: {event.submittedBy}
                    </div>
                  )}
                </div>
              </div>
            ); })}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-[#12121a] rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 dark:border-white/10 flex justify-between items-center sticky top-0 bg-white dark:bg-[#12121a] z-10">
              <h2 className="text-xl font-bold dark:text-white">{currentEvent.id ? '编辑活动' : '新建活动'}</h2>
              <button 
                onClick={() => setIsEditing(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">活动名称</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2072F3]/20 focus:border-[#2072F3] bg-white dark:bg-[#1a1a24] text-gray-900 dark:text-white"
                  value={currentEvent.title || ''}
                  onChange={e => setCurrentEvent({...currentEvent, title: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">活动图片</label>
                <ImageUpload
                  value={currentEvent.image || ''}
                  onChange={value => setCurrentEvent({...currentEvent, image: value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">类型</label>
                  <EventTypeSelect
                    value={currentEvent.type || ''}
                    onChange={value => setCurrentEvent({...currentEvent, type: value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">时间</label>
                  <input
                    type="date"
                    className="w-full px-4 py-2 border border-gray-200 dark:border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2072F3]/20 focus:border-[#2072F3] bg-white dark:bg-[#1a1a24] text-gray-900 dark:text-white"
                    value={formatDateForInput(currentEvent.time || '')}
                    onChange={e => setCurrentEvent({...currentEvent, time: formatDateForSubmit(e.target.value)})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">地点</label>
                <EventLocationSelect
                  value={currentEvent.location || ''}
                  onChange={value => setCurrentEvent({...currentEvent, location: value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">主办方</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2072F3]/20 focus:border-[#2072F3]"
                  value={currentEvent.organizer || ''}
                  onChange={e => setCurrentEvent({...currentEvent, organizer: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">详情链接</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2072F3]/20 focus:border-[#2072F3]"
                  value={currentEvent.link || ''}
                  onChange={e => setCurrentEvent({...currentEvent, link: e.target.value})}
                />
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 flex justify-end gap-3 sticky bottom-0 bg-white">
              <button 
                onClick={() => setIsEditing(false)}
                className="px-6 py-2 bg-gray-100 text-gray-600 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
              <button 
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2 bg-[#2072F3] text-white rounded-xl font-medium hover:bg-[#1a65d8] transition-colors flex items-center gap-2"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
