
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getUserProfile, getUserVideos, subscribeToUser, unsubscribeFromUser } from '../services/firebaseService';
import type { UserProfile, Video } from '../types';
import { useAuth } from '../hooks/useAuth';
import Spinner from '../components/Spinner';
import VideoCard from '../components/VideoCard';

const Profile: React.FC = () => {
  const { id: profileUserId } = useParams<{ id: string }>();
  const { user: currentUser } = useAuth();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isSubscribed = profile?.subscribers?.includes(currentUser?.uid ?? '');
  const isOwnProfile = currentUser?.uid === profileUserId;

  useEffect(() => {
    if (!profileUserId) {
        setError("User not found.");
        setLoading(false);
        return;
    };
    
    const fetchProfileData = async () => {
      try {
        setLoading(true);
        const [profileData, userVideos] = await Promise.all([
          getUserProfile(profileUserId),
          getUserVideos(profileUserId),
        ]);
        setProfile(profileData);
        setVideos(userVideos);
      } catch (err) {
        setError('Failed to load profile.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [profileUserId]);

  const handleSubscribe = async () => {
    if (!currentUser || !profileUserId || isOwnProfile) return;
    try {
        if (isSubscribed) {
            await unsubscribeFromUser(currentUser.uid, profileUserId);
        } else {
            await subscribeToUser(currentUser.uid, profileUserId);
        }
        // Refetch profile to update subscriber count and button state
        const updatedProfile = await getUserProfile(profileUserId);
        setProfile(updatedProfile);
    } catch(err) {
        console.error("Failed to update subscription", err);
        setError("Could not update subscription. Please try again.");
    }
  }

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner /></div>;
  if (error) return <p className="text-center text-red-400">{error}</p>;
  if (!profile) return <p className="text-center text-gray-400">This user does not exist.</p>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 p-4 bg-gray-800 rounded-lg">
        <img
          src={profile.photoURL || `https://picsum.photos/seed/${profile.uid}/128`}
          alt={profile.displayName || 'User'}
          className="w-32 h-32 rounded-full border-4 border-gray-700"
        />
        <div className="text-center sm:text-left">
          <h1 className="text-3xl font-bold">{profile.displayName}</h1>
          <p className="text-gray-400">{profile.email}</p>
          <p className="text-gray-400 mt-1">{profile.subscribers?.length || 0} subscribers</p>
          {currentUser && !isOwnProfile && (
            <button 
                onClick={handleSubscribe}
                className={`mt-4 px-4 py-2 rounded-md font-semibold text-white transition-colors ${
                    isSubscribed
                    ? 'bg-gray-600 hover:bg-gray-500'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
            >
                {isSubscribed ? 'Subscribed' : 'Subscribe'}
            </button>
          )}
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">Uploads</h2>
        {videos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
            {videos.map(video => <VideoCard key={video.id} video={video} />)}
          </div>
        ) : (
          <p className="text-gray-400">This user hasn't uploaded any videos yet.</p>
        )}
      </div>
    </div>
  );
};

export default Profile;
