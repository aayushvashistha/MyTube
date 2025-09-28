import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchVideos } from '../services/firebaseService';
import type { Video } from '../types';
import VideoCard from '../components/VideoCard';
import Spinner from '../components/Spinner';

const Search: React.FC = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q');
  
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const performSearch = async () => {
      if (!query) {
        setVideos([]);
        return;
      }
      
      try {
        setLoading(true);
        setError(null);
        const results = await searchVideos(query);
        setVideos(results);
      } catch (err) {
        setError('Failed to perform search. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    performSearch();
  }, [query]);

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
      <h1 className="text-3xl font-bold mb-6 text-white">
        Search Results for: <span className="text-indigo-400">"{query}"</span>
      </h1>
      {videos.length === 0 && !loading ? (
        <p className="text-gray-400">No videos found matching your search.</p>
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

export default Search;
