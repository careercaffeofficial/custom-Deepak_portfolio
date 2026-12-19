import React, { useRef, useState } from 'react';
import { uploadMediaFile } from '../api/client';

export default function ImageUploader({
  label = 'Image',
  value = '',
  onChange,
  accept = 'image/*',
  isPdf = false,
  onNotify,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadMediaFile(file);
      onChange(res.url);
      onNotify?.(`Uploaded ${file.name}`);
    } catch (err) {
      onNotify?.(err.message || 'Upload failed', true);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="admin-field">
      <label>{label}</label>
      <div
        className="admin-upload-box"
        style={dragging ? { borderColor: '#ffffff', background: 'rgba(255,255,255,0.08)' } : undefined}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) handleFile(file);
        }}
      >
        {!isPdf && value && (
          <img src={value} alt={label} className="admin-upload-preview" />
        )}
        <div style={{ flex: 1, minWidth: '210px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              ref={inputRef}
              type="file"
              accept={accept}
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? 'Uploading…' : isPdf ? 'Upload PDF' : 'Upload Photo'}
            </button>
            {value && (
              <button type="button" className="btn btn-outline btn-sm" onClick={() => onChange('')}>
                Clear
              </button>
            )}
            <span className="small">or drag &amp; drop here</span>
          </div>
          <input
            type="text"
            className="admin-input"
            placeholder={isPdf ? 'Or paste Resume URL / PDF path' : 'Or paste image URL'}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
