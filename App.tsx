import React, { useState, useEffect, useMemo } from 'react';

// Mock data and services
import { MOCK_USERS, MOCK_DOCUMENTS } from './mockData.ts';
import { continueChat } from './services/geminiService.ts';

// Types
import { User, Document, ChatMessage, AccessLevel, UploadedFile, Version } from './types.ts';

// Components
import { Login } from './components/Login.tsx';
import { Header } from './components/Header.tsx';
import { DocumentList } from './components/DocumentList.tsx';
import { Editor } from './components/Editor.tsx';
import { AIAssistant } from './components/AIAssistant.tsx';
import { PasswordChangeModal } from './components/PasswordChangeModal.tsx';
import { ConfirmationModal } from './components/ConfirmationModal.tsx';
import { Icon } from './components/Icon.tsx';


const App: React.FC = () => {
    const [users, setUsers] = useState<User[]>(() => {
        try {
            const saved = localStorage.getItem('users');
            return saved ? JSON.parse(saved) : MOCK_USERS;
        } catch {
            return MOCK_USERS;
        }
    });
    const [documents, setDocuments] = useState<Document[]>(() => {
        try {
            const saved = localStorage.getItem('documents');
            return saved ? JSON.parse(saved) : MOCK_DOCUMENTS;
        } catch {
            return MOCK_DOCUMENTS;
        }
    });
    
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [loginError, setLoginError] = useState('');
    const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(null);
    
    const [editedDocument, setEditedDocument] = useState<Document | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [isChatLoading, setIsChatLoading] = useState(false);
    const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
    
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
    const [confirmationState, setConfirmationState] = useState({ title: '', content: <></>, onConfirm: () => {} });

    // Memoized derived state
    const activeDocument = useMemo(() => {
        if (!selectedDocumentId) return null;
        return documents.find(d => d.id === selectedDocumentId) || null;
    }, [selectedDocumentId, documents]);

    const userHasEditPermission = useMemo(() => {
        if (!currentUser || !activeDocument) return false;
        if (activeDocument.ownerId === currentUser.id) return true;
        const acl = activeDocument.accessControlList.find(a => a.userId === currentUser.id);
        return acl?.level === AccessLevel.EDITOR;
    }, [currentUser, activeDocument]);
    
    const visibleDocuments = useMemo(() => {
        if (!currentUser) return [];
        return documents.filter(doc => 
            doc.ownerId === currentUser.id || doc.accessControlList.some(acl => acl.userId === currentUser.id)
        );
    }, [documents, currentUser]);


    // Effects for persistence
    useEffect(() => {
        localStorage.setItem('users', JSON.stringify(users));
    }, [users]);

    useEffect(() => {
        localStorage.setItem('documents', JSON.stringify(documents));
    }, [documents]);
    
    // Effect to handle document selection change
    useEffect(() => {
        setIsEditing(false);
        setChatHistory([]);
        setUploadedFiles([]);
        if (activeDocument) {
            setEditedDocument(JSON.parse(JSON.stringify(activeDocument))); // Deep copy for editing
        } else {
            setEditedDocument(null);
        }
    }, [activeDocument]);

    // Handlers
    const handleLogin = (email: string, password: string): boolean => {
        const user = users.find(u => u.email === email && u.passwordHash === password);
        if (user) {
            setCurrentUser(user);
            setLoginError('');
            if (user.needsPasswordChange) {
                setIsPasswordModalOpen(true);
            }
            return true;
        } else {
            setLoginError('Invalid email or password.');
            return false;
        }
    };
    
    const handleLogout = () => {
        setCurrentUser(null);
        setSelectedDocumentId(null);
    };
    
    const handleChangePassword = (newPassword: string) => {
        if (!currentUser) return;
        const updatedUser = { ...currentUser, passwordHash: newPassword, needsPasswordChange: false };
        setUsers(prevUsers => prevUsers.map(u => 
            u.id === currentUser.id ? updatedUser : u
        ));
        setCurrentUser(updatedUser);
        setIsPasswordModalOpen(false);
    };

    const handleNewDocument = () => {
        if (!currentUser) return;
        const newDoc: Document = {
            id: `doc-${Date.now()}`,
            title: 'Untitled Document',
            content: '',
            ownerId: currentUser.id,
            accessControlList: [],
            versions: [],
            files: [],
        };
        setDocuments(prev => [newDoc, ...prev]);
        setSelectedDocumentId(newDoc.id);
        setIsEditing(true);
    };

    const handleSaveDocument = () => {
        if (!editedDocument || !currentUser || !activeDocument) return;
        setIsSaving(true);
        
        const newVersion: Version = {
            content: activeDocument.content,
            savedAt: Date.now(),
            author: currentUser.name,
        };
        
        setTimeout(() => { // Simulate save delay
            setDocuments(prev => prev.map(doc => {
                if (doc.id === editedDocument.id) {
                    return {
                        ...editedDocument,
                        versions: [newVersion, ...doc.versions],
                        files: [...(doc.files || []), ...uploadedFiles],
                    };
                }
                return doc;
            }));
            setIsEditing(false);
            setIsSaving(false);
            setUploadedFiles([]);
        }, 500);
    };

    const handleSendMessage = async (message: string) => {
        if (!activeDocument) return;
        const newHistory: ChatMessage[] = [...chatHistory, { role: 'user', content: message }];
        setChatHistory(newHistory);
        setIsChatLoading(true);

        const aiResponse = await continueChat(
            activeDocument.content, 
            newHistory, 
            [...(activeDocument.files || []), ...uploadedFiles]
        );

        setChatHistory(prev => [...prev, { role: 'model', content: aiResponse }]);
        setIsChatLoading(false);
    };

    const handleFileUpload = (files: FileList) => {
        const newFiles = Array.from(files).map(file => ({
            file,
            previewUrl: URL.createObjectURL(file),
            type: file.type,
        }));
        setUploadedFiles(prev => [...prev, ...newFiles]);
    };
    
    const handleRemoveFile = (fileName: string) => {
        setUploadedFiles(prev => {
            const fileToRemove = prev.find(f => f.file.name === fileName);
            if(fileToRemove) {
                URL.revokeObjectURL(fileToRemove.previewUrl);
            }
            return prev.filter(f => f.file.name !== fileName);
        });
    };

    const handleRestoreVersion = (version: Version) => {
        if (!editedDocument) return;
        setEditedDocument(prev => prev ? { ...prev, content: version.content } : null);
        setIsEditing(true);
    };

    const handleUpdateAccess = (docId: string, userId: string, level: AccessLevel) => {
        setDocuments(prev => prev.map(doc => {
            if (doc.id === docId) {
                return {
                    ...doc,
                    accessControlList: doc.accessControlList.map(acl => 
                        acl.userId === userId ? { ...acl, level } : acl
                    )
                };
            }
            return doc;
        }));
    };

    const handleRemoveUserAccess = (docId: string, userId: string) => {
        setDocuments(prev => prev.map(doc => {
            if (doc.id === docId) {
                return {
                    ...doc,
                    accessControlList: doc.accessControlList.filter(acl => acl.userId !== userId)
                };
            }
            return doc;
        }));
    };

    const handleInviteUser = (docId: string, userId: string, level: AccessLevel) => {
        setDocuments(prev => prev.map(doc => {
            if (doc.id === docId && !doc.accessControlList.some(acl => acl.userId === userId)) {
                return {
                    ...doc,
                    accessControlList: [...doc.accessControlList, { userId, level }]
                };
            }
            return doc;
        }));
    };

    const handleCreateUser = (firstName: string, lastName: string, email: string, password: string, isAdmin: boolean) => {
        const newUser: User = {
            id: `user-${firstName.toLowerCase()}-${lastName.toLowerCase()}-${Date.now()}`,
            name: `${firstName} ${lastName}`,
            email: email,
            avatar: `https://i.pravatar.cc/150?u=${email}`,
            isAdmin,
            passwordHash: password,
            needsPasswordChange: true,
        };
        setUsers(prev => [...prev, newUser]);
    };
    
    const handleGrantGlobalAccess = (userId: string, level: AccessLevel) => {
        if (!currentUser) return;
        setDocuments(prevDocs => prevDocs.map(doc => {
            if (doc.ownerId === currentUser.id && doc.ownerId !== userId) {
                const existingAclIndex = doc.accessControlList.findIndex(acl => acl.userId === userId);
                if (existingAclIndex !== -1) {
                    const updatedAcl = [...doc.accessControlList];
                    updatedAcl[existingAclIndex] = { userId, level };
                    return { ...doc, accessControlList: updatedAcl };
                } else {
                    return { ...doc, accessControlList: [...doc.accessControlList, { userId, level }] };
                }
            }
            return doc;
        }));
    };


    if (!currentUser) {
        return <Login onLogin={handleLogin} error={loginError} />;
    }

    const docForEditor = isEditing ? editedDocument : activeDocument;
    
    return (
        <div className="bg-gray-100 min-h-screen font-sans flex flex-col">
            <Header onNewDocument={handleNewDocument} user={currentUser} onLogout={handleLogout} />
            
            <PasswordChangeModal 
                isOpen={isPasswordModalOpen}
                onChangePassword={handleChangePassword}
                onLogout={handleLogout}
            />
            
            <ConfirmationModal
                isOpen={isConfirmationModalOpen}
                onClose={() => setIsConfirmationModalOpen(false)}
                onConfirm={() => {
                    confirmationState.onConfirm();
                    setIsConfirmationModalOpen(false);
                }}
                title={confirmationState.title}
            >
                {confirmationState.content}
            </ConfirmationModal>

            <main className="max-w-screen-2xl w-full mx-auto p-4 lg:p-6 grid grid-cols-12 gap-6 items-start flex-grow">
                <div className="col-span-12 lg:col-span-2 h-full">
                    <DocumentList 
                        documents={visibleDocuments}
                        selectedDocumentId={selectedDocumentId}
                        onSelectDocument={setSelectedDocumentId}
                        allUsers={users}
                    />
                </div>

                <div className="col-span-12 lg:col-span-7 h-full">
                    <Editor 
                        document={docForEditor}
                        onContentChange={(content) => setEditedDocument(prev => prev ? {...prev, content} : null)}
                        onTitleChange={(title) => setEditedDocument(prev => prev ? {...prev, title} : null)}
                        onSave={handleSaveDocument}
                        isEditing={isEditing}
                        isSaving={isSaving}
                        onEdit={() => setIsEditing(true)}
                        onCancelEdit={() => {
                            setIsEditing(false);
                            setEditedDocument(JSON.parse(JSON.stringify(activeDocument))); // revert changes
                            setUploadedFiles([]);
                        }}
                        userHasEditPermission={userHasEditPermission}
                        uploadedFiles={uploadedFiles}
                        onFileUpload={handleFileUpload}
                        onRemoveFile={handleRemoveFile}
                        // Pass down props for tabs
                        allUsers={users}
                        currentUser={currentUser}
                        onRestoreVersion={handleRestoreVersion}
                        onUpdateAccess={(userId, level) => activeDocument && handleUpdateAccess(activeDocument.id, userId, level)}
                        onRemoveUser={(userId, userName) => {
                            if (!activeDocument) return;
                            setConfirmationState({
                                title: 'Remove User Access',
                                content: <p>Are you sure you want to remove access for <strong>{userName}</strong> from this document?</p>,
                                onConfirm: () => handleRemoveUserAccess(activeDocument.id, userId),
                            });
                            setIsConfirmationModalOpen(true);
                        }}
                        onCreateUser={handleCreateUser}
                        onInviteUser={(userId, level) => activeDocument && handleInviteUser(activeDocument.id, userId, level)}
                        onGrantGlobalAccess={handleGrantGlobalAccess}
                    />
                </div>

                <div className="col-span-12 lg:col-span-3 h-full">
                    {activeDocument ? (
                        <AIAssistant 
                            chatHistory={chatHistory} 
                            onSendMessage={handleSendMessage} 
                            isLoading={isChatLoading} 
                        />
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full bg-white rounded-lg shadow-sm border border-gray-200 text-gray-500 p-6 text-center">
                            <Icon name="logo" className="w-16 h-16 mb-4 text-gray-300" />
                            <h2 className="text-xl font-semibold">AI Assistant</h2>
                            <p>Select a document to start chatting with the AI assistant.</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default App;