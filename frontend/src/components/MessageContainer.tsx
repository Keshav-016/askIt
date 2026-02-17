import type { MessageContainerProps } from '../types/ChatPageInterface';

const MessageContainer = ({ message }: MessageContainerProps) => {
  return (
    <div className={`flex items-start gap-3  ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
      {message.role === 'assistant' && (
        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shrink-0">
          <span className="text-white font-bold text-xs">AI</span>
        </div>
      )}

      <div className={`max-w-[70%] p-3 rounded-2xl ${message.role === 'user' ? 'bg-blue-500 text-white ml-12' : 'bg-gray-100 text-gray-900 mr-12'}`}>
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
        <div className={`text-xs mt-1 opacity-70 ${message.role === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
          {message.timestamp.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      </div>

      {message.role === 'user' && (
        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center shrink-0">
          <span className="text-white font-bold text-xs">U</span>
        </div>
      )}
    </div>
  );
};

export default MessageContainer;
