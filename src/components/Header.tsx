import React, { useState } from 'react';
import { Search, Bell, User, LogOut, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Link } from 'react-router-dom';
import { SubmitEventModal } from './SubmitEventModal';

export const Header: React.FC = () => {
  const { user, login, logout } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-[#0a0a0f] border-b border-black/5 dark:border-white/10 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="text-2xl">🦄</div>
              <span
                className="text-lg font-bold tracking-tight text-[#09090b] dark:text-white"
                style={{
                  fontSize: "18px",
                  fontWeight: "normal",
                }}>FancyEvents <span
                className="text-gray-400 dark:text-gray-500"
                style={{
                  color: isDark ? "#6b7280" : "#878787"
                }}>由 Bonjour.bio 驱动</span></span>
            </Link>
            
            <div className="hidden md:flex items-center space-x-1">

              <Link to="/" className="px-4 py-2 text-sm font-medium text-[#71717a] dark:text-gray-400 hover:text-[#09090b] dark:hover:text-white hover:bg-[#F7F8FE] dark:hover:bg-white/5 rounded-lg transition-colors">
                活动
              </Link>
              <a href="https://mp.weixin.qq.com/s/B9CffHIE-VhLPeCeqdU_Lg" target="_blank" rel="noopener noreferrer" className="px-4 py-2 text-sm font-medium text-[#71717a] dark:text-gray-400 hover:text-[#09090b] dark:hover:text-white hover:bg-[#F7F8FE] dark:hover:bg-white/5 rounded-lg transition-colors">Bonjour! 是谁</a>
              <a href="https://mp.weixin.qq.com/s/ZF5vU2Fjjh3Pg-e3C32Sag" target="_blank" rel="noopener noreferrer" className="px-4 py-2 text-sm font-medium text-[#71717a] dark:text-gray-400 hover:text-[#09090b] dark:hover:text-white hover:bg-[#F7F8FE] dark:hover:bg-white/5 rounded-lg transition-colors">活动合作创意方案</a>
              <button 
                onClick={() => setIsSubmitModalOpen(true)}
                className="px-4 py-2 text-sm font-medium text-[#71717a] dark:text-gray-400 hover:text-[#09090b] dark:hover:text-white hover:bg-[#F7F8FE] dark:hover:bg-white/5 rounded-lg transition-colors flex items-center gap-1"
              >
                提交活动
              </button>
              <a 
                href="https://bonjour.bio/community/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="px-4 py-2 text-sm font-medium text-[#71717a] dark:text-gray-400 hover:text-[#09090b] dark:hover:text-white hover:bg-[#F7F8FE] dark:hover:bg-white/5 rounded-lg transition-colors"
              >
                进入社区
              </a>
              {user && (
                <Link 
                  to="/admin"
                  className="px-4 py-2 text-sm font-medium text-[#71717a] dark:text-gray-400 hover:text-[#09090b] dark:hover:text-white hover:bg-[#F7F8FE] dark:hover:bg-white/5 rounded-lg transition-colors"
                >
                  管理后台
                </Link>
              )}
            </div>

            <div className="flex items-center space-x-3">

              <div className="h-6 w-px bg-black/5 dark:bg-white/10 mx-1"></div>
              
              {/* Theme Toggle Button */}
              <button
                onClick={toggleTheme}
                className="p-2 text-gray-400 dark:text-gray-500 hover:text-[#09090b] dark:hover:text-white hover:bg-[#F7F8FE] dark:hover:bg-white/5 rounded-lg transition-colors"
                title={isDark ? '切换到浅色模式' : '切换到深色模式'}
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              
              {user && (
                <div className="flex items-center gap-2">
                  <Link to="/profile" className="flex items-center gap-2 hover:bg-[#F7F8FE] dark:hover:bg-white/5 p-1 pr-3 rounded-lg transition-all hover:scale-95">
                    <div className="w-8 h-8 bg-[#F7F8FE] dark:bg-white/10 text-[#2072F3] rounded-full flex items-center justify-center font-bold text-sm border border-[#2072F3]/10 dark:border-white/10">
                      {user.email[0].toUpperCase()}
                    </div>
                    <span className="text-sm font-medium hidden sm:block text-[#09090b] dark:text-white">{user.email.split('@')[0]}</span>
                  </Link>
                  <button
                    onClick={logout}
                    className="p-2 text-gray-400 dark:text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                    title="退出登录"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
      <SubmitEventModal isOpen={isSubmitModalOpen} onClose={() => setIsSubmitModalOpen(false)} />
    </>
  );
};
