const ChatLoader = () => {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shrink-0">
        <span className="text-white font-bold text-xs">AI</span>
      </div>
      <div className="bg-gray-100 p-3 rounded-2xl mr-12">
        <div className="flex space-x-1">
          <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        </div>
      </div>
    </div>
  );
};

export default ChatLoader;
