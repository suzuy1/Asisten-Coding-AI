import React from 'react';

interface EmptyChatPlaceholderProps {
  onPromptClick: (prompt: string) => void;
}

const examplePrompts = [
  {
    title: "Buat fungsi",
    prompt: "Buatkan saya fungsi JavaScript untuk memvalidasi email menggunakan regex."
  },
  {
    title: "Jelaskan konsep",
    prompt: "Jelaskan perbedaan antara `let`, `const`, dan `var` dalam JavaScript."
  },
  {
    title: "Beri saya kode",
    prompt: "Bagaimana cara melakukan centering div dengan CSS Flexbox?"
  },
];


const EmptyChatPlaceholder: React.FC<EmptyChatPlaceholderProps> = ({ onPromptClick }) => {
  return (
    <div className="text-center p-4 md:p-10 text-gray-400 flex flex-col items-center justify-center flex-grow">
      <h2 className="text-2xl font-semibold mb-2">Asisten Coding AI Anda</h2>
      <p className="mb-8">Mulai percakapan dengan menanyakan sesuatu di bawah ini.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-4xl">
        {examplePrompts.map((item, index) => (
          <button
            key={index}
            onClick={() => onPromptClick(item.prompt)}
            className="bg-gray-800 p-4 rounded-lg border border-gray-700 hover:bg-gray-700/50 transition-colors text-left"
          >
            <h3 className="font-semibold text-gray-200 mb-1">{item.title}</h3>
            <p className="text-sm text-gray-400">{item.prompt}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default EmptyChatPlaceholder;
