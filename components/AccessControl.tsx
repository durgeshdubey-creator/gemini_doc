import React, { useState } from 'react';
// Fix: Added .ts extension to import path.
import { User, Document, AccessLevel } from '../types.ts';
// Fix: Added .tsx extension to import path.
import { Icon } from './Icon.tsx';

interface AccessControlProps {
    document: Document;
    allUsers: User[];
    currentUser: User;
    onUpdateAccess: (userId: string, level: AccessLevel) => void;
    onRemoveUser: (userId: string, userName: string) => void;
    onInviteUser: (userId: string, level: AccessLevel) => void;
    onCreateUser: (firstName: string, lastName: string, email: string, password: string, isAdmin: boolean) => void;
    onGrantGlobalAccess: (userId: string, level: AccessLevel) => void;
}

export const AccessControl: React.FC<AccessControlProps> = ({
    document,
    allUsers,
    currentUser,
    onUpdateAccess,
    onRemoveUser,
    onInviteUser,
    onCreateUser,
    onGrantGlobalAccess
}) => {
    const [inviteUserId, setInviteUserId] = useState('');
    const [inviteLevel, setInviteLevel] = useState<AccessLevel>(AccessLevel.VIEWER);
    
    const [showCreateUserForm, setShowCreateUserForm] = useState(false);
    const [newFirstName, setNewFirstName] = useState('');
    const [newLastName, setNewLastName] = useState('');
    const [newEmail, setNewEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [newIsAdmin, setNewIsAdmin] = useState(false);

    const owner = allUsers.find(u => u.id === document.ownerId);
    const usersWithAccess = document.accessControlList.map(acl => ({
        ...allUsers.find(u => u.id === acl.userId)!,
        level: acl.level,
    })).filter(u => u.id); // Filter out potential undefined users

    const potentialUsersToInvite = allUsers.filter(user => 
        user.id !== document.ownerId && !document.accessControlList.some(acl => acl.userId === user.id)
    );

    const handleInvite = (e: React.FormEvent) => {
        e.preventDefault();
        if (inviteUserId) {
            onInviteUser(inviteUserId, inviteLevel);
            setInviteUserId('');
            setInviteLevel(AccessLevel.VIEWER);
        }
    };

    const handleCreateUser = (e: React.FormEvent) => {
        e.preventDefault();
        onCreateUser(newFirstName, newLastName, newEmail, newPassword, newIsAdmin);
        // Reset form
        setNewFirstName('');
        setNewLastName('');
        setNewEmail('');
        setNewPassword('');
        setNewIsAdmin(false);
        setShowCreateUserForm(false);
    };

    return (
        <div className="p-1">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Icon name="users" className="w-5 h-5 mr-2 text-gray-500" />
                Sharing & Access
            </h3>
            
            {/* Owner Info */}
            <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-600 mb-2">Owner</h4>
                <div className="flex items-center p-2 bg-gray-50 rounded-md">
                    <img src={owner?.avatar} alt={owner?.name} className="w-8 h-8 rounded-full mr-3" />
                    <div>
                        <p className="font-medium text-gray-800">{owner?.name}</p>
                        <p className="text-xs text-gray-500">Owner</p>
                    </div>
                </div>
            </div>

            {/* Users with Access */}
            <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-600 mb-2">People with access</h4>
                <div className="space-y-2">
                    {usersWithAccess.map(user => (
                        <div key={user.id} className="flex items-center justify-between p-2 rounded-md hover:bg-gray-100">
                            <div className="flex items-center">
                                <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full mr-3" />
                                <div>
                                    <p className="font-medium text-gray-800">{user.name}</p>
                                    <p className="text-xs text-gray-500">{user.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <select 
                                    value={user.level} 
                                    onChange={(e) => onUpdateAccess(user.id, e.target.value as AccessLevel)}
                                    className="text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value={AccessLevel.EDITOR}>Editor</option>
                                    <option value={AccessLevel.VIEWER}>Viewer</option>
                                </select>
                                <button onClick={() => onRemoveUser(user.id, user.name)} className="p-1 text-gray-400 hover:text-red-600">
                                    <Icon name="user-minus" className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            
            {/* Invite New User */}
            <div className="mb-6">
                 <h4 className="text-sm font-semibold text-gray-600 mb-2">Invite people</h4>
                 <form onSubmit={handleInvite} className="flex items-center gap-2">
                    <select
                        value={inviteUserId}
                        onChange={(e) => setInviteUserId(e.target.value)}
                        className="flex-grow text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="" disabled>Select a user to invite</option>
                        {potentialUsersToInvite.map(user => (
                            <option key={user.id} value={user.id}>{user.name}</option>
                        ))}
                    </select>
                    <select 
                        value={inviteLevel}
                        onChange={(e) => setInviteLevel(e.target.value as AccessLevel)}
                        className="text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value={AccessLevel.EDITOR}>Editor</option>
                        <option value={AccessLevel.VIEWER}>Viewer</option>
                    </select>
                    <button type="submit" className="px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50" disabled={!inviteUserId}>
                        Invite
                    </button>
                 </form>
            </div>

            {/* Admin actions */}
            {currentUser.isAdmin && (
                <div>
                     <h4 className="text-sm font-semibold text-gray-600 mb-2">Admin Actions</h4>
                     <button onClick={() => setShowCreateUserForm(!showCreateUserForm)} className="text-sm text-blue-600 hover:underline">
                        {showCreateUserForm ? 'Cancel' : 'Create New User'}
                     </button>
                     {showCreateUserForm && (
                        <form onSubmit={handleCreateUser} className="mt-3 p-4 border rounded-md bg-gray-50 space-y-3">
                             <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-medium text-gray-700">First Name</label>
                                    <input type="text" value={newFirstName} onChange={e => setNewFirstName(e.target.value)} className="mt-1 w-full text-sm border-gray-300 rounded-md" required />
                                </div>
                                <div>
                                    <label className="text-xs font-medium text-gray-700">Last Name</label>
                                    <input type="text" value={newLastName} onChange={e => setNewLastName(e.target.value)} className="mt-1 w-full text-sm border-gray-300 rounded-md" required />
                                </div>
                             </div>
                             <div>
                                <label className="text-xs font-medium text-gray-700">Email</label>
                                <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} className="mt-1 w-full text-sm border-gray-300 rounded-md" required />
                             </div>
                             <div>
                                <label className="text-xs font-medium text-gray-700">Temporary Password</label>
                                <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="mt-1 w-full text-sm border-gray-300 rounded-md" required />
                             </div>
                             <div className="flex items-center">
                                <input type="checkbox" id="isAdmin" checked={newIsAdmin} onChange={e => setNewIsAdmin(e.target.checked)} className="h-4 w-4 text-blue-600 border-gray-300 rounded" />
                                <label htmlFor="isAdmin" className="ml-2 block text-sm text-gray-900">Make user an admin</label>
                             </div>
                             <button type="submit" className="w-full px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">Create User</button>
                        </form>
                     )}
                </div>
            )}
        </div>
    );
};