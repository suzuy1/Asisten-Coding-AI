// Implements the component for displaying a single chat message, handling different roles and markdown rendering.
import React from 'react';
import { Message, MessageRole } from '../types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeBlock from './CodeBlock';
import TypingIndicator from './TypingIndicator';

interface ChatMessageProps {
  message: Message;
  isLoading?: boolean;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, isLoading }) => {
  const { role, content } = message;

  const roleStyles = {
    [MessageRole.USER]: {
      container: 'bg-gray-800',
      icon: '👤',
      iconBg: 'bg-indigo-500',
    },
    [MessageRole.MODEL]: {
      container: 'bg-gray-900',
      icon: '🤖',
      iconBg: 'bg-purple-500',
    },
    [MessageRole.ERROR]: {
      container: 'bg-red-900/20',
      icon: '⚠️',
      iconBg: 'bg-red-500',
    },
  };

  const styles = roleStyles[role];

  // Special case: Render typing indicator for the model's placeholder message
  if (role === MessageRole.MODEL && isLoading && !content.trim()) {
    return (
      <div className={`p-4 md:p-6 ${styles.container}`}>
        <div className="max-w-4xl mx-auto flex items-start space-x-4">
          <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${styles.iconBg}`}>
            {styles.icon}
          </div>
          <TypingIndicator />
        </div>
      </div>
    );
  }

  // Do not render empty model messages if not loading
  if (role === MessageRole.MODEL && !content.trim()) {
    return null;
  }

  return (
    <div className={`p-4 md:p-6 ${styles.container}`}>
      <div className="max-w-4xl mx-auto flex items-start space-x-4">
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${styles.iconBg}`}>
          {styles.icon}
        </div>
        <div className="prose prose-invert prose-sm md:prose-base max-w-none w-full">
            <ReactMarkdown
                children={content}
                remarkPlugins={[remarkGfm]}
                components={{
                code({ node, inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline && match ? (
                    <CodeBlock
                        language={match[1]}
                        code={String(children).replace(/\n$/, '')}
                    />
                    ) : (
                    <code className="text-amber-300 bg-gray-700/50 px-1 py-0.5 rounded-sm" {...props}>
                        {children}
                    </code>
                    );
                },
                }}
            />
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
