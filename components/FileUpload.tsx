
import React from 'react';
import { Icon } from './Icon.tsx';
import { UploadedFile } from '../types.ts';

interface FileUploadProps {
    uploadedFiles: UploadedFile[];
    onFileUpload: (files: FileList) => void;
    onRemoveFile: (fileName: string) => void;
    isEditing: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ uploadedFiles, onFileUpload, onRemoveFile, isEditing }) => {
    return (
        <div>
            <h4 className="text-sm font-semibold text-gray-600 mb-2">{isEditing ? 'Attach Images' : 'Attached Files'}</h4>
            {isEditing && (
                <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-blue-500 transition-colors mb-3">
                    <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={(e) => e.target.files && onFileUpload(e.target.files)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="text-gray-500">
                        <Icon name="upload" className="w-8 h-8 mx-auto mb-2" />
                        <p className="text-sm">Drag & drop or <span className="text-blue-600 font-semibold">browse</span></p>
                    </div>
                </div>
            )}
            {uploadedFiles.length > 0 && (
                <div className="mt-3 space-y-2">
                    {uploadedFiles.map(uploadedFile => (
                        <div key={uploadedFile.file.name} className="flex items-center justify-between p-2 bg-gray-100 rounded-md text-sm">
                            <div className="flex items-center truncate">
                                <img src={uploadedFile.previewUrl} alt="preview" className="w-8 h-8 rounded-md mr-2 object-cover"/>
                                <span className="text-gray-700 truncate">{uploadedFile.file.name}</span>
                            </div>
                            {isEditing && (
                                <button
                                    onClick={() => onRemoveFile(uploadedFile.file.name)}
                                    className="p-1 rounded-md text-gray-400 hover:bg-red-100 hover:text-red-600 flex-shrink-0"
                                >
                                    <Icon name="trash" className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};