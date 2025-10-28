
import React, { useState, useEffect, useRef } from 'react';
// Fix: Added .tsx extension to the import path.
import { Icon } from './Icon.tsx';
// Fix: Added .ts extension to the import path.
import { ChatMessage } from '../types.ts';

declare var marked: any; // Using 'marked' from a CDN script in index.html

interface AIAssistantProps {
    chatHistory: ChatMessage[];
    onSendMessage: (message: string) => void;
    isLoading: boolean;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ chatHistory, onSendMessage, isLoading }) => {
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [chatHistory, isLoading]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newMessage.trim() && !isLoading) {
            onSendMessage(newMessage.trim());
            setNewMessage('');
        }
    };

    return (
        <div className="flex flex-col h-full bg-white rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 p-4 border-b border-gray-200 flex items-center flex-shrink-0">
                <Icon name="logo" className="w-5 h-5 mr-2 text-blue-500" />
                AI Assistant
            </h3>

            <div className="flex-grow p-4 space-y-4 overflow-y-auto">
                {chatHistory.length === 0 && !isLoading && (
                    <div className="text-center text-sm text-gray-500 h-full flex flex-col justify-center">
                        <p>Ask a question about the document to get started.</p>
                    </div>
                )}
                {chatHistory.map((message, index) => (
                    <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                         {message.role === 'model' && (
                             <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                                <Icon name="logo" className="w-5 h-5 text-blue-600" />
                             </div>
                         )}
                         <div
                            className={`prose max-w-xs md:max-w-md p-3 rounded-lg text-sm ${
                                message.role === 'user'
                                    ? 'bg-blue-600 text-white rounded-br-none'
                                    : 'bg-gray-100 text-gray-800 rounded-bl-none'
                            }`}
                            dangerouslySetInnerHTML={{ __html: marked.parse(message.content) }}
                        />
                         {message.role === 'user' && (
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                                <Icon name="user" className="w-5 h-5 text-blue-700" />
                            </div>
                         )}
                    </div>
                ))}
                {isLoading && (
                     <div className="flex items-start gap-3">
                         <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                            <Icon name="logo" className="w-5 h-5 text-blue-600" />
                         </div>
                         <div className="p-3 rounded-lg bg-gray-100 text-gray-800 rounded-bl-none">
                            <div className="flex items-center space-x-1.5">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:0.2s]"></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:0.4s]"></div>
                            </div>
                        </div>
                    </div>
                )}
                 <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-gray-200 flex-shrink-0">
                <form onSubmit={handleSubmit}>
                    <div className="flex items-center gap-2">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Ask a follow-up question..."
                            className="flex-grow px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
                            disabled={isLoading}
                        />
                        <button
                            type="submit"
                            disabled={isLoading || !newMessage.trim()}
                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center w-[70px]"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : 'Send'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
