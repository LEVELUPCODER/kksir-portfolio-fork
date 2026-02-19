'use client';
// src/app/admin/components/addSections/photos/usePhotoEvents.js
import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

export const usePhotoEvents = () => {
  const [eventsList, setEventsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchEvents = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/photo-events');
      if (!res.ok) throw new Error('Failed');
      setEventsList(await res.json());
    } catch {
      toast.error('Failed to fetch photo events');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchEvents(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this event? Photos will be unlinked but not deleted.')) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/photo-events/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed');
      toast.success('Event deleted');
      fetchEvents();
    } catch {
      toast.error('Failed to delete event');
    } finally {
      setDeletingId(null);
    }
  };

  return {
    eventsList, isLoading, isAddModalOpen, editingEvent, deletingId,
    setIsAddModalOpen, setEditingEvent,
    handleDelete, fetchEvents,
  };
};