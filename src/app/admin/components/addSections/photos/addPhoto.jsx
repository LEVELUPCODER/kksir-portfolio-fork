'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Camera, Edit, Trash } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { uploadImage } from '@/utils/uploadImage';

export const AddPhoto = ({ isOpen, onClose, editingPhoto, onPhotoAdded }) => {
  const fileInputRef = useRef(null);
  const [photos, setPhotos] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState('');


  useEffect(() => {
    if (editingPhoto) {
      setPhotos([
        {
          caption: editingPhoto.caption || '',
          date: editingPhoto.date
            ? new Date(editingPhoto.date).toISOString().split('T')[0]
            : new Date().toISOString().split('T')[0],
          imageUrl: editingPhoto.imageUrl || '',
          file: null,
          preview: editingPhoto.imageUrl || '',
        },
      ]);
      setSelectedEvent(editingPhoto.event?._id || editingPhoto.event || '');
    } else {
      setPhotos([]);
      setSelectedEvent('');
    }
  }, [editingPhoto]);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const mapped = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      caption: '',
      date: new Date().toISOString().split('T')[0],
    }));

    setPhotos((prev) => [...prev, ...mapped]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePhotoChange = (index, field, value) => {
    setPhotos((prev) =>
      prev.map((photo, i) => (i === index ? { ...photo, [field]: value } : photo))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (editingPhoto && !photos[0]?.imageUrl && !photos[0]?.file) {
      toast.error('Image is required');
      return;
    }
    if (!editingPhoto && photos.length === 0) {
      toast.error('Please upload at least one image');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = [];
      for (const photo of photos) {
        let imageUrl = photo.imageUrl;
        if (photo.file) {
          const result = await uploadImage(photo.file, {
            bucketName: 'profile-images',
            folderPath: 'gallery/photos',
          });
          if (!result.success) throw new Error(result.error);
          imageUrl = result.url;
        }
        payload.push({
          caption: photo.caption,
          date: photo.date,
          imageUrl,
          event: selectedEvent || null,
        });
      }

      if (editingPhoto) {
        const endpoint = `/api/photos/${editingPhoto._id || editingPhoto.id}`;
        const res = await fetch(endpoint, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload[0]),
        });
        if (!res.ok) throw new Error('Failed to update photo');
      } else {
        const res = await fetch('/api/photos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to create photos');
      }
      onPhotoAdded();
      onClose();
    } catch (error) {
      console.error('Error saving photo:', error);
      toast.error(error.message || 'Failed to save photo');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="card bg-base-300 shadow-2xl max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="card-body p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-xl font-bold">{editingPhoto ? 'Edit Photo' : 'Add Photos'}</h3>
              <button type="button" onClick={onClose} className="btn btn-sm btn-circle btn-ghost">✕</button>
            </div>

            {/* Event selector */}
            <div className="form-control">
              <label className="label py-1"><span className="label-text text-sm">Assign to Event (optional)</span></label>
              <select
                className="select select-bordered"
                value={selectedEvent}
                onChange={e => setSelectedEvent(e.target.value)}
              >
                <option value="">— No Event / Unassigned —</option>
                {photoEvents.map(ev => (
                  <option key={ev._id} value={ev._id}>{ev.name}</option>
                ))}
              </select>
            </div>

            {/* Image upload zone */}
            <div className="form-control w-full">
              <label className="label py-1"><span className="label-text text-sm">Images</span></label>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                className="hidden"
                accept="image/jpeg,image/png,image/webp"
                multiple={!editingPhoto}
              />
              <div
                className="relative border-2 border-dashed border-accent/30 rounded-lg p-2 cursor-pointer hover:border-accent/50 transition-colors"
                style={{ minHeight: '160px' }}
                onClick={() => fileInputRef.current?.click()}
              >
                {photos.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2">
                    {photos.map((p, idx) => (
                      <div key={idx} className="relative" onClick={e => e.stopPropagation()}>
                        <img
                          src={p.preview || p.imageUrl}
                          alt="Photo preview"
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs absolute top-1 right-1"
                          onClick={e => { e.stopPropagation(); setEditingIndex(idx); }}
                        >
                          <Edit className="w-5 h-5 rounded-md text-gray-950 bg-white" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs absolute top-1 left-1"
                          onClick={e => { e.stopPropagation(); setPhotos(prev => prev.filter((_, i) => i !== idx)); }}
                        >
                          <Trash className="w-5 h-5 rounded-md text-red-500 bg-white" />
                        </button>
                        {editingIndex === idx && (
                          <div
                            className="absolute inset-0 bg-base-300/90 backdrop-blur-sm p-2 rounded-lg flex flex-col"
                            onClick={e => e.stopPropagation()}
                          >
                            <label className="text-xs mb-1">Caption</label>
                            <textarea
                              value={p.caption}
                              onChange={e => handlePhotoChange(idx, 'caption', e.target.value)}
                              className="textarea textarea-bordered textarea-xs mb-2"
                              rows={2}
                              onClick={e => e.stopPropagation()}
                            />
                            <label className="text-xs mb-1">Date</label>
                            <input
                              type="date"
                              value={p.date}
                              onChange={e => handlePhotoChange(idx, 'date', e.target.value)}
                              className="input input-bordered input-xs mb-2"
                              onClick={e => e.stopPropagation()}
                            />
                            <button type="button" className="btn btn-xs self-end" onClick={e => { e.stopPropagation(); setEditingIndex(null); }}>Done</button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <Camera className="w-6 h-6 opacity-40" />
                    <span className="text-xs mt-2">Click to upload</span>
                  </div>
                )}
              </div>
            </div>

            <div className="card-actions justify-end mt-6 pt-4 border-t border-base-content/10">
              <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting ? <span className="loading loading-spinner loading-sm" /> : 'Save'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddPhoto;
