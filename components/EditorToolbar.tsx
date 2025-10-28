import React from 'react';
import { Icon } from './Icon.tsx';

type FormatType = 'bold' | 'italic' | 'h1' | 'h2' | 'h3' | 'strikethrough' | 'blockquote' | 'code' | 'code-block' | 'link';

interface EditorToolbarProps {
    onFormat: (format: FormatType) => void;
}

export const EditorToolbar: React.FC<EditorToolbarProps> = ({ onFormat }) => {
    
    const formatButtons: { format: FormatType, label: string, icon: string }[] = [
        { format: 'bold', label: 'Bold', icon: 'bold' },
        { format: 'italic', label: 'Italic', icon: 'italic' },
        { format: 'strikethrough', label: 'Strikethrough', icon: 'strikethrough' },
        { format: 'link', label: 'Link', icon: 'link' },
    ];

    const blockButtons: { format: FormatType, label: string, icon: string }[] = [
        { format: 'blockquote', label: 'Blockquote', icon: 'quote' },
        { format: 'code', label: 'Code', icon: 'code' },
        { format: 'code-block', label: 'Code Block', icon: 'file' }, // Re-using file icon for simplicity
    ];
    
    const handleHeaderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value as FormatType;
        if (value) {
            onFormat(value);
            e.target.value = ''; // Reset dropdown so it can be selected again
        }
    };

    const Divider = () => <div className="h-5 w-px bg-gray-300 mx-1"></div>;

    return (
        <div className="flex items-center space-x-1 p-2 border border-b-0 bg-gray-50 rounded-t-md">
            <select
                onChange={handleHeaderChange}
                className="text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 bg-transparent"
                title="Change header style"
            >
                <option value="">Headers</option>
                <option value="h1">Heading 1</option>
                <option value="h2">Heading 2</option>
                <option value="h3">Heading 3</option>
            </select>
            <Divider />
            {formatButtons.map(({ format, label, icon }) => (
                <button
                    key={format}
                    onClick={() => onFormat(format)}
                    title={label}
                    className="p-2 text-gray-600 rounded-md hover:bg-gray-200"
                >
                    <Icon name={icon} className="w-4 h-4" />
                </button>
            ))}
            <Divider />
             {blockButtons.map(({ format, label, icon }) => (
                <button
                    key={format}
                    onClick={() => onFormat(format)}
                    title={label}
                    className="p-2 text-gray-600 rounded-md hover:bg-gray-200"
                >
                    <Icon name={icon} className="w-4 h-4" />
                </button>
            ))}
        </div>
    );
};