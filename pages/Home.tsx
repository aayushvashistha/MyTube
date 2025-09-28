
import React, { useState, useEffect } from 'react';
import { getVideos } from '../services/firebaseService';
import type { Video } from '../types';
import VideoCard from '../components/VideoCard';
import Spinner from '../components/Spinner';

const Home: React.FC = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);
        const videoList = await getVideos();
        setVideos(videoList);
      } catch (err) {
        setError('Failed to fetch videos. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchVideos();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return <p className="text-center text-red-400">{error}</p>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6 text-white">Recommended</h1>
      {videos.length === 0 ? (
        <p className="text-gray-400">No videos have been uploaded yet. Be the first!</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
