import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchCreator, fetchVideos, getViewerId } from '../lib/api';
import { Navbar } from '../components/viewer/Navbar';
import { ScrollHeroReveal } from '../components/viewer/ScrollHeroReveal';
import { VideoSeriesGrid } from '../components/viewer/VideoSeriesGrid';
import { VideoPlayerModal } from '../components/viewer/VideoPlayerModal';
import { PaymentModal } from '../components/viewer/PaymentModal';
import { Footer } from '../components/viewer/Footer';

export default function ViewerPage({ onNavigateAdmin }) {
  const [creator, setCreator] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [playerState, setPlayerState] = useState(null); // { video, mode: 'demo' | 'full' }
  const [paymentVideo, setPaymentVideo] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setError('');
      const viewerId = getViewerId();
      const [creatorData, videosData] = await Promise.all([
        fetchCreator(),
        fetchVideos(viewerId),
      ]);
      setCreator(creatorData);
      setVideos(videosData);
    } catch (err) {
      setError(err.message || 'Unable to load creator and video stacks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const unlockedCount = useMemo(
    () => videos.filter((v) => !v.isPaid || v.hasAccess || v.purchased).length,
    [videos]
  );

  const stackCount = useMemo(() => {
    const names = new Set(
      videos.map((v) => String(v.category || v.seriesTag || 'Wellness').trim().toLowerCase())
    );
    return names.size || creator?.categories?.length || 4;
  }, [videos, creator]);

  const featuredDemoVideo = useMemo(
    () =>
      videos.find((v) => v.isPaid && v.hasDemo) ||
      videos.find((v) => v.hasDemo) ||
      null,
    [videos]
  );

  const handleExploreSeries = () => {
    const el = document.getElementById('series');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleWatchDemo = (video) => {
    setPlayerState({ video, mode: 'demo' });
  };

  const handleWatchFull = (video) => {
    if (video.isPaid && !video.hasAccess && !video.purchased) {
      setPaymentVideo(video);
      return;
    }
    setPlayerState({ video, mode: 'full' });
  };

  const handleSwitchToUnlock = (video) => {
    setPlayerState(null);
    setPaymentVideo(video);
  };

  const handlePurchased = (result) => {
    const updatedVideo = result?.video;
    if (updatedVideo?.id) {
      setVideos((prev) =>
        prev.map((v) => (v.id === updatedVideo.id ? { ...v, ...updatedVideo } : v))
      );
    }
    loadData();
  };

  const handleWatchUnlocked = (video) => {
    setPaymentVideo(null);
    setPlayerState({ video: { ...video, hasAccess: true, purchased: true }, mode: 'full' });
  };

  return (
    <div className="min-h-screen bg-[#F7FAF7] text-[#11221B]">
      <Navbar
        creatorName={creator?.displayName || creator?.name || 'Siva Gandhamsetty'}
        unlockedCount={unlockedCount}
        onNavigateAdmin={onNavigateAdmin}
      />

      <main>
        <ScrollHeroReveal
          creator={creator}
          videoCount={videos.length}
          stackCount={stackCount}
          onExploreSeries={handleExploreSeries}
          onWatchFeaturedDemo={
            featuredDemoVideo ? () => handleWatchDemo(featuredDemoVideo) : undefined
          }
        />

        <VideoSeriesGrid
          videos={videos}
          categories={creator?.categories || []}
          loading={loading}
          error={error}
          onWatchDemo={handleWatchDemo}
          onWatchFull={handleWatchFull}
          onUnlockClick={(video) => setPaymentVideo(video)}
        />
      </main>

      <Footer creator={creator} onNavigateAdmin={onNavigateAdmin} />

      <VideoPlayerModal
        video={playerState?.video || null}
        mode={playerState?.mode || 'demo'}
        onClose={() => setPlayerState(null)}
        onSwitchToUnlock={handleSwitchToUnlock}
      />

      <PaymentModal
        video={paymentVideo}
        onClose={() => setPaymentVideo(null)}
        onPurchased={handlePurchased}
        onWatchUnlocked={handleWatchUnlocked}
      />
    </div>
  );
}
