import React, { useState, useEffect } from 'react';
import { Header } from '../components/Header';
import { EventCard } from '../components/EventCard';
import { EventTable } from '../components/EventTable';
import { CalendarView } from '../components/CalendarView';
import { Filter, List, Grid, Calendar as CalendarIcon, MapPin, Bell, Check, Search, Tag, Clock, ChevronLeft, ChevronRight, Share2, CalendarDays, CalendarRange } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { client } from '../lib/client';
import { Event } from '../types/event';
import { ShareModal } from '../components/ShareModal';

const parseEventDate = (timeStr: string) => {
  if (!timeStr || timeStr === '时间待定') return new Date(9999, 11, 31);
  
  const ymdMatch = timeStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymdMatch) {
    return new Date(parseInt(ymdMatch[1]), parseInt(ymdMatch[2]) - 1, parseInt(ymdMatch[3]));
  }
  
  const mdMatch = timeStr.match(/^(\d{2})-(\d{2})/);
  if (mdMatch) {
    const now = new Date();
    return new Date(now.getFullYear(), parseInt(mdMatch[1]) - 1, parseInt(mdMatch[2]));
  }
  
  return new Date(9999, 11, 31);
};

export const Home: React.FC = () => {
  const [viewMode, setViewMode] = useState<'table' | 'grid' | 'calendar'>(() => window.innerWidth < 1024 ? 'grid' : 'table');
  const [selectedCity, setSelectedCity] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedDate, setSelectedDate] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => window.innerWidth >= 1024);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 1024);
  
  const { user, login } = useAuth();
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [subscribedCities, setSubscribedCities] = useState<Set<string>>(new Set());
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareConfig, setShareConfig] = useState({ title: '', dateRange: '', events: [] as Event[] });

  // Handle resize for mobile detection
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) {
        setViewMode('grid');
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const cities = ['All', '杭州', '上海', '北京', '深圳', '广州', '线上', '全国', '其它'];
  const types = ['All', '行业分享', '黑客马拉松', '校友聚会', '科技峰会', '社群聚会', '学术酒吧', '实战工作坊', '创意活动', '夏令营&冬令营'];
  const dates = ['All', '本周', '本月', '近期'];
  
  const filteredEvents = events.filter(e => {
    const matchCity = selectedCity === 'All' || e.location.includes(selectedCity);
    const matchType = selectedType === 'All' || e.type.includes(selectedType);
    let matchDate = true;
    if (selectedDate !== 'All') {
      const eventDate = parseEventDate(e.time);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      
      if (selectedDate === '本周') {
        const day = now.getDay() || 7; // 1 (Mon) - 7 (Sun)
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - day + 1);
        const endOfWeek = new Date(now);
        endOfWeek.setDate(now.getDate() + (7 - day));
        matchDate = eventDate >= startOfWeek && eventDate <= endOfWeek;
      } else if (selectedDate === '本月') {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        matchDate = eventDate >= startOfMonth && eventDate <= endOfMonth;
      } else if (selectedDate === '近期') {
        const next30Days = new Date(now);
        next30Days.setDate(now.getDate() + 30);
        matchDate = eventDate >= now && eventDate <= next30Days;
      }
    } 
    
    let matchSearch = true;
    if (searchQuery) {
      const q = searchQuery.toLowerCase().trim();
      const title = e.title.toLowerCase();
      const type = e.type.toLowerCase();
      const location = e.location.toLowerCase();
      const organizer = (e.organizer || '').toLowerCase();
      
      const expandedQueries = [q];
      if (q === 'ws') expandedQueries.push('workshop');
      if (q === 'ai') expandedQueries.push('artificial intelligence', 'gpt', 'llm', 'agent');
      if (q === 'hack') expandedQueries.push('hackathon', '黑客松');
      
      matchSearch = expandedQueries.some(query => 
        title.includes(query) || 
        type.includes(query) || 
        location.includes(query) || 
        organizer.includes(query)
      );
    }
    
    const image = (e.image || '').trim();
    const isDefault = image.includes('default-event') || image.includes('placeholder');
    const hasImage = image.length > 0 && !isDefault;
    
    return matchCity && matchType && matchDate && matchSearch && hasImage;
  }).sort((a, b) => {
    // Pinned events first
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;

    const dateA = parseEventDate(a.time);
    const dateB = parseEventDate(b.time);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    
    const isPastA = dateA < now;
    const isPastB = dateB < now;
    
    // Future/Today events come before Past events
    if (isPastA && !isPastB) return 1;
    if (!isPastA && isPastB) return -1;
    
    if (!isPastA && !isPastB) {
      // Both Future/Today: Ascending (closest to today first)
      return dateA.getTime() - dateB.getTime();
    } else {
      // Both Past: Descending (most recent past first)
      return dateB.getTime() - dateA.getTime();
    }
  });

  const handleShare = (type: 'week' | 'month') => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    let filtered: Event[] = [];
    let title = '';
    let dateRange = '';

    if (type === 'week') {
      const day = now.getDay() || 7;
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - day + 1);
      const endOfWeek = new Date(now);
      endOfWeek.setDate(now.getDate() + (7 - day));
      
      filtered = events.filter(e => {
        const d = parseEventDate(e.time);
        return d >= startOfWeek && d <= endOfWeek;
      });
      title = '本周活动精选';
      dateRange = `${startOfWeek.getMonth() + 1}.${startOfWeek.getDate()} - ${endOfWeek.getMonth() + 1}.${endOfWeek.getDate()}`;
    } else {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      
      filtered = events.filter(e => {
        const d = parseEventDate(e.time);
        return d >= startOfMonth && d <= endOfMonth;
      });
      title = '本月活动精选';
      dateRange = `${now.getFullYear()}.${now.getMonth() + 1}`;
    }
    
    setShareConfig({ title, dateRange, events: filtered });
    setShareModalOpen(true);
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
        setViewMode('grid');
      } else {
        setIsSidebarOpen(true);
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    client.api.fetch('/api/public/events').then(async res => {
      if (res.ok) {
        const { data } = await res.json();
        setEvents(data.map((e: any) => ({
          ...e,
          id: e.id.toString()
        })));
      }
      setLoading(false);
    });

    if (user) {
      client.api.fetch('/api/bookmarks').then(async res => {
        if (res.ok) {
          const { data } = await res.json();
          setBookmarkedIds(new Set(data.map((b: any) => b.eventId)));
        }
      });
      client.api.fetch('/api/subscriptions').then(async res => {
        if (res.ok) {
          const { data } = await res.json();
          setSubscribedCities(new Set(data.map((s: any) => s.city)));
        }
      });
    } else {
      setBookmarkedIds(new Set());
      setSubscribedCities(new Set());
    }
  }, [user]);

  const handleToggleBookmark = async (eventId: string) => {
    if (!user) {
      login();
      return;
    }

    const isBookmarked = bookmarkedIds.has(eventId);
    try {
      if (isBookmarked) {
        await client.api.fetch(`/api/bookmarks/${eventId}`, { method: 'DELETE' });
        setBookmarkedIds(prev => {
          const next = new Set(prev);
          next.delete(eventId);
          return next;
        });
      } else {
        await client.api.fetch('/api/bookmarks', {
          method: 'POST',
          body: JSON.stringify({ eventId })
        });
        setBookmarkedIds(prev => {
          const next = new Set(prev);
          next.add(eventId);
          return next;
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSubscribe = async () => {
    if (!user) {
      login();
      return;
    }
    if (selectedCity === 'All') return;

    const isSubscribed = subscribedCities.has(selectedCity);
    try {
      if (isSubscribed) {
        await client.api.fetch(`/api/subscriptions/${selectedCity}`, { method: 'DELETE' });
        setSubscribedCities(prev => {
          const next = new Set(prev);
          next.delete(selectedCity);
          return next;
        });
      } else {
        await client.api.fetch('/api/subscriptions', {
          method: 'POST',
          body: JSON.stringify({ city: selectedCity })
        });
        setSubscribedCities(prev => {
          const next = new Set(prev);
          next.add(selectedCity);
          return next;
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-[#ffffff] dark:bg-[#0a0a0f] font-sans text-[#09090b] dark:text-white pt-16 transition-colors">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div
          className="mb-0 text-center py-8 border-b border-black/5"
          style={{
            fontSize: "16px",
            fontWeight: "400",
            color: "rgb(9, 9, 11)",
            textAlign: "center",
            backgroundColor: "rgba(0, 0, 0, 0)",
            borderRadius: "0px",
            marginTop: "-10px",
            marginRight: "0px",
            marginBottom: "-10px",
            marginLeft: "0px",
            paddingTop: "40px",
            paddingRight: "0px",
            paddingBottom: "40px",
            paddingLeft: "0px",
            margin: "0px",
            padding: "40px 0px"
          }}>
          <h1 className="text-[clamp(1.5rem,8vw,2.25rem)] sm:text-4xl lg:text-5xl font-semibold text-[#09090b] dark:text-white mb-6">
            👋 Bonjour<span className="text-[#2072F3]">!</span> <br className="md:hidden" />
            <span className="text-[#09090b] dark:text-white">
              登陆未来现场
            </span>
          </h1>
          <p className="text-xl text-[#71717a] dark:text-gray-400 max-w-2xl mx-auto flex flex-col items-center gap-2">
            <span>最酷的科技活动精选｜Find others, build together.</span>
          </p>
        </div>

        <div 
          className="flex flex-col lg:flex-row gap-8 py-12"
        >
          {/* Sidebar Filters */}
          <aside
            className={`flex-shrink-0 transition-all duration-300 ease-in-out overflow-hidden order-last lg:order-first ${
              isSidebarOpen ? 'w-full lg:w-[280px] opacity-100' : 'w-0 opacity-0 lg:w-0'
            }`}
            style={{
              fontSize: "16px",
              fontWeight: "400",
              color: "rgb(9, 9, 11)",
              textAlign: "start",
              backgroundColor: "rgba(0, 0, 0, 0)",
              borderRadius: "0px",
              margin: "-40px 0px",
              padding: "0px",
              marginTop: "-60px",
              marginRight: "0px",
              marginBottom: "-60px",
              marginLeft: "0px",
              paddingTop: "0px",
              paddingRight: "0px",
              paddingBottom: "0px",
              paddingLeft: "0px"
            }}>
            <div
              className="sticky top-24 space-y-8 min-w-[280px] bg-white dark:bg-[#12121a] border border-black/10 dark:border-white/10 rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.3)]"
            >
              <div className="flex items-center gap-2">
                {/* Search */}
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#71717a]" />
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="搜索活动..." 
                    className="w-full pl-10 pr-4 py-2.5 bg-[#fcfcfc] dark:bg-[#1a1a24] border border-black/10 dark:border-white/10 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2072F3]/20 shadow-sm text-[#09090b] dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                  />
                </div>
                <button 
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-2 text-[#71717a] hover:text-[#09090b] hover:bg-[#F7F8FE] rounded-lg transition-colors"
                  title="收起筛选"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              </div>

              {/* City Filter */}
              <div>
                <h3 className="text-xs font-bold text-[#71717a] dark:text-gray-500 uppercase tracking-wider mb-4 px-1 flex items-center gap-2">
                  <MapPin className="w-3 h-3" />
                  城市
                </h3>
                <div className="space-y-1">
                  {cities.map(city => (
                    <button
                      key={city}
                      onClick={() => setSelectedCity(city)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        selectedCity === city 
                          ? 'bg-[#2072F3] text-white shadow-md' 
                          : 'text-[#71717a] dark:text-gray-400 hover:bg-[#F7F8FE] dark:hover:bg-white/5 hover:text-[#2072F3]'
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>
              </div>

              {/* Type Filter */}
              <div>
                <h3 className="text-xs font-bold text-[#71717a] dark:text-gray-500 uppercase tracking-wider mb-4 px-1 flex items-center gap-2">
                  <Tag className="w-3 h-3" />
                  类型
                </h3>
                <div className="space-y-1">
                  {types.map(type => (
                    <button
                      key={type}
                      onClick={() => setSelectedType(type)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        selectedType === type 
                          ? 'bg-[#2072F3] text-white shadow-md' 
                          : 'text-[#71717a] dark:text-gray-400 hover:bg-[#F7F8FE] dark:hover:bg-white/5 hover:text-[#2072F3]'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date Filter */}
              <div>
                <h3 className="text-xs font-bold text-[#71717a] dark:text-gray-500 uppercase tracking-wider mb-4 px-1 flex items-center gap-2">
                  <Clock className="w-3 h-3" />
                  时间
                </h3>
                <div className="space-y-1">
                  {dates.map(date => (
                    <button
                      key={date}
                      onClick={() => setSelectedDate(date)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        selectedDate === date 
                          ? 'bg-[#2072F3] text-white shadow-md' 
                          : 'text-[#71717a] dark:text-gray-400 hover:bg-[#F7F8FE] dark:hover:bg-white/5 hover:text-[#2072F3]'
                      }`}
                    >
                      {date}
                    </button>
                  ))}
                </div>
              </div>

              {/* Subscribe Button */}
              {selectedCity !== 'All' && (
                <div className="pt-4 border-t border-black/10 dark:border-white/10">
                  <button 
                    onClick={handleSubscribe}
                    className={`w-full flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium transition-all shadow-sm ${
                      subscribedCities.has(selectedCity)
                        ? 'bg-green-50 text-green-600 hover:bg-green-100 border border-green-100'
                        : 'bg-[#F7F8FE] text-[#2072F3] hover:scale-95'
                    }`}
                  >
                    {subscribedCities.has(selectedCity) ? (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        已订阅{selectedCity}
                      </>
                    ) : (
                      <>
                        <Bell className="w-4 h-4 mr-2" />
                        订阅{selectedCity}动态
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </aside>

          {/* Main Content */}
          <div
            className="flex-1 min-w-0"
            style={{
              fontSize: "16px",
              fontWeight: "400",
              color: "rgb(9, 9, 11)",
              textAlign: "start",
              backgroundColor: "rgba(0, 0, 0, 0)",
              borderRadius: "0px",
              margin: "40px 0px",
              padding: "0px",
              marginTop: "35px",
              marginRight: "0px",
              marginBottom: "35px",
              marginLeft: "0px",
              paddingTop: "0px",
              paddingRight: "0px",
              paddingBottom: "0px",
              paddingLeft: "0px"
            }}>
            {/* Toolbar */}
            <div
              className="flex justify-between items-center mb-8 bg-white dark:bg-[#12121a] p-4 rounded-3xl border border-black/10 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.3)]"
            >
              <div className="flex items-center gap-3">
                {!isSidebarOpen && (
                  <button 
                    onClick={() => setIsSidebarOpen(true)}
                    className="p-2 text-[#71717a] hover:text-[#09090b] bg-[#F7F8FE] rounded-lg transition-colors"
                    title="展开筛选"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
                <h2 className="text-lg font-bold text-[#09090b] dark:text-white px-2">
                  {selectedCity === 'All' ? '全部活动' : `${selectedCity}活动`}
                  <span className="ml-2 text-sm font-normal text-[#71717a] dark:text-gray-500">({filteredEvents.length})</span>
                </h2>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleShare('week')}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-[#1a1a24] text-[#2072F3] border border-[#2072F3]/20 hover:bg-[#F7F8FE] dark:hover:bg-white/5 rounded-lg text-sm font-medium transition-colors"
                    title="分享本周"
                  >
                    <CalendarRange className="w-4 h-4" />
                    <span className="hidden lg:inline">分享本周</span>
                  </button>
                  <button
                    onClick={() => handleShare('month')}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-[#1a1a24] text-[#2072F3] border border-[#2072F3]/20 hover:bg-[#F7F8FE] dark:hover:bg-white/5 rounded-lg text-sm font-medium transition-colors"
                    title="分享本月"
                  >
                    <CalendarDays className="w-4 h-4" />
                    <span className="hidden lg:inline">分享本月</span>
                  </button>
                </div>
              
                <div className="flex bg-[#F7F8FE] dark:bg-white/5 p-1 rounded-lg">
                  <button 
                    onClick={() => setViewMode('table')}
                    className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all text-sm font-medium ${viewMode === 'table' ? 'bg-white text-[#2072F3] shadow-sm' : 'text-[#71717a] hover:text-[#09090b]'}`}
                    title="表格视图"
                  >
                    <List className="w-4 h-4" />
                    <span>表格</span>
                  </button>
                  <button 
                    onClick={() => setViewMode('calendar')}
                    className={`hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all text-sm font-medium ${viewMode === 'calendar' ? 'bg-white text-[#2072F3] shadow-sm' : 'text-[#71717a] hover:text-[#09090b]'}`}
                    title="日历视图"
                  >
                    <CalendarIcon className="w-4 h-4" />
                    <span>日历</span>
                  </button>
                  <button 
                    onClick={() => setViewMode('grid')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all text-sm font-medium ${viewMode === 'grid' ? 'bg-white text-[#2072F3] shadow-sm' : 'text-[#71717a] hover:text-[#09090b]'}`}
                    title="画廊视图"
                  >
                    <Grid className="w-4 h-4" />
                    <span className="hidden lg:inline">画廊</span>
                  </button>
              </div>
            </div>
          </div>

            {/* Content */}
            {loading ? (
              <div className="text-center py-20">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2072F3] mx-auto"></div>
                <p className="mt-4 text-[#71717a] dark:text-gray-400">加载活动中...</p>
              </div>
            ) : filteredEvents.length > 0 ? (
              viewMode === 'table' ? (
                <EventTable 
                  events={filteredEvents} 
                  bookmarkedIds={bookmarkedIds}
                  onToggleBookmark={handleToggleBookmark}
                />
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredEvents.map(event => (
                    <EventCard 
                      key={event.id} 
                      event={event} 
                      isBookmarked={bookmarkedIds.has(event.id)}
                      onToggleBookmark={() => handleToggleBookmark(event.id)}
                    />
                  ))}
                </div>
              ) : (
                <CalendarView events={filteredEvents} />
              )
            ) : (
              <div className="text-center py-20 bg-white dark:bg-[#12121a] rounded-xl border border-black/10 dark:border-white/10">
                <p className="text-[#71717a] dark:text-gray-400">暂无活动</p>
              </div>
            )}
          </div>
        </div>
      </main>
      <ShareModal 
        isOpen={shareModalOpen} 
        onClose={() => setShareModalOpen(false)} 
        events={shareConfig.events}
        title={shareConfig.title}
        dateRange={shareConfig.dateRange}
      />
    </div>
  );
};
