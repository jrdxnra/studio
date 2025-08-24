
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Upload, X } from 'lucide-react';

interface ImageUploadProps {
  onFileSelect: (file: File | null) => void;
  currentImageUrl?: string | null;
}

export function ImageUpload({ onFileSelect, currentImageUrl }: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(currentImageUrl || null);
  const [fileName, setFileName] = useState<string | null>(null);

  useEffect(() => {
      setPreview(currentImageUrl || null);
  }, [currentImageUrl]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setFileName(file.name);
      onFileSelect(file);
    }
  };

  const handleRemoveImage = () => {
    setPreview(null);
    setFileName(null);
    onFileSelect(null);
    // Reset the input value
    const input = document.getElementById('image-upload-input') as HTMLInputElement;
    if (input) {
      input.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="w-full h-56 relative rounded-lg border-2 border-dashed border-muted-foreground/30 flex items-center justify-center bg-card overflow-hidden">
        {preview ? (
          <>
            <Image src={preview} alt="Project preview" fill style={{ objectFit: 'contain' }} sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2 h-8 w-8 z-10"
              onClick={handleRemoveImage}
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Remove image</span>
            </Button>
          </>
        ) : (
          <div className="text-center text-muted-foreground">
            <Upload className="mx-auto h-10 w-10 mb-2" />
            <p>No image selected</p>
            <p className="text-xs">PNG, JPG, WEBP up to 4MB</p>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Input 
          id="image-upload-input"
          type="file" 
          onChange={handleFileChange} 
          accept="image/png, image/jpeg, image/webp"
          className="hidden" 
        />
        <label htmlFor="image-upload-input" className="flex-grow">
          <Button type="button" variant="outline" className="w-full" asChild>
            <span>
              <Upload className="mr-2" />
              {fileName || preview ? 'Change image' : 'Choose image'}
            </span>
          </Button>
        </label>
        {fileName && (
          <p className="text-sm text-muted-foreground truncate flex-shrink min-w-0" title={fileName}>
            {fileName}
          </p>
        )}
      </div>
    </div>
  );
}

    