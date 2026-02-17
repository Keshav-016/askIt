import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import type { Message } from '../types/ChatPageInterface';
import MessageContainer from '../components/MessageContainer';
import ChatLoader from '../components/ChatLoader';
import ChatInput from '../components/ChatInput';
import apiClient from '../utils/apiClient';

const ChatPage = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: "Hello! I'm AskIt, your AI assistant. How can I help you today?",
      role: 'assistant',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isDropdownOpen && !(event.target as Element).closest('.relative')) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      role: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // API call to backend using axios
    try {
      const response = await apiClient.post(
        '/getResponse',
        {
          question: userMessage.content,
        },
        {
          timeout: 0, // Wait indefinitely for long-running AI responses
        },
      );

      const data = response.data;

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: data.success ? data.response : 'Sorry, I encountered an error processing your request.',
        role: 'assistant',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiResponse]);
    } catch (error) {
      console.error('Error sending message:', error);

      const isTimeout = axios.isAxiosError(error) && error.code === 'ECONNABORTED';

      // Add user-friendly error message
      const errorResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: isTimeout
          ? 'AI response timed out. Please try again.'
          : "Sorry, I'm having trouble connecting to the server. Please try again later.",
        role: 'assistant',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, errorResponse]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleDocumentUpload = async () => {
    // Create file input element
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.pdf';
    fileInput.multiple = true;

    fileInput.onchange = async (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (files && files.length > 0) {
        try {
          const formData = new FormData();
          Array.from(files).forEach((file) => {
            formData.append('documents', file);
          });

          console.log(
            'Uploading files:',
            Array.from(files).map((f) => f.name),
          );

          const response = await apiClient.post('/upload', formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          });

          if (response.data.success) {
            alert(`Successfully uploaded ${response.data.files.length} file(s): ${response.data.files.map((f: any) => f.originalName).join(', ')}`);
          } else {
            alert('Upload failed: ' + response.data.error);
          }
        } catch (error) {
          console.error('Upload error:', error);
          alert('Failed to upload files. Please try again.');
        }
      }
    };

    fileInput.click();
    setIsDropdownOpen(false);
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-sm">AI</span>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">AskIt</h1>
            <p className="text-sm text-gray-500">AI Assistant</p>
          </div>
        </div>
        <div className="relative">
          <button onClick={toggleDropdown} className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"
              />
            </svg>
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10">
              <div className="py-1">
                <button onClick={handleDocumentUpload} className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors">
                  <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  Upload Documents
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <MessageContainer key={message.id} message={message} />
        ))}

        {isLoading && <ChatLoader />}

        <div ref={messagesEndRef} />
      </div>

      <ChatInput inputValue={inputValue} setInputValue={setInputValue} handleSendMessage={handleSendMessage} handleKeyPress={handleKeyPress} isLoading={isLoading} />
    </div>
  );
};

export default ChatPage;
