import React from 'react';

interface ChatHeaderProps {
  title: string;
  onToggleSidebar: () => void;
  onClearChat: () => void;
  canClear: boolean;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ title, onToggleSidebar, onClearChat, canClear }) => {
  return (
    <header className="relative p-4 bg-gray-800/80 backdrop-blur-sm border-b border-gray-700 flex justify-center items-center">
        <button
            onClick={onToggleSidebar}
            className="absolute left-4 p-2 rounded-full hover:bg-gray-700 transition-colors md:hidden"
            title="Toggle sidebar"
            aria-label="Toggle sidebar"
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
        </button>
      <h1 className="text-xl font-bold text-white truncate px-12 md:px-24">{title}</h1>
      {canClear && (
        <button
            onClick={onClearChat}
            className="absolute right-4 p-2 rounded-full hover:bg-gray-700 transition-colors"
            title="Hapus percakapan"
            aria-label="Hapus percakapan"
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                <line x1="10" y1="11" x2="10" y2="17"></line>
                <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
        </button>
      )}
    </header>
  );
};

export default ChatHeader;