import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Message, MessageRole, ChatSession } from './types';
import ChatInput from './components/ChatInput';
import ChatMessage from './components/ChatMessage';
import Sidebar from './components/Sidebar';
import ChatHeader from './components/ChatHeader';
import { createChatSession } from './services/geminiService';
import { Chat, Content } from '@google/genai';
import EmptyChatPlaceholder from './components/EmptyChatPlaceholder';

function App() {
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [chat, setChat] = useState<Chat | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeChat = useMemo(() => {
    return chatSessions.find(s => s.id === activeChatId) || null;
  }, [chatSessions, activeChatId]);

  // Load chat history and initialize session on mount
  useEffect(() => {
    let sessions: ChatSession[] = [];
    try {
      const savedSessions = localStorage.getItem('chatSessions');
      if (savedSessions) {
        sessions = JSON.parse(savedSessions);
      }
    } catch (error) {
      console.error("Gagal memuat sesi obrolan:", error);
    }

    if (sessions.length === 0) {
      const newSession = { id: `chat-${Date.now()}`, title: 'Percakapan Baru', messages: [] };
      sessions.push(newSession);
    }
    setChatSessions(sessions);

    const savedActiveId = localStorage.getItem('activeChatId');
    if (savedActiveId && sessions.some(s => s.id === savedActiveId)) {
        setActiveChatId(savedActiveId);
    } else {
        setActiveChatId(sessions[0].id);
    }
  }, []);

  // Initialize or re-initialize the Gemini chat object when the active chat changes
  useEffect(() => {
    if (!activeChat) return;

    const genAiHistory: Content[] = activeChat.messages
      .filter(msg => msg.role === MessageRole.USER || msg.role === MessageRole.MODEL)
      .map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }],
      }));
    
    setChat(createChatSession(genAiHistory));
  }, [activeChat]);

  // Save sessions and active chat ID to localStorage
  useEffect(() => {
    if (chatSessions.length > 0) {
        localStorage.setItem('chatSessions', JSON.stringify(chatSessions));
    }
    if (activeChatId) {
        localStorage.setItem('activeChatId', activeChatId);
    }
  }, [chatSessions, activeChatId]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages]);

  const handleNewChat = () => {
    const newSession = { id: `chat-${Date.now()}`, title: 'Percakapan Baru', messages: [] };
    setChatSessions(prev => [newSession, ...prev]);
    setActiveChatId(newSession.id);
    setIsSidebarOpen(false);
  };
  
  const handleSelectChat = (id: string) => {
    setActiveChatId(id);
    setIsSidebarOpen(false);
  };

  const handleDeleteChat = (idToDelete: string) => {
    const remainingSessions = chatSessions.filter(s => s.id !== idToDelete);

    if (remainingSessions.length === 0) {
        handleNewChat();
    } else {
        if(activeChatId === idToDelete) {
            setActiveChatId(remainingSessions[0].id);
        }
        setChatSessions(remainingSessions);
    }
  };

  const handleRenameChat = (id: string, newTitle: string) => {
    if (!newTitle.trim()) return; // Mencegah judul kosong
    setChatSessions(prevSessions =>
      prevSessions.map(session =>
        session.id === id ? { ...session, title: newTitle.trim() } : session
      )
    );
  };

  const handleClearChat = () => {
    if (!activeChatId) return;

    // Clear messages for the active chat
    setChatSessions(prevSessions =>
        prevSessions.map(session =>
            session.id === activeChatId
                ? { ...session, messages: [] }
                : session
        )
    );
    // The useEffect hook that depends on `activeChat` will automatically
    // re-initialize the Gemini chat instance with an empty history.
  };

  const handleSendMessage = async (userMessage: string) => {
    if (!chat || isLoading || !activeChat) return;

    const userMsg: Message = { id: `user-${Date.now()}`, role: MessageRole.USER, content: userMessage };
    const modelMsgId = `model-${Date.now()}`;
    const modelMsg: Message = { id: modelMsgId, role: MessageRole.MODEL, content: '' };
    
    const isFirstMessage = activeChat.messages.length === 0;
    const updatedMessages = [...activeChat.messages, userMsg, modelMsg];
    
    // Create a concise title from the first message
    const newTitle = isFirstMessage 
        ? userMessage.substring(0, 40) + (userMessage.length > 40 ? '...' : '') 
        : activeChat.title;

    setChatSessions(prev => prev.map(s => 
      s.id === activeChatId ? { ...s, messages: updatedMessages, title: newTitle } : s
    ));
    
    setIsLoading(true);

    try {
      const stream = await chat.sendMessageStream({ message: userMessage });

      for await (const chunk of stream) {
        const chunkText = chunk.text;
        setChatSessions(prev => prev.map(session => {
          if (session.id === activeChatId) {
            const updatedMsgs = session.messages.map(msg => 
              msg.id === modelMsgId ? { ...msg, content: msg.content + chunkText } : msg
            );
            return { ...session, messages: updatedMsgs };
          }
          return session;
        }));
      }
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: modelMsgId,
        role: MessageRole.ERROR,
        content: 'Maaf, terjadi kesalahan saat berkomunikasi dengan AI. Silakan coba lagi.',
      };
      setChatSessions(prev => prev.map(session => {
        if (session.id === activeChatId) {
          const updatedMsgs = session.messages.map(msg => msg.id === modelMsgId ? errorMsg : msg);
          return { ...session, messages: updatedMsgs };
        }
        return session;
      }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 text-gray-200 font-sans">
      <Sidebar 
        sessions={chatSessions}
        activeId={activeChatId}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        onRenameChat={handleRenameChat}
        isOpen={isSidebarOpen}
      />
      <div className="flex flex-col flex-1 h-screen">
        <ChatHeader 
            title={activeChat?.title || 'Asisten AI'}
            onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            onClearChat={handleClearChat}
            canClear={activeChat ? activeChat.messages.length > 0 : false}
        />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto h-full flex flex-col">
              {(!activeChat || activeChat.messages.length === 0) ? (
                  <EmptyChatPlaceholder onPromptClick={handleSendMessage} />
              ) : (
                  <div>
                    {activeChat.messages.map((msg, index) => (
                        <ChatMessage 
                          key={msg.id} 
                          message={msg}
                          isLoading={isLoading && index === activeChat.messages.length - 1 && msg.role === MessageRole.MODEL}
                        />
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
              )}
          </div>
        </main>
        <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </div>
    </div>
  );
}

export default App;
