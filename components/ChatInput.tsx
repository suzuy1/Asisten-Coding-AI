// Implements the chat input area with a textarea and send button.
import React, { useState, useRef, useEffect, KeyboardEvent } from 'react';
import LoadingSpinner from './LoadingSpinner';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea height based on content
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'; // Reset height
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${scrollHeight}px`;
    }
  }, [input]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedInput = input.trim();
    if (trimmedInput && !isLoading) {
      onSendMessage(trimmedInput);
      setInput('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any); // Re-use handleSubmit logic
    }
  };

  return (
    <footer className="bg-gray-800/80 backdrop-blur-sm border-t border-gray-700 p-2 md:p-4">
      <div className="max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="relative flex items-end">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={isLoading}
            placeholder="Ketik pesan Anda di sini... (Shift+Enter untuk baris baru)"
            className="w-full bg-gray-700 text-gray-200 rounded-lg p-3 pr-12 resize-none focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all duration-200"
            style={{ maxHeight: '200px', overflowY: 'auto' }}
            aria-label="Input pesan"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-2 bottom-2 p-2 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-white bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-600"
            aria-label="Kirim pesan"
          >
            {isLoading ? <LoadingSpinner /> : (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            )}
          </button>
        </form>
      </div>
    </footer>
  );
};

export default ChatInput;
