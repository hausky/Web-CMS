import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Upload } from 'lucide-react';
import { cn } from '../ui/utils';

interface EditableImageProps {
  src: string;
  alt?: string;
  editable?: boolean;
  className?: string;
  imageClassName?: string;
  variant?: 'img' | 'background';
  onUpload?: (file: File) => Promise<string>;
  onChange?: (url: string) => void;
  children?: React.ReactNode;
}

export function EditableImage({
  src,
  alt,
  editable = false,
  className,
  imageClassName,
  variant = 'img',
  onUpload,
  onChange,
  children,
}: EditableImageProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handlePick = () => {
    if (!editable) return;
    inputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!editable || !onUpload || !onChange) return;
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const url = await onUpload(file);
      onChange(url);
    } catch (error) {
      console.error('Image upload error:', error);
      alert('Kunne ikke laste opp bilde. Vennligst prøv igjen.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  return (
    <div className={cn('relative group', className)}>
      {variant === 'background' ? (
        <div
          className={cn('absolute inset-0 bg-cover bg-center', imageClassName)}
          style={{ backgroundImage: `url(${src})` }}
        />
      ) : (
        <img src={src} alt={alt} className={cn('w-full h-full object-cover', imageClassName)} />
      )}
      {children}
      {editable && (
        <button
          type="button"
          onClick={handlePick}
          className="absolute right-3 top-3 z-20 inline-flex items-center justify-center gap-2 rounded-lg bg-black/70 px-3 py-2 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:bg-black/80 active:translate-y-0 active:scale-95"
        >
          {uploading ? (
            <>
              <Upload className="w-4 h-4 animate-pulse" />
              Laster opp...
            </>
          ) : (
            <>
              <ImageIcon className="w-4 h-4" />
              Bytt bilde
            </>
          )}
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
