'use client';

import { useLanguage } from '../hooks/useLanguage';
import { useState } from 'react';

interface UrlPreviewProps {
  url: string;
}

export default function UrlPreview({ url }: UrlPreviewProps) {
  const { texts } = useLanguage();
  const [isLoading, setIsLoading] = useState(true);
  
  const handleOpenLink = () => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="backdrop-blur-xl bg-white/5 rounded-3xl border border-white/10 shadow-2xl p-6 hover:shadow-3xl transition-all duration-300 relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
            JM
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Jitsi Meet</h3>
            <p className="text-sm text-gray-400">meet.jit.si</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 bg-gray-800/50 px-2 py-1 rounded-full border border-gray-700/50">
            🔗 {texts.externalLink || 'External'}
          </span>
          <button 
            onClick={handleOpenLink}
            className="px-4 py-2 btn-gradient rounded-lg border border-white/10 text-white text-sm font-medium transition-all duration-300 hover:shadow-lg"
          >
            {texts.openLink || 'Open Link'}
          </button>
        </div>
      </div>

      {/* Website Preview */}
      <div className="relative bg-white rounded-2xl overflow-hidden shadow-lg">
        {/* Browser Bar */}
        <div className="bg-gray-100 px-4 py-2 flex items-center gap-2 border-b">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-red-400"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
            <div className="w-3 h-3 rounded-full bg-green-400"></div>
          </div>
          <div className="flex-1 mx-4">
            <div className="bg-white rounded px-3 py-1 text-xs text-gray-600 text-center">
              {url}
            </div>
          </div>
        </div>
        
        {/* Website Content */}
        <div className="relative h-96 bg-white">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                <p className="text-sm text-gray-500">Loading website preview...</p>
              </div>
            </div>
          )}
          
          <iframe
            src={url}
            className="w-full h-full border-0"
            onLoad={() => setIsLoading(false)}
            title="Jitsi Meet Website Preview"
            sandbox="allow-scripts allow-same-origin allow-forms"
          />
        </div>
      </div>

      {/* Hover Effect Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-blue-500/5 rounded-3xl opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
    </div>
  );
} 
