

import React from 'react';
// Fix: Added .ts extension to the import path.
import { Version } from '../types.ts';
// Fix: Added .tsx extension to the import path.
import { Icon } from './Icon.tsx';

interface VersionHistoryProps {
    versions: Version[];
    onRestoreVersion: (version: Version) => void;
}

export const VersionHistory: React.FC<VersionHistoryProps> = ({ versions, onRestoreVersion }) => {
    return (
        <div className="flex flex-col h-full">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Icon name="history" className="w-5 h-5 mr-2 text-gray-500" />
                Version History
            </h3>
            <div className="flex-grow space-y-2 overflow-y-auto pr-2">
                {versions.map(version => (
                    <div
                        key={version.savedAt}
                        className="group p-2 rounded-lg cursor-pointer hover:bg-gray-100 flex justify-between items-center"
                    >
                        <div>
                            <p className="font-medium text-sm text-gray-700">
                                Saved by {version.author}
                            </p>
                            <p className="text-xs text-gray-500">
                                {new Date(version.savedAt).toLocaleString()}
                            </p>
                        </div>
                        <button 
                            onClick={() => onRestoreVersion(version)}
                            className="text-xs font-semibold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity hover:underline"
                        >
                            Restore
                        </button>
                    </div>
                ))}
                {versions.length === 0 && (
                    <div className="text-center text-sm text-gray-500 py-4">
                        No saved versions.
                    </div>
                )}
            </div>
        </div>
    );
};
