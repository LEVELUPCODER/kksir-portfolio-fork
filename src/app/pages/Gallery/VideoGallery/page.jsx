"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, CalendarDays } from "lucide-react";
import { useUser } from "../../../Provider";
import { trackVideoPlay } from "@/hooks/useAnalytics";

const VideoGalleryPage = () => {
  const { userData } = useUser();

  const allVideos = [...(userData?.videos || [])].sort(
    (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
  );
  const events = userData?.videoEvents || [];

  // Group videos by event
  const grouped = (() => {
    const map = new Map();
    const unassigned = [];

    for (const video of allVideos) {
      const eventId = video.event?._id || video.event;
      if (eventId) {
        if (!map.has(eventId)) {
          const ev = events.find(e => e._id === eventId) || video.event;
          map.set(eventId, { event: ev, videos: [] });
        }
        map.get(eventId).videos.push(video);
      } else {
        unassigned.push(video);
      }
    }

    const result = Array.from(map.values());
    result.sort((a, b) => new Date(b.event?.startDate || 0) - new Date(a.event?.startDate || 0));
    if (unassigned.length) result.push({ event: null, videos: unassigned });
    return result;
  })();

  // per-group "load more" state
  const [visibleMap, setVisibleMap] = useState({});
  const INITIAL = 6;

  const getVisible = (key) => visibleMap[key] ?? INITIAL;
  const loadMore = (key) => setVisibleMap(prev => ({ ...prev, [key]: (prev[key] ?? INITIAL) + 6 }));

  const formatDateRange = (ev) => {
    if (!ev) return '';
    const s = ev.startDate ? new Date(ev.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
    const e = ev.endDate ? new Date(ev.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
    if (s && e && s !== e) return `${s} – ${e}`;
    return s || e;
  };

  const toEmbed = (url) => {
    if (!url) return '';
    // already embed
    if (url.includes('/embed/')) return url;
    return url.replace('watch?v=', 'embed/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 text-[#223843]">
      <main className="container mx-auto px-6 py-10 max-w-6xl">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
          <Link href="/" className="hover:text-[#0284C7] transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-[#0284C7] font-medium">Video Gallery</span>
        </nav>

        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-3xl lg:text-4xl font-bold text-black mb-2">Video Gallery</h1>
          <div className="h-[3px] w-16 sm:w-20 md:w-24 lg:w-28 bg-[#0284C7] rounded-full"></div>
          <p className="text-gray-600 mt-4">Collection of talks and lectures.</p>
        </div>

        {/* Grouped sections */}
        <div className="space-y-14">
          {grouped.map((group) => {
            const key = group.event?._id || 'unassigned';
            const visible = getVisible(key);
            const displayed = group.videos.slice(0, visible);
            const hasMore = group.videos.length > visible;

            return (
              <div key={key}>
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
                    <h2 className="text-lg font-semibold text-gray-500">Other Videos</h2>
                    <div className="h-[2px] w-full bg-gray-200 rounded mt-2" />
                  </div>
                ) : null}

                {/* Video grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {displayed.map((video, index) => (
                    <div
                      key={video._id || index}
                      className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
                    >
                      <div className="aspect-video bg-black">
                        {video.youtubeUrl ? (
                          <iframe
                            src={toEmbed(video.youtubeUrl)}
                            className="w-full h-full"
                            allowFullScreen
                            onLoad={() => trackVideoPlay(video._id, video.title)}
                          />
                        ) : (
                          <video
                            src={video.videoUrl}
                            controls
                            className="w-full h-full"
                            onPlay={() => trackVideoPlay(video._id, video.title)}
                          />
                        )}
                      </div>
                      {video.title && (
                        <div className="p-4">
                          <h3 className="text-base font-semibold text-[#064A6E]">{video.title}</h3>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {hasMore && (
                  <div className="flex justify-center mt-6">
                    <button onClick={() => loadMore(key)} className="btn btn-primary">
                      Load More
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {allVideos.length === 0 && (
          <p className="text-center text-gray-500 py-20">No videos available.</p>
        )}
      </main>
    </div>
  );
};

export default VideoGalleryPage;