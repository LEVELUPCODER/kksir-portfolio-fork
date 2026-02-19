"use client";

import { useState } from "react";
import Link from "next/link";
import { X, ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { useUser } from "../../../Provider";
import { trackPhotoView } from "@/hooks/useAnalytics";

const PhotoGalleryPage = () => {
  const { userData } = useUser();

  const allPhotos = [...(userData?.photos || [])].sort(
    (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
  );
  const events = userData?.photoEvents || [];

  const grouped = (() => {
    const map = new Map(); // eventId → {event, photos}
    const unassigned = [];

    for (const photo of allPhotos) {
      const eventId = photo.event?._id || photo.event;
      if (eventId) {
        if (!map.has(eventId)) {
          // find event details from photoEvents list
          const ev = events.find(e => e._id === eventId) || photo.event;
          map.set(eventId, { event: ev, photos: [] });
        }
        map.get(eventId).photos.push(photo);
      } else {
        unassigned.push(photo);
      }
    }

    const result = Array.from(map.values());
    // sort groups by event startDate desc
    result.sort((a, b) => new Date(b.event?.startDate || 0) - new Date(a.event?.startDate || 0));
    if (unassigned.length) result.push({ event: null, photos: unassigned });
    return result;
  })();

  // Lightbox state — flat index into allPhotos
  const [currentIndex, setCurrentIndex] = useState(null);

  const openModal = (photo) => {
    const idx = allPhotos.findIndex(p => p._id === photo._id);
    setCurrentIndex(idx);
    trackPhotoView(photo._id, photo.caption || 'Photo');
  };

  const closeModal = () => setCurrentIndex(null);

  const showPrev = (e) => {
    e.stopPropagation();
    const newIdx = (currentIndex + allPhotos.length - 1) % allPhotos.length;
    setCurrentIndex(newIdx);
    trackPhotoView(allPhotos[newIdx]._id, allPhotos[newIdx].caption || 'Photo');
  };

  const showNext = (e) => {
    e.stopPropagation();
    const newIdx = (currentIndex + 1) % allPhotos.length;
    setCurrentIndex(newIdx);
    trackPhotoView(allPhotos[newIdx]._id, allPhotos[newIdx].caption || 'Photo');
  };

  const formatDateRange = (ev) => {
    if (!ev) return '';
    const s = ev.startDate ? new Date(ev.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
    const e = ev.endDate ? new Date(ev.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
    if (s && e && s !== e) return `${s} – ${e}`;
    return s || e;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 text-[#223843]">
      <main className="container mx-auto px-6 py-10 max-w-6xl">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
          <Link href="/" className="hover:text-[#0284C7] transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-[#0284C7] font-medium">Photo Gallery</span>
        </nav>

        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-3xl lg:text-4xl font-bold text-black mb-2">Photo Gallery</h1>
          <div className="h-[3px] w-16 sm:w-20 md:w-24 lg:w-28 bg-[#0284C7] rounded-full"></div>
          <p className="text-gray-600 mt-4">A glimpse into various moments and events.</p>
        </div>

        {/* Grouped sections */}
        <div className="space-y-12">
          {grouped.map((group, gi) => (
            <div key={group.event?._id || 'unassigned'}>
              {/* Event header */}
              {group.event ? (
                <div className="mb-5">
                  <div className="flex items-center gap-2 mb-1">
                    <CalendarDays className="w-5 h-5 text-[#0284C7]" />
                    <h2 className="text-xl font-bold text-[#064A6E]">{group.event.name}</h2>
                  </div>
                  {formatDateRange(group.event) && (
                    <p className="text-sm text-gray-500 ml-7">{formatDateRange(group.event)}</p>
                  )}
                  {group.event.description && (
                    <p className="text-sm text-gray-600 mt-1 ml-7">{group.event.description}</p>
                  )}
                  <div className="h-[2px] w-full bg-[#0284C7]/20 rounded mt-3" />
                </div>
              ) : grouped.length > 1 ? (
                <div className="mb-5">
                  <h2 className="text-lg font-semibold text-gray-500">Other Photos</h2>
                  <div className="h-[2px] w-full bg-gray-200 rounded mt-2" />
                </div>
              ) : null}

              {/* Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {group.photos.map((photo, index) => (
                  <div
                    key={photo._id || index}
                    className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer border border-gray-100"
                    onClick={() => openModal(photo)}
                  >
                    <img
                      src={photo.imageUrl}
                      alt={photo.caption || `Photo ${index + 1}`}
                      className="w-full h-48 object-cover"
                      loading="lazy"
                    />
                    {photo.caption && (
                      <div className="px-3 py-2">
                        <p className="text-xs text-gray-500 line-clamp-2">{photo.caption}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {allPhotos.length === 0 && (
          <p className="text-center text-gray-500 py-20">No photos available.</p>
        )}
      </main>

      {/* Lightbox */}
      {currentIndex !== null && (
        <div className="fixed inset-0 bg-black/80 flex flex-col z-50 p-4" onClick={closeModal}>
          <button onClick={closeModal} className="absolute top-4 right-4 text-white p-2 z-10">
            <X size={28} />
          </button>
          <div className="h-16 flex items-center justify-center mb-4">
            {allPhotos[currentIndex].caption && (
              <div className="bg-black/60 text-white px-6 py-3 text-center rounded max-w-4xl">
                {allPhotos[currentIndex].caption}
              </div>
            )}
          </div>
          <div className="relative flex-1 flex items-center justify-center w-full overflow-hidden">
            <button onClick={showPrev} className="absolute left-4 text-white p-2 z-10 hover:bg-black/30 rounded-full transition-colors">
              <ChevronLeft size={32} />
            </button>
            <img
              src={allPhotos[currentIndex].imageUrl}
              alt={allPhotos[currentIndex].caption || ''}
              className="max-h-[calc(100vh-200px)] max-w-[calc(100vw-100px)] object-contain rounded"
            />
            <button onClick={showNext} className="absolute right-4 text-white p-2 z-10 hover:bg-black/30 rounded-full transition-colors">
              <ChevronRight size={32} />
            </button>
          </div>
          <div className="h-20 flex items-center justify-center mt-4">
            <div className="flex justify-center overflow-x-auto gap-2 max-w-full px-4">
              {allPhotos.map((p, idx) => (
                <img
                  key={idx}
                  src={p.imageUrl}
                  onClick={e => { e.stopPropagation(); setCurrentIndex(idx); trackPhotoView(p._id, p.caption || `Photo ${idx + 1}`); }}
                  className={`h-16 w-16 object-cover rounded cursor-pointer flex-shrink-0 transition-all ${idx === currentIndex ? 'ring-2 ring-white scale-105' : 'hover:scale-105'}`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhotoGalleryPage;