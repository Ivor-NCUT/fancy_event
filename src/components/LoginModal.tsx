import React, { useEffect, useRef } from 'react';
import { client } from '../lib/client';
import { X } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const renderedRef = useRef(false);

  useEffect(() => {
    if (isOpen && containerRef.current && !renderedRef.current) {
      renderedRef.current = true;
      client.auth.renderAuthUI(containerRef.current, {
        redirectTo: window.location.href,
      });
    }
    
    if (!isOpen) {
      renderedRef.current = false;
      if (containerRef.current) containerRef.current.innerHTML = '';
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-[#12121a] rounded-2xl shadow-xl w-full max-w-md relative overflow-hidden transition-colors">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 z-10"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="p-6">
          <h2 className="text-2xl font-bold text-center mb-2 dark:text-white">Welcome to FancyEvents</h2>
          <p className="text-center text-gray-500 dark:text-gray-400 mb-6">Sign in to manage events and subscriptions</p>
          <div ref={containerRef} className="min-h-[300px]"></div>
        </div>
      </div>
    </div>
  );
};
