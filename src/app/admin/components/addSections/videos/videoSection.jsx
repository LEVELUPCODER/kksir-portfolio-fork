'use client';

import { Video as VideoIcon, CalendarDays, Pencil, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { useVideos } from './useVideos';
import { useVideoEvents } from './useVideoEvents';
import { AddVideo } from './addVideo';
import { VideoList } from './videoList';
import { VideoEditModal } from './videoEditModal';
import { AddVideoEvent } from './AddVideoEvent';
import { Toaster } from 'react-hot-toast';

export const VideoSection = () => {
  const [activeTab, setActiveTab] = useState('videos');

  const {
    videosList, isLoading, error, editingVideo,
    isAddModalOpen, isEditModalOpen,
    handleEditVideo, handleDeleteVideo, deletingId,
    handleVideoAdded, handleVideoUpdated,
    getVideosList, openAddModal, closeAddModal, closeEditModal,
  } = useVideos();

  const {
    eventsList, isLoading: eventsLoading,
    isAddModalOpen: isEventModalOpen, editingEvent,
    setIsAddModalOpen: setEventModalOpen, setEditingEvent,
    handleDelete: handleDeleteEvent, deletingId: deletingEventId,
    fetchEvents,
  } = useVideoEvents();

  return (
    <section>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <VideoIcon className="w-6 h-6" />
          Video Gallery
        </h2>
        <div className="flex gap-2">
          {activeTab === 'videos' && (
            <button className="btn btn-primary btn-sm" onClick={openAddModal}>Add Video</button>
          )}
          {activeTab === 'events' && (
            <button className="btn btn-primary btn-sm" onClick={() => { setEditingEvent(null); setEventModalOpen(true); }}>
              New Event
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs tabs-boxed mb-6">
        <button className={`tab ${activeTab === 'videos' ? 'tab-active' : ''}`} onClick={() => setActiveTab('videos')}>
          Videos
        </button>
        <button className={`tab ${activeTab === 'events' ? 'tab-active' : ''}`} onClick={() => setActiveTab('events')}>
          <CalendarDays className="w-4 h-4 mr-1" /> Events ({eventsList.length})
        </button>
      </div>

      {/* Videos tab */}
      {activeTab === 'videos' && (
        isLoading ? (
          <div className="text-center py-8"><span className="loading loading-spinner loading-lg" /></div>
        ) : error ? (
          <div className="text-center py-8"><p className="text-error">{error}</p><button onClick={getVideosList} className="btn btn-link mt-2">Try again</button></div>
        ) : (
          <VideoList videosList={videosList} onEdit={handleEditVideo} onDelete={handleDeleteVideo} deletingId={deletingId} />
        )
      )}

      {/* Events tab */}
      {activeTab === 'events' && (
        eventsLoading ? (
          <div className="text-center py-8"><span className="loading loading-spinner loading-lg" /></div>
        ) : eventsList.length === 0 ? (
          <p className="text-center py-8 text-base-content/60">No video events yet. Create one to start grouping videos.</p>
        ) : (
          <div className="space-y-3">
            {eventsList.map(ev => (
              <div key={ev._id} className="card bg-base-200 shadow">
                <div className="card-body p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">{ev.name}</h3>
                      {ev.description && <p className="text-sm text-base-content/70 mt-1">{ev.description}</p>}
                      {(ev.startDate || ev.endDate) && (
                        <p className="text-xs text-base-content/50 mt-1">
                          {ev.startDate ? new Date(ev.startDate).toLocaleDateString() : '?'}
                          {ev.endDate && ev.endDate !== ev.startDate ? ` → ${new Date(ev.endDate).toLocaleDateString()}` : ''}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button className="btn btn-sm btn-ghost" onClick={() => { setEditingEvent(ev); setEventModalOpen(true); }}>
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button className="btn btn-sm btn-ghost text-error" onClick={() => handleDeleteEvent(ev._id)} disabled={deletingEventId === ev._id}>
                        {deletingEventId === ev._id ? <span className="loading loading-spinner loading-xs" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Modals */}
      {isAddModalOpen && (
        <AddVideo isOpen={isAddModalOpen} onClose={closeAddModal} onVideoAdded={handleVideoAdded} videoEvents={eventsList} />
      )}
      <VideoEditModal
        isOpen={isEditModalOpen}
        onClose={closeEditModal}
        video={editingVideo}
        onVideoUpdated={handleVideoUpdated}
        videoEvents={eventsList}
      />
      <AddVideoEvent
        isOpen={isEventModalOpen}
        onClose={() => { setEventModalOpen(false); setEditingEvent(null); }}
        editingEvent={editingEvent}
        onSaved={fetchEvents}
      />

      <Toaster position="bottom-right" />
    </section>
  );
};

export default VideoSection;