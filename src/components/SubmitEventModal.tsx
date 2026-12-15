import React, { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { client } from '../lib/client';
import { ImageUpload } from './ImageUpload';
import { EventTypeSelect } from './EventTypeSelect';
import { EventLocationSelect } from './EventLocationSelect';

interface SubmitEventModalProps {
  isOpen: boolean;
  onClose: () => void;
}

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

export const SubmitEventModal: React.FC<SubmitEventModalProps> = ({ isOpen, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    image: '',
    type: '',
    location: '',
    time: '',
    organizer: '',
    link: ''
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await client.api.fetch('/api/events/submit', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        alert('活动提交成功！等待管理员审核。');
        onClose();
        setFormData({
          title: '',
          image: '',
          type: '',
          location: '',
          time: '',
          organizer: '',
          link: ''
        });
      } else {
        alert('提交失败，请重试');
      }
    } catch (error) {
      console.error('Submit failed', error);
      alert('提交失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-[#12121a] rounded-2xl shadow-xl w-full max-w-lg relative overflow-hidden max-h-[90vh] overflow-y-auto transition-colors">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 z-10"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-2 dark:text-white">提交活动</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">填写活动信息，审核通过后将展示在首页</p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">活动名称 *</label>
              <input
                required
                type="text"
                className="w-full px-3 py-2 border border-gray-300 dark:border-white/10 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-[#1a1a24] text-gray-900 dark:text-white"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                placeholder="请输入活动名称"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">活动图片 *</label>
              <ImageUpload
                value={formData.image}
                onChange={value => setFormData({...formData, image: value})}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">类型 *</label>
                <EventTypeSelect
                  value={formData.type}
                  onChange={value => setFormData({...formData, type: value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">时间 *</label>
                <input
                  required
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-white/10 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-[#1a1a24] text-gray-900 dark:text-white"
                  value={formatDateForInput(formData.time)}
                  onChange={e => setFormData({...formData, time: formatDateForSubmit(e.target.value)})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">地点 *</label>
              <EventLocationSelect
                value={formData.location}
                onChange={value => setFormData({...formData, location: value})}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">主办方</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 dark:border-white/10 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-[#1a1a24] text-gray-900 dark:text-white"
                value={formData.organizer}
                onChange={e => setFormData({...formData, organizer: e.target.value})}
                placeholder="主办方名称"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">详情链接</label>
              <input
                type="url"
                className="w-full px-3 py-2 border border-gray-300 dark:border-white/10 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-[#1a1a24] text-gray-900 dark:text-white"
                value={formData.link}
                onChange={e => setFormData({...formData, link: e.target.value})}
                placeholder="https://"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#2072F3] text-white py-3 rounded-xl font-medium hover:bg-[#1a65d8] transition-colors flex items-center justify-center gap-2 mt-6"
            >
              {loading && <Loader2 className="w-5 h-5 animate-spin" />}
              提交审核
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
