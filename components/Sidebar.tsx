import React, { useState, KeyboardEvent, useRef, useEffect } from 'react';
import { ChatSession } from '../types';

interface SidebarProps {
  sessions: ChatSession[];
  activeId: string | null;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
  onRenameChat: (id: string, newTitle: string) => void;
  isOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ sessions, activeId, onNewChat, onSelectChat, onDeleteChat, onRenameChat, isOpen }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingId]);

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Mencegah onSelectChat agar tidak terpicu
    if (window.confirm('Apakah Anda yakin ingin menghapus percakapan ini?')) {
      onDeleteChat(id);
    }
  };

  const handleStartEditing = (id: string, currentTitle: string) => {
    setEditingId(id);
    setEditingTitle(currentTitle);
  };

  const handleRename = () => {
    if (editingId && editingTitle.trim()) {
      onRenameChat(editingId, editingTitle.trim());
    }
    setEditingId(null);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleRename();
    } else if (e.key === 'Escape') {
      setEditingId(null);
    }
  };

  return (
    <aside className={`absolute md:relative z-20 flex flex-col bg-gray-800 text-white w-64 md:w-72 flex-shrink-0 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
      <div className="p-4 border-b border-gray-700">
        <button
          onClick={onNewChat}
          className="w-full bg-accent-blue hover:bg-accent-blue-hover text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          <span>Obrolan Baru</span>
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto p-2 space-y-1">
        <ul>
          {sessions.map((session) => (
            <li key={session.id}>
              <button
                onClick={() => onSelectChat(session.id)}
                className={`w-full text-left p-3 rounded-md group flex justify-between items-center transition-colors duration-200 border-l-4 ${
                    activeId === session.id 
                    ? 'bg-gray-700/80 border-accent-blue' 
                    : 'border-transparent hover:bg-gray-700/50'
                }`}
              >
                <div className="flex-grow truncate pr-2">
                  {editingId === session.id ? (
                    <input
                      ref={inputRef}
                      type="text"
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onBlur={handleRename}
                      onKeyDown={handleKeyDown}
                      className="w-full bg-gray-600 text-white outline-none ring-1 ring-accent-blue rounded-sm px-1 -ml-1"
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <span
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        handleStartEditing(session.id, session.title);
                      }}
                      title={session.title + "\n(Klik dua kali untuk mengganti nama)"}
                    >
                      {session.title}
                    </span>
                  )}
                </div>
                 <span
                  onClick={(e) => handleDelete(e, session.id)}
                  className="transition-opacity duration-200 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-white flex-shrink-0"
                  title="Hapus obrolan"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
