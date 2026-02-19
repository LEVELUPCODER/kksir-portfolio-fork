'use client';
// src/app/admin/components/addSections/photos/AddPhotoEvent.jsx
import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

export const AddPhotoEvent = ({ isOpen, onClose, editingEvent, onSaved }) => {
  const [form, setForm] = useState({ name: '', description: '', startDate: '', endDate: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingEvent) {
      setForm({
        name: editingEvent.name || '',
        description: editingEvent.description || '',
        startDate: editingEvent.startDate ? new Date(editingEvent.startDate).toISOString().split('T')[0] : '',
        endDate: editingEvent.endDate ? new Date(editingEvent.endDate).toISOString().split('T')[0] : '',
      });
    } else {
      setForm({ name: '', description: '', startDate: '', endDate: '' });
    }
  }, [editingEvent]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Event name is required'); return; }
    setIsSubmitting(true);
    try {
      const url = editingEvent ? `/api/photo-events/${editingEvent._id}` : '/api/photo-events';
      const method = editingEvent ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Failed to save');
      toast.success(editingEvent ? 'Event updated!' : 'Event created!');
      onSaved?.();
      onClose?.();
    } catch {
      toast.error('Failed to save event');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="card bg-base-300 shadow-2xl w-full max-w-lg mx-4">
        <div className="card-body p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">{editingEvent ? 'Edit Photo Event' : 'New Photo Event'}</h3>
            <button type="button" className="btn btn-sm btn-circle btn-ghost" onClick={onClose}>✕</button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-control">
              <label className="label"><span className="label-text">Event Name *</span></label>
              <input
                className="input input-bordered"
                value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Annual Conference 2024"
              />
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text">Description</span></label>
              <textarea
                className="textarea textarea-bordered"
                rows={3}
                value={form.description}
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                placeholder="Brief description of the event..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label"><span className="label-text">Start Date</span></label>
                <input type="date" className="input input-bordered" value={form.startDate}
                  onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))} />
              </div>
              <div className="form-control">
                <label className="label"><span className="label-text">End Date</span></label>
                <input type="date" className="input input-bordered" value={form.endDate}
                  onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))} />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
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

export default AddPhotoEvent;