import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getVideoById, likeVideo, postComment, getComments, getUserProfile, subscribeToUser, unsubscribeFromUser } from '../services/firebaseService';
import type { Video as VideoType, Comment as CommentType, UserProfile } from '../types';
import { useAuth } from '../hooks/useAuth';
import Spinner from '../components/Spinner';
import Comment from '../components/Comment';

const Video: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  
  const [video, setVideo] = useState<VideoType | null>(null);
  const [uploader, setUploader] = useState<UserProfile | null>(null);
  const [comments, setComments] = useState<CommentType[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const hasLiked = video?.likes.includes(user?.uid ?? '');
  const isSubscribed = uploader?.subscribers?.includes(user?.uid ?? '');
  const isOwnVideo = user?.uid === video?.userId;

  const fetchVideoData = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      const videoData = await getVideoById(id);
      setVideo(videoData);

      if (videoData) {
        const [uploaderData, commentsData] = await Promise.all([
            getUserProfile(videoData.userId),
            getComments(id)
        ]);
        setUploader(uploaderData);
        setComments(commentsData);
      }
    } catch (err) {
      setError('Failed to load video.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchVideoData();
  }, [fetchVideoData]);

  const handleLike = async () => {
    if (!user || !id) return;
    try {
      await likeVideo(id, user.uid);
      // Optimistically update UI
      setVideo(prev => {
        if (!prev) return null;
        const newLikes = hasLiked
          ? prev.likes.filter(uid => uid !== user.uid)
          : [...prev.likes, user.uid];
        return { ...prev, likes: newLikes, likeCount: newLikes.length };
      });
    } catch (err) {
      console.error('Failed to like video:', err);
    }
  };

  const handleSubscribe = async () => {
    if (!user || !video || isOwnVideo) return;
    try {
        if (isSubscribed) {
            await unsubscribeFromUser(user.uid, video.userId);
        } else {
            await subscribeToUser(user.uid, video.userId);
        }
        // Refetch uploader profile to update subscriber count and button state
        const updatedUploader = await getUserProfile(video.userId);
        setUploader(updatedUploader);
    } catch(err) {
        console.error("Failed to update subscription", err);
        setError("Could not update subscription. Please try again.");
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id || !newComment.trim()) return;
    
    try {
      await postComment(id, newComment, user);
      setNewComment('');
      // Refetch comments to show the new one
      const commentsData = await getComments(id);
      setComments(commentsData);
    } catch (err) {
      console.error('Failed to post comment:', err);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner /></div>;
  if (error) return <p className="text-center text-red-400">{error}</p>;
  if (!video) return <p className="text-center text-gray-400">Video not found.</p>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="aspect-w-16 aspect-h-9 bg-black rounded-lg overflow-hidden">
        <video src={video.videoUrl} controls autoPlay className="w-full h-full" />
      </div>

      <div className="py-4">
        <h1 className="text-2xl font-bold">{video.title}</h1>
        <div className="flex items-center justify-between mt-2 text-gray-400">
            <p>{video.likeCount} likes &bull; {video.createdAt.toDate().toLocaleDateString()}</p>
            {user && (
                <button
                    onClick={handleLike}
                    className={`flex items-center space-x-2 px-3 py-1.5 rounded-full transition-colors ${
                        hasLiked ? 'bg-indigo-600 text-white' : 'bg-gray-700 hover:bg-gray-600'
                    }`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.562 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                    </svg>
                    <span>{hasLiked ? 'Liked' : 'Like'}</span>
                </button>
            )}
        </div>
      </div>

      <div className="py-4 border-t border-b border-gray-700">
        <div className="flex items-center justify-between">
            <Link to={`/profile/${video.userId}`} className="flex items-center space-x-3">
                <img
                    src={uploader?.photoURL || `https://picsum.photos/seed/${video.userId}/48`}
                    alt={uploader?.displayName || ''}
                    className="w-12 h-12 rounded-full"
                />
                <div>
                    <p className="font-semibold text-white">{uploader?.displayName}</p>
                    <p className="text-sm text-gray-400">{uploader?.subscribers?.length || 0} subscribers</p>
                </div>
            </Link>
             {user && !isOwnVideo && (
                <button 
                    onClick={handleSubscribe}
                    className={`px-4 py-2 rounded-md font-semibold text-white transition-colors ${
                        isSubscribed
                        ? 'bg-gray-600 hover:bg-gray-500'
                        : 'bg-red-600 hover:bg-red-700'
                    }`}
                >
                    {isSubscribed ? 'Subscribed' : 'Subscribe'}
                </button>
            )}
        </div>
        <p className="mt-4 text-gray-300 whitespace-pre-wrap">{video.description}</p>
      </div>

      <div className="py-4">
        <h2 className="text-xl font-bold mb-4">{comments.length} Comments</h2>
        {user && (
            <form onSubmit={handleCommentSubmit} className="flex items-start space-x-3 mb-6">
                <img
                    src={user.photoURL || `https://picsum.photos/seed/${user.uid}/40`}
                    alt={user.displayName || ''}
                    className="w-10 h-10 rounded-full"
                />
                <div className="flex-1">
                    <textarea
                        value={newComment}
                        onChange={e => setNewComment(e.target.value)}
                        placeholder="Add a comment..."
                        className="w-full bg-transparent border-b-2 border-gray-600 focus:border-indigo-500 outline-none text-white transition-colors"
                        rows={1}
                    />
                    {newComment && (
                        <div className="text-right mt-2">
                            <button type="submit" className="px-4 py-1.5 rounded-full bg-indigo-600 text-white font-semibold hover:bg-indigo-700">Comment</button>
                        </div>
                    )}
                </div>
            </form>
        )}
        <div className="space-y-4">
            {comments.map(comment => <Comment key={comment.id} comment={comment} />)}
        </div>
      </div>
    </div>
  );
};

export default Video;
