

import React from 'react';
// Fix: Added .tsx extension to the import path.
import { Icon } from './Icon.tsx';
// Fix: Added .ts extension to the import path.
import { User } from '../types.ts';

interface HeaderProps {
    onNewDocument: () => void;
    user: User;
    onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onNewDocument, user, onLogout }) => {
    return (
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-10 border-b border-gray-200 flex-shrink-0">
            <div className="max-w-screen-2xl mx-auto px-4 lg:px-6 py-3 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-lg">
                       <Icon name="logo" className="w-6 h-6 text-white" />
                    </div>
                    <h1 className="text-xl font-bold text-gray-800">Gemini Docs</h1>
                </div>
                <div className="flex items-center space-x-4">
                    <button
                        onClick={onNewDocument}
                        className="inline-flex items-center justify-center h-9 px-4 rounded-md text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                    >
                        <Icon name="plus" className="w-4 h-4 mr-2"/>
                        New Document
                    </button>
                    <div className="flex items-center space-x-2">
                         <img src={user.avatar} alt="User Avatar" className="w-9 h-9 rounded-full border-2 border-white shadow-sm" />
                         <button 
                            onClick={onLogout}
                            className="p-2 rounded-md text-gray-500 hover:bg-gray-200 hover:text-gray-800"
                            title="Sign Out"
                         >
                            <Icon name="logout" className="w-5 h-5" />
                         </button>
                    </div>
                </div>
            </div>
        </header>
    );
};
