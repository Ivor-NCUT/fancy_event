import React, { useState, useRef } from 'react';
import { X, Download, Share2, QrCode, Clock, MapPin, Calendar } from 'lucide-react';
import { Event } from '../types/event';
import html2canvas from 'html2canvas';
import { QRCodeSVG } from 'qrcode.react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  events: Event[];
  title: string;
  dateRange: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, events, title, dateRange }) => {
  const [showQRCode, setShowQRCode] = useState(true);
  const [generating, setGenerating] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setGenerating(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        useCORS: true,
        scale: 2, // Higher resolution
        backgroundColor: '#ffffff',
        logging: false,
      });
      
      const link = document.createElement('a');
      link.download = `fancy-events-${title}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Failed to generate image', err);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-6xl max-h-[90vh] flex flex-col md:flex-row overflow-hidden shadow-2xl">
        
        {/* Preview Area */}
        <div className="flex-1 bg-gray-100 p-8 overflow-y-auto">
          <div className="flex justify-center">
          <div 
            ref={cardRef}
            className="w-[375px] bg-white shadow-2xl overflow-hidden flex flex-col relative flex-shrink-0"
            style={{ minHeight: '667px' }}
          >
            {/* Header with Fluid Gradient — Linear-inspired spacious design */}
            <div className="relative overflow-hidden bg-[#000] text-white py-14 px-10">
              {/* Gradient Background */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] opacity-100"></div>
              
              {/* Subtle Mesh Gradients */}
              <div className="absolute top-[-40%] left-[-30%] w-[160%] h-[160%] opacity-30 mix-blend-screen filter blur-[100px] bg-gradient-to-r from-[#667eea] via-[#764ba2] to-[#6B73FF]"></div>
              <div className="absolute top-[-10%] right-[-25%] w-[70%] h-[70%] bg-[#5B86E5] rounded-full mix-blend-screen filter blur-[80px] opacity-25"></div>
              <div className="absolute bottom-[-30%] left-[-15%] w-[60%] h-[60%] bg-[#36D1DC] rounded-full mix-blend-screen filter blur-[80px] opacity-20"></div>

              {/* Content */}
              <div className="relative z-10">
                <div className="flex items-center gap-2.5 mb-10 opacity-80">
                  <div className="text-xl">🦄</div>
                  <span className="font-semibold tracking-[0.15em] text-xs uppercase text-white/80">FancyEvents</span>
                </div>
                
                <h2 className="text-[28px] font-bold mb-4 leading-[1.2] tracking-tight">{title}</h2>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-[13px] font-medium text-white/90">
                  <Calendar className="w-3.5 h-3.5 opacity-70" />
                  {dateRange}
                </div>
              </div>
            </div>

            {/* Event List */}
            <div className="p-5 flex-1 bg-[#F5F7FA]">
              <div className="space-y-4">
                {events.map((event, index) => (
                  <div key={event.id} className="group bg-white rounded-2xl p-3 shadow-sm border border-white/50 flex gap-3 items-start">
                    {/* Image */}
                    <div className="w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100 relative">
                      {event.image ? (
                        <img 
                          src={event.image} 
                          alt={event.title} 
                          className="w-full h-full object-cover"
                          crossOrigin="anonymous" // Important for html2canvas
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-300">
                          <span className="text-xs">No Image</span>
                        </div>
                      )}
                      <div className="absolute top-1 left-1 w-5 h-5 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-[10px] font-bold text-white">
                        {index + 1}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 py-0.5">
                      <h3 className="font-bold text-gray-900 text-[13px] leading-snug line-clamp-2 mb-2">
                        {event.title}
                      </h3>
                      
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                          <Clock className="w-3 h-3 text-[#2072F3]" />
                          <span className="truncate">{event.time}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                          <MapPin className="w-3 h-3 text-[#2072F3]" />
                          <span className="truncate">{event.location.split('·')[0]}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-8 text-center">
                <p className="text-xs text-gray-400">—— 更多精彩活动，尽在 FancyEvents ——</p>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 pt-5 pb-7 bg-white relative overflow-hidden">
              <div className="flex items-center justify-between relative z-10">
                <div>
                  <p className="text-[15px] font-bold text-gray-900 mb-1">长按识别二维码</p>
                  <p className="text-xs text-gray-400">查看活动详情 & 报名参与</p>
                </div>
                {showQRCode && (
                  <div className="bg-white p-1.5 rounded-xl border border-gray-100 shadow-sm">
                    <QRCodeSVG value={window.location.href} size={72} />
                  </div>
                )}
              </div>
              
              {/* Decorative footer bg */}
              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#667eea] via-[#764ba2] to-[#6B73FF]"></div>
            </div>
          </div>
          </div>
        </div>

        {/* Controls */}
        <div className="w-full md:w-80 bg-white p-6 border-l border-gray-100 flex flex-col z-20 shadow-xl">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-bold text-gray-900">导出选项</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <div className="space-y-6 flex-1">
            <div>
              <label className="flex items-center justify-between p-4 bg-gray-50 rounded-xl cursor-pointer hover:bg-gray-100 transition-colors border border-transparent hover:border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 text-[#2072F3] rounded-lg">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-gray-900 block text-sm">显示二维码</span>
                    <span className="text-xs text-gray-500">方便好友扫码访问</span>
                  </div>
                </div>
                <div className={`w-11 h-6 rounded-full p-1 transition-colors ${showQRCode ? 'bg-[#2072F3]' : 'bg-gray-300'}`}>
                  <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${showQRCode ? 'translate-x-5' : 'translate-x-0'}`} />
                </div>
                <input 
                  type="checkbox" 
                  className="hidden" 
                  checked={showQRCode} 
                  onChange={e => setShowQRCode(e.target.checked)} 
                />
              </label>
            </div>
            
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
              <h4 className="text-sm font-bold text-blue-900 mb-2">💡 提示</h4>
              <p className="text-xs text-blue-700 leading-relaxed">
                生成的长图包含所有精选活动，适合分享到微信朋友圈、微博或小红书。
              </p>
            </div>
          </div>

          <div className="space-y-3 mt-6">
            <button
              onClick={handleDownload}
              disabled={generating}
              className="w-full py-3.5 bg-[#2072F3] hover:bg-[#1a65d8] text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20 disabled:opacity-70 disabled:cursor-not-allowed active:scale-[0.98]"
            >
              {generating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  正在生成长图...
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  保存为长图
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
