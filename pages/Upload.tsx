import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { uploadVideo } from '../services/firebaseService';

const Upload: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 100 * 1024 * 1024) { // 100MB limit
        setError('Video file is too large. Maximum size is 100MB.');
        setVideoFile(null);
      } else if (!file.type.startsWith('video/')) {
        setError('Invalid file type. Please select a video file.');
        setVideoFile(null);
      } else {
        setError(null);
        setVideoFile(file);
      }
    }
  };

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('Thumbnail image is too large. Maximum size is 5MB.');
        setThumbnailFile(null);
        setThumbnailPreview(null);
      } else if (!file.type.startsWith('image/')) {
        setError('Invalid file type. Please select an image file (PNG, JPG).');
        setThumbnailFile(null);
        setThumbnailPreview(null);
      } else {
        setError(null);
        setThumbnailFile(file);
        setThumbnailPreview(URL.createObjectURL(file));
      }
    }
  };

  useEffect(() => {
    // Clean up the object URL to avoid memory leaks
    return () => {
      if (thumbnailPreview) {
        URL.revokeObjectURL(thumbnailPreview);
      }
    };
  }, [thumbnailPreview]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoFile || !user) {
      setError('Please select a video file and ensure you are logged in.');
      return;
    }

    setUploading(true);
    setError(null);
    
    try {
      await uploadVideo(user, videoFile, thumbnailFile, title, description, (p) => setProgress(p));
      navigate('/');
    } catch (err) {
      setError('Failed to upload video. Please try again.');
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-white">Upload Video</h1>
      <form onSubmit={handleSubmit} className="space-y-6 bg-gray-800 p-8 rounded-lg">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-300">Title</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-300">Description</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            required
            className="mt-1 block w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300">Video File</label>
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md">
            <div className="space-y-1 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-500" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="flex text-sm text-gray-400">
                <label htmlFor="file-upload" className="relative cursor-pointer bg-gray-800 rounded-md font-medium text-indigo-400 hover:text-indigo-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-gray-800 focus-within:ring-indigo-500">
                  <span>Upload a file</span>
                  <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="video/*" />
                </label>
                <p className="pl-1">or drag and drop</p>
              </div>
              <p className="text-xs text-gray-500">MP4, MOV, AVI up to 100MB</p>
              {videoFile && <p className="text-sm text-green-400 mt-2">{videoFile.name}</p>}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300">Thumbnail (Optional)</label>
          <div className="mt-1 flex items-center space-x-4">
            {thumbnailPreview ? (
              <img src={thumbnailPreview} alt="Thumbnail preview" className="w-40 h-24 object-cover rounded-md bg-gray-700" />
            ) : (
              <div className="w-40 h-24 bg-gray-700 rounded-md flex items-center justify-center">
                <svg className="h-12 w-12 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
            <label htmlFor="thumbnail-upload" className="relative cursor-pointer bg-gray-700 rounded-md py-2 px-3 border border-gray-600 text-sm font-medium text-gray-300 hover:bg-gray-600">
              <span>{thumbnailFile ? 'Change thumbnail' : 'Upload thumbnail'}</span>
              <input id="thumbnail-upload" name="thumbnail-upload" type="file" className="sr-only" onChange={handleThumbnailChange} accept="image/png, image/jpeg" />
            </label>
          </div>
          <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB.</p>
        </div>


        {uploading && (
          <div className="w-full bg-gray-600 rounded-full h-2.5">
            <div className="bg-indigo-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
            <p className="text-center text-sm mt-1">{Math.round(progress)}%</p>
          </div>
        )}
        
        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={!videoFile || uploading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {uploading ? 'Uploading...' : 'Upload Video'}
        </button>
      </form>
    </div>
  );
};

export default Upload;
