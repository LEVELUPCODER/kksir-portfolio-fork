'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

export const useVideoEvents = () => {
  const [eventsList, setEventsList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchEvents = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/video-events');
      if (!res.ok) throw new Error('Failed');
      setEventsList(await res.json());
    } catch {
      toast.error('Failed to fetch video events');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchEvents(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this event? Videos will be unlinked but not deleted.')) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/video-events/${id}`, { method: 'DELETE' });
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