import React, { useState } from 'react';
// Fix: Added .ts extension to import paths.
import { Document, User, Version, AccessLevel, UploadedFile } from '../types.ts';
// Fix: Added .tsx extension to import paths.
import { Icon } from './Icon.tsx';
import { FileUpload } from './FileUpload.tsx';
import { VersionHistory } from './VersionHistory.tsx';
import { AccessControl } from './AccessControl.tsx';
import { EditorToolbar } from './EditorToolbar.tsx';

declare var marked: any; // Using 'marked' from a CDN script in index.html

interface EditorProps {
    document: Document | null;
    onContentChange: (content: string) => void;
    onTitleChange: (title: string) => void;
    onSave: () => void;
    isEditing: boolean;
    isSaving: boolean;
    onEdit: () => void;
    onCancelEdit: () => void;
    userHasEditPermission: boolean;
    uploadedFiles: UploadedFile[];
    onFileUpload: (files: FileList) => void;
    onRemoveFile: (fileName: string) => void;
    // Props for tabs
    allUsers: User[];
    currentUser: User;
    onRestoreVersion: (version: Version) => void;
    onUpdateAccess: (userId: string, level: AccessLevel) => void;
    onRemoveUser: (userId: string, userName: string) => void;
    onCreateUser: (firstName: string, lastName: string, email: string, password: string, isAdmin: boolean) => void;
    onInviteUser: (userId: string, level: AccessLevel) => void;
    onGrantGlobalAccess: (userId: string, level: AccessLevel) => void;
}

type EditorTab = 'document' | 'history' | 'access';

export const Editor: React.FC<EditorProps> = ({
    document,
    onContentChange,
    onTitleChange,
    onSave,
    isEditing,
    isSaving,
    onEdit,
    onCancelEdit,
    userHasEditPermission,
    uploadedFiles,
    onFileUpload,
    onRemoveFile,
    // Tab props
    allUsers,
    currentUser,
    onRestoreVersion,
    onUpdateAccess,
    onRemoveUser,
    onCreateUser,
    onInviteUser,
    onGrantGlobalAccess
}) => {
    const [activeTab, setActiveTab] = useState<EditorTab>('document');
    
    if (!document) {
        return (
            <div className="flex flex-col items-center justify-center h-full bg-white rounded-lg shadow-sm border border-gray-200 text-gray-500 p-6 text-center">
                 <Icon name="document" className="w-16 h-16 mb-4 text-gray-300" />
                 <h2 className="text-xl font-semibold">No Document Selected</h2>
                 <p>Select a document from the list on the left to view or edit it.</p>
            </div>
        );
    }

    const handleFormat = (format: 'bold' | 'italic' | 'h1' | 'h2' | 'h3' | 'strikethrough' | 'blockquote' | 'code' | 'code-block' | 'link') => {
        // Fix: Use `window.document` to avoid conflict with the `document` prop.
        const textarea = window.document.getElementById(`editor-textarea-${document.id}`) as HTMLTextAreaElement;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selectedText = textarea.value.substring(start, end);
        let newText = '';
        let finalCursorPos = start;

        const applyFormat = (formattedText: string) => {
             const updatedContent = textarea.value.substring(0, start) + formattedText + textarea.value.substring(end);
            onContentChange(updatedContent);
            setTimeout(() => {
                textarea.focus();
                if (selectedText.length === 0) {
                     textarea.setSelectionRange(finalCursorPos, finalCursorPos);
                } else {
                     textarea.setSelectionRange(start, start + formattedText.length);
                }
            }, 0);
        };
        
        switch (format) {
            case 'bold':
                newText = `**${selectedText}**`;
                finalCursorPos = start + 2;
                break;
            case 'italic':
                newText = `*${selectedText}*`;
                finalCursorPos = start + 1;
                break;
            case 'strikethrough':
                newText = `~~${selectedText}~~`;
                finalCursorPos = start + 2;
                break;
             case 'code':
                newText = `\`${selectedText}\``;
                finalCursorPos = start + 1;
                break;
            case 'link': {
                const url = window.prompt('Enter the URL:');
                if (url) {
                    newText = `[${selectedText || 'link'}](${url})`;
                    finalCursorPos = start + 1;
                } else {
                    return; // Don't format if URL is cancelled
                }
                break;
            }
            case 'h1':
            case 'h2':
            case 'h3':
            case 'blockquote': {
                const lineStart = textarea.value.lastIndexOf('\n', start - 1) + 1;
                const prefix = format === 'h1' ? '# ' : format === 'h2' ? '## ' : format === 'h3' ? '### ' : '> ';
                const currentLine = textarea.value.substring(lineStart, end);
                const alreadyHasPrefix = currentLine.startsWith(prefix);
                
                let lineTextToModify = textarea.value.substring(lineStart, end);
                if (end > lineStart && textarea.value.substring(end-1, end) === '\n') {
                    lineTextToModify = textarea.value.substring(lineStart, end-1);
                }

                const newLines = lineTextToModify.split('\n').map(line => {
                     const cleanLine = line.replace(/^(#+\s*|>+\s*)/, '');
                     return alreadyHasPrefix ? cleanLine : prefix + cleanLine;
                }).join('\n');
               
                const fullNewText = textarea.value.substring(0, lineStart) + newLines + textarea.value.substring(end);
                onContentChange(fullNewText);
                setTimeout(() => {
                    textarea.focus();
                    textarea.setSelectionRange(lineStart, lineStart + newLines.length);
                }, 0);
                return;
            }
             case 'code-block':
                newText = `\`\`\`\n${selectedText}\n\`\`\``;
                finalCursorPos = start + 3;
                break;
        }
        
       applyFormat(newText);
    };

    const TABS: { id: EditorTab; label: string; icon: string }[] = [
        { id: 'document', label: 'Document', icon: 'file' },
        { id: 'history', label: 'History', icon: 'history' },
    ];
    
    // Only owner can manage access
    if (document.ownerId === currentUser.id) {
        TABS.push({ id: 'access', label: 'Access', icon: 'users' });
    }

    const renderTabContent = () => {
        switch(activeTab) {
            case 'history':
                return <VersionHistory versions={document.versions} onRestoreVersion={onRestoreVersion} />;
            case 'access':
                return (
                    <AccessControl
                        document={document}
                        allUsers={allUsers}
                        currentUser={currentUser}
                        onUpdateAccess={onUpdateAccess}
                        onRemoveUser={onRemoveUser}
                        onInviteUser={onInviteUser}
                        onCreateUser={onCreateUser}
                        onGrantGlobalAccess={onGrantGlobalAccess}
                    />
                );
            case 'document':
            default:
                return (
                    <>
                        {isEditing ? (
                            <>
                                <EditorToolbar onFormat={handleFormat} />
                                <textarea
                                    id={`editor-textarea-${document.id}`}
                                    value={document.content}
                                    onChange={(e) => onContentChange(e.target.value)}
                                    className="w-full h-full flex-grow p-4 border-t-0 border rounded-b-md resize-none focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white"
                                    placeholder="Start writing your document..."
                                />
                            </>
                        ) : (
                            <div
                                className="prose max-w-none p-4 flex-grow"
                                dangerouslySetInnerHTML={{ __html: marked.parse(document.content || '') }}
                            ></div>
                        )}
                         <div className="mt-4">
                            <FileUpload
                                uploadedFiles={[...(document.files || []), ...uploadedFiles]}
                                onFileUpload={onFileUpload}
                                onRemoveFile={onRemoveFile}
                                isEditing={isEditing}
                            />
                        </div>
                    </>
                );
        }
    };
    
    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col h-full">
            <div className="p-4 border-b border-gray-200 flex-shrink-0 bg-gray-50 rounded-t-lg">
                <div className="flex justify-between items-center">
                    {isEditing ? (
                        <input
                            type="text"
                            value={document.title}
                            onChange={(e) => onTitleChange(e.target.value)}
                            className="text-xl font-bold text-gray-800 w-full bg-transparent border-b-2 border-transparent focus:border-blue-500 focus:outline-none"
                        />
                    ) : (
                        <h2 className="text-xl font-bold text-gray-800 truncate">{document.title}</h2>
                    )}
                    
                    <div className="flex items-center space-x-2">
                        {isEditing ? (
                            <>
                                <button onClick={onCancelEdit} className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">Cancel</button>
                                <button
                                    onClick={onSave}
                                    disabled={isSaving}
                                    className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center"
                                >
                                    {isSaving && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>}
                                    {isSaving ? 'Saving...' : 'Save'}
                                </button>
                            </>
                        ) : (
                           userHasEditPermission && <button onClick={onEdit} className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 flex items-center">
                               <Icon name="edit" className="w-4 h-4 mr-2" />
                               Edit
                           </button>
                        )}
                    </div>
                </div>
                
                 <div className="mt-4 border-b border-gray-200 -mb-4 -mx-4 px-4">
                    <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                        {TABS.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`${
                                    activeTab === tab.id
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm inline-flex items-center`}
                            >
                                <Icon name={tab.icon} className="w-4 h-4 mr-2" />
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>
            
            <div className="flex-grow p-4 overflow-y-auto flex flex-col">
                {renderTabContent()}
            </div>
        </div>
    );
};