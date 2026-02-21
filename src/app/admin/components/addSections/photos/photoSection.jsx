'use client';

import { Images, CalendarDays, Pencil, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { usePhotos } from './usePhotos';
import { usePhotoEvents } from './usePhotoEvents';
import { AddPhoto } from './addPhoto';
import { PhotoList } from './photoList';
import { PhotoEditModal } from './photoEditModal';
import { AddPhotoEvent } from './addPhotoEvent';
import { Toaster } from 'react-hot-toast';

export const PhotoSection = () => {
  const [activeTab, setActiveTab] = useState('photos'); // 'photos' | 'events'

  const {
    photosList, isLoading, error, editingPhoto,
    isAddModalOpen, isEditModalOpen,
    handleEditPhoto, handleDeletePhoto, deletingId,
    handlePhotoAdded, handlePhotoUpdated,
    getPhotosList, openAddModal, closeAddModal, closeEditModal,
  } = usePhotos();

  const {
    eventsList, isLoading: eventsLoading,
    isAddModalOpen: isEventModalOpen, editingEvent,
    setIsAddModalOpen: setEventModalOpen, setEditingEvent,
    handleDelete: handleDeleteEvent, deletingId: deletingEventId,
    fetchEvents,
  } = usePhotoEvents();

  return (
    <section>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <Images className="w-6 h-6" />
          Photo Gallery
        </h2>
        <div className="flex gap-2">
          {activeTab === 'photos' && (
            <button className="btn btn-primary btn-sm" onClick={openAddModal}>Add Photos</button>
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
        <button className={`tab ${activeTab === 'photos' ? 'tab-active' : ''}`} onClick={() => setActiveTab('photos')}>
          Photos
        </button>
        <button className={`tab ${activeTab === 'events' ? 'tab-active' : ''}`} onClick={() => setActiveTab('events')}>
          <CalendarDays className="w-4 h-4 mr-1" /> Events ({eventsList.length})
        </button>
      </div>

      {/* Photos tab */}
      {activeTab === 'photos' && (
        isLoading ? (
          <div className="text-center py-8"><span className="loading loading-spinner loading-lg" /></div>
        ) : error ? (
          <div className="text-center py-8"><p className="text-error">{error}</p><button onClick={getPhotosList} className="btn btn-link mt-2">Try again</button></div>
        ) : (
          <PhotoList photosList={photosList} onEdit={handleEditPhoto} onDelete={handleDeletePhoto} deletingId={deletingId} />
        )
      )}

      {/* Events tab */}
      {activeTab === 'events' && (
        eventsLoading ? (
          <div className="text-center py-8"><span className="loading loading-spinner loading-lg" /></div>
        ) : eventsList.length === 0 ? (
          <p className="text-center py-8 text-base-content/60">No photo events yet. Create one to start grouping photos.</p>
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
                      <button
                        className="btn btn-sm btn-ghost"
                        onClick={() => { setEditingEvent(ev); setEventModalOpen(true); }}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        className="btn btn-sm btn-ghost text-error"
                        onClick={() => handleDeleteEvent(ev._id)}
                        disabled={deletingEventId === ev._id}
                      >
                        {deletingEventId === ev._id
                          ? <span className="loading loading-spinner loading-xs" />
                          : <Trash2 className="w-4 h-4" />}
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
        <AddPhoto
          isOpen={isAddModalOpen}
          onClose={closeAddModal}
          onPhotoAdded={handlePhotoAdded}
          photoEvents={eventsList}
        />
      )}
      <PhotoEditModal
        isOpen={isEditModalOpen}
        onClose={closeEditModal}
        photo={editingPhoto}
        onPhotoUpdated={handlePhotoUpdated}
        photoEvents={eventsList}
      />
      <AddPhotoEvent
        isOpen={isEventModalOpen}
        onClose={() => { setEventModalOpen(false); setEditingEvent(null); }}
        editingEvent={editingEvent}
        onSaved={fetchEvents}
      />

      <Toaster position="bottom-right" />
    </section>
  );
};

export default PhotoSection;