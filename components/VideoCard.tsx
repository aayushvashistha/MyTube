import React from 'react';
import { Link } from 'react-router-dom';
import type { Video } from '../types';

interface VideoCardProps {
  video: Video;
}

const VideoCard: React.FC<VideoCardProps> = ({ video }) => {
  return (
    <div className="group">
      <Link to={`/video/${video.id}`}>
        <div className="aspect-w-16 aspect-h-9 w-full bg-gray-700 rounded-lg overflow-hidden">
           <img
             src={video.thumbnailUrl}
             alt={video.title}
             className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
             loading="lazy"
            />
        </div>
      </Link>
      <div className="mt-3 flex items-start space-x-3">
        <Link to={`/profile/${video.userId}`}>
          <img
            className="h-9 w-9 rounded-full"
            src={video.userPhotoURL || `https://picsum.photos/seed/${video.userId}/36`}
            alt={video.userName}
          />
        </Link>
        <div className="flex-1">
          <Link to={`/video/${video.id}`} className="block">
            <h3 className="text-md font-medium text-gray-100 group-hover:text-indigo-400 truncate">
              {video.title}
            </h3>
          </Link>
          <Link to={`/profile/${video.userId}`}>
            <p className="mt-1 text-sm text-gray-400 group-hover:text-gray-300">
              {video.userName}
            </p>
          </Link>
           <p className="mt-1 text-xs text-gray-500">
            {video.likeCount} likes &bull; {video.createdAt?.toDate().toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;