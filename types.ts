export interface User {
    id: string;
    name: string;
    email: string;
    avatar: string;
    isAdmin: boolean;
    passwordHash: string;
    needsPasswordChange: boolean;
}

export enum AccessLevel {
    VIEWER = 'viewer',
    EDITOR = 'editor',
}

export interface AccessControlEntry {
    userId: string;
    level: AccessLevel;
}

export interface Version {
    content: string;
    savedAt: number; // timestamp
    author: string; // user name
}

export interface Document {
    id: string;
    title: string;
    content: string;
    ownerId: string;
    accessControlList: AccessControlEntry[];
    versions: Version[];
    files?: UploadedFile[];
}

export interface ChatMessage {
    role: 'user' | 'model';
    content: string;
}

export interface UploadedFile {
    file: File;
    previewUrl: string;
    type: string;
}