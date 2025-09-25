// Implements a syntax-highlighted code block with a copy button.
import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface CodeBlockProps {
  language: string;
  code: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ language, code }) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="bg-gray-900 rounded-md my-4">
      <div className="flex justify-between items-center px-4 py-2 bg-gray-700 rounded-t-md">
        <span className="text-gray-400 text-sm">{language}</span>
        <button
          onClick={handleCopy}
          className="text-gray-400 hover:text-white text-sm"
        >
          {isCopied ? 'Copied!' : 'Copy code'}
        </button>
      </div>
      <SyntaxHighlighter 
        language={language} 
        style={vscDarkPlus} 
        customStyle={{ margin: 0, borderRadius: '0 0 0.375rem 0.375rem', background: '#1E1E1E' }}
        codeTagProps={{ style: { fontFamily: 'inherit' } }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
};

export default CodeBlock;
