import React from 'react';
import { Image as ImageIcon, Upload } from 'lucide-react';

interface ImageUploadProps {
    value: string;
    onChange: (val: string) => void;
    label: string;
    className?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ value, onChange, label, className }) => {
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          onChange(reader.result as string);
        };
        reader.readAsDataURL(file);
      }
    };
  
    return (
      <div className={`space-y-2 ${className}`}>
        <label className="block text-sm font-medium text-slate-700">{label}</label>
        <div className="flex items-center space-x-4">
          <div className="relative w-24 h-24 bg-slate-100 rounded-lg overflow-hidden border flex-shrink-0">
            {value ? (
              <img src={value} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400">
                <ImageIcon size={24} />
              </div>
            )}
          </div>
          <label className="cursor-pointer bg-white border border-slate-300 hover:bg-slate-50 px-4 py-2 rounded-lg text-sm font-medium text-slate-700 flex items-center">
            <Upload size={16} className="mr-2" />
            Upload Imagem
            <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
          </label>
        </div>
      </div>
    );
};