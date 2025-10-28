
import React from 'react';
// Fix: Added .ts extension to import path.
import { Document, User } from '../types.ts';
// Fix: Added .tsx extension to import path.
import { Icon } from './Icon.tsx';

interface DocumentListProps {
    documents: Document[];
    selectedDocumentId: string | null;
    onSelectDocument: (id: string) => void;
    allUsers: User[];
}

export const DocumentList: React.FC<DocumentListProps> = ({ documents, selectedDocumentId, onSelectDocument, allUsers }) => {
    
    const getOwnerName = (ownerId: string) => {
        return allUsers.find(u => u.id === ownerId)?.name || 'Unknown';
    };

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 h-full">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Icon name="document" className="w-5 h-5 mr-2 text-gray-500" />
                Documents
            </h3>
            <div className="space-y-2">
                {documents.map(doc => (
                    <button
                        key={doc.id}
                        onClick={() => onSelectDocument(doc.id)}
                        className={`w-full text-left p-3 rounded-md transition-colors ${
                            selectedDocumentId === doc.id
                                ? 'bg-blue-100'
                                : 'hover:bg-gray-100'
                        }`}
                    >
                        <p className={`truncate font-semibold ${selectedDocumentId === doc.id ? 'text-blue-800' : 'text-gray-700'}`}>
                            {doc.title}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                            Owner: {getOwnerName(doc.ownerId)}
                        </p>
                    </button>
                ))}
            </div>
        </div>
    );
};
