'use client';

import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { uploadMedia } from '@/utils/uploadMedia';

export const AddVideo = ({ isOpen, onClose, editingVideo, onVideoAdded, videoEvents = [] }) => {
  const fileInputRef = useRef(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    date: new Date().toISOString().split('T')[0],
    videoUrl: '',
    youtubeUrl: '',
    file: null,
    preview: '',
    event: '',
  });

  const toYouTubeEmbedUrl = (raw) => {
    if (!raw) return '';
    try {
      const url = new URL(raw.trim());
      const host = url.hostname.replace(/^www\./, '');
      let id = '';
      if (host === 'youtu.be') {
        id = url.pathname.slice(1);
      } else if (host === 'youtube.com' || host === 'm.youtube.com') {
        if (url.pathname.startsWith('/watch')) id = url.searchParams.get('v') || '';
        else if (url.pathname.startsWith('/embed/')) id = url.pathname.split('/').pop();
        else if (url.pathname.startsWith('/shorts/')) id = url.pathname.split('/').pop();
      }
      if (!/^[\w-]{6,}$/.test(id)) return '';
      const start = url.searchParams.get('t') || url.searchParams.get('start') || '';
      const startParam = start && /^\d+s?$/.test(start) ? `?start=${parseInt(start, 10)}` : '';
      return `https://www.youtube.com/embed/${id}${startParam}`;
    } catch { return ''; }
  };

  useEffect(() => {
    if (editingVideo) {
      setFormData({
        title: editingVideo.title || '',
        date: editingVideo.date ? new Date(editingVideo.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        videoUrl: editingVideo.videoUrl || '',
        youtubeUrl: toYouTubeEmbedUrl(editingVideo.youtubeUrl || '') || (editingVideo.youtubeUrl || ''),
        file: null,
        preview: editingVideo.videoUrl || '',
        event: editingVideo.event?._id || editingVideo.event || '',
      });
    } else {
      setFormData({ title: '', date: new Date().toISOString().split('T')[0], videoUrl: '', youtubeUrl: '', file: null, preview: '', event: '' });
    }
  }, [editingVideo]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'youtubeUrl') {
      const embed = toYouTubeEmbedUrl(value);
      setFormData(prev => ({ ...prev, youtubeUrl: embed || value, videoUrl: embed ? '' : prev.videoUrl, file: embed ? null : prev.file, preview: embed ? '' : prev.preview }));
      return;
    }
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleVideoSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFormData(prev => ({ ...prev, file, preview: URL.createObjectURL(file), videoUrl: '', youtubeUrl: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const hasR2 = !!formData.videoUrl || !!formData.file;
    const ytEmbed = toYouTubeEmbedUrl(formData.youtubeUrl);
    const hasYT = !!ytEmbed;
    if (!hasR2 && !hasYT) { toast.error('Provide a video file or a valid YouTube URL'); return; }

    setIsSubmitting(true);
    try {
      let videoUrl = formData.videoUrl;
      if (formData.file) {
        const result = await uploadMedia(formData.file, { bucketName: 'media', folderPath: 'gallery/videos' });
        if (!result.success) throw new Error(result.error);
        videoUrl = result.url;
      }
      const payload = {
        title: formData.title?.trim(),
        date: formData.date,
        videoUrl: hasR2 ? videoUrl : '',
        youtubeUrl: hasYT ? ytEmbed : '',
        event: formData.event || null,
      };
      const endpoint = editingVideo ? `/api/videos/${editingVideo._id || editingVideo.id}` : '/api/videos';
      const method = editingVideo ? 'PUT' : 'POST';
      const res = await fetch(endpoint, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error(editingVideo ? 'Failed to update video' : 'Failed to create video');
      onVideoAdded?.();
      onClose?.();
    } catch (error) {
      toast.error(error.message || 'Failed to save video');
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
              <h3 className="text-xl font-bold">{editingVideo ? 'Edit Video' : 'Add Video'}</h3>
              <button type="button" onClick={onClose} className="btn btn-sm btn-circle btn-ghost">✕</button>
            </div>

            {/* Event selector */}
            <div className="form-control">
              <label className="label py-1"><span className="label-text text-sm">Assign to Event (optional)</span></label>
              <select
                className="select select-bordered"
                name="event"
                value={formData.event}
                onChange={handleChange}
              >
                <option value="">— No Event / Unassigned —</option>
                {videoEvents.map(ev => (
                  <option key={ev._id} value={ev._id}>{ev.name}</option>
                ))}
              </select>
            </div>

            <div className="form-control w-full">
              <label className="label py-1"><span className="label-text text-sm">Upload Video (R2)</span></label>
              <input type="file" ref={fileInputRef} onChange={handleVideoSelect} className="file-input file-input-bordered w-full" accept="video/*" />
              {(formData.preview || formData.videoUrl) && (
                <video src={formData.preview || formData.videoUrl} controls className="mt-2 rounded" />
              )}
            </div>

            <div className="form-control">
              <label className="label py-1"><span className="label-text text-sm">or YouTube URL (watch / youtu.be)</span></label>
              <input name="youtubeUrl" value={formData.youtubeUrl} onChange={handleChange} placeholder="Paste YouTube URL" className="input input-bordered" />
              {toYouTubeEmbedUrl(formData.youtubeUrl) && !formData.videoUrl && (
                <div className="mt-2 rounded overflow-hidden aspect-video">
                  <iframe className="w-full h-full" src={toYouTubeEmbedUrl(formData.youtubeUrl)} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen title="YouTube preview" />
                </div>
              )}
            </div>

            <div className="form-control">
              <label className="label py-1"><span className="label-text text-sm">Title</span></label>
              <input name="title" value={formData.title} onChange={handleChange} className="input input-bordered" />
            </div>
            <div className="form-control">
              <label className="label py-1"><span className="label-text text-sm">Date</span></label>
              <input type="date" name="date" value={formData.date} onChange={handleChange} className="input input-bordered" />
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

export default AddVideo;