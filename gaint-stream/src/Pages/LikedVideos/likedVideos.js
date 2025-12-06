import React, { useState, useEffect } from 'react';
import './likedVideos.css';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_ENDPOINTS } from '../../apiConfig';

const LikedVideos = () => {
  const [likedVideos, setLikedVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Function to refresh liked videos
  const refreshLikedVideos = async () => {
    console.log('Refreshing liked videos...');
    try {
      const userId = localStorage.getItem('userId');
      
      if (!userId) {
        setLoading(false);
        return;
      }

      // Fetch user data first
      const userResponse = await axios.get(API_ENDPOINTS.auth.getUserById(userId));
      console.log('User response:', userResponse.data);
      
      if (userResponse.data.user && userResponse.data.user.likedVideos && userResponse.data.user.likedVideos.length > 0) {
        console.log('Found liked videos:', userResponse.data.user.likedVideos);
        
        // Fetch full video details for each liked video
        const videoPromises = userResponse.data.user.likedVideos.map(videoId => {
          return axios.get(API_ENDPOINTS.getVideoById(videoId)).catch(err => {
            return null;
          });
        });
        
        const videoResponses = await Promise.all(videoPromises);
        const videos = videoResponses
          .filter(res => res && res.data && res.data.success && res.data.video)
          .map(res => res.data.video);
        
        console.log('Final videos array:', videos);
        
        // Sort by most recently liked (reverse order)
        setLikedVideos(videos.reverse());
      } else {
        console.log('No liked videos found');
        setLikedVideos([]);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error refreshing liked videos:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshLikedVideos();
  }, []);

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    
    const diffTime = Math.abs(now - date);
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffHours < 1) {
      const diffMinutes = Math.floor(diffTime / (1000 * 60));
      return diffMinutes <= 1 ? 'Just now' : `${diffMinutes} minutes ago`;
    } else if (diffHours < 24) {
      return diffHours === 1 ? '1 hour ago' : `${diffHours} hours ago`;
    }

    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  };

  if (loading) {
    return (
      <div className="liked-videos-container">
        <div className="loading-spinner">Loading liked videos...</div>
      </div>
    );
  }

  return (
    <div className="liked-videos-container">
      <div className="liked-videos-header">
        <div>
          <h1>Liked Videos</h1>
          <p>Videos you've liked</p>
        </div>
        <button 
          className="refresh-btn" 
          onClick={refreshLikedVideos}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {!localStorage.getItem('userId') ? (
        <div className="not-logged-in">
          <h2>Please sign in to view your liked videos</h2>
          <Link to="/login" className="signin-btn">Sign In</Link>
        </div>
      ) : likedVideos.length === 0 ? (
        <div className="no-liked-videos">
          <h2>No liked videos yet</h2>
          <p>Start liking videos to see them here</p>
          <Link to="/" className="browse-btn">Browse Videos</Link>
        </div>
      ) : (
        <div className="liked-videos-grid">
          {likedVideos.map((video) => (
            <div key={video._id} className="liked-video-item">
              <Link to={`/watch/${video._id}`} className="video-link">
                <div className="video-thumbnail">
                  <img
                    src={video.thumbnail || video.thumbnailUrl || 'https://picsum.photos/320/180?random=' + video._id}
                    alt={video.title}
                    onError={(e) => {
                      e.target.src = 'https://picsum.photos/320/180?random=' + video._id;
                    }}
                  />
                  {video.videoDuration && (
                    <div className="video-duration">{video.videoDuration}</div>
                  )}
                </div>
                <div className="video-info">
                  <div className="video-title">{video.title}</div>
                  <div className="video-channel">
                    {video.user?.channelName || 'Unknown Channel'}
                  </div>
                  <div className="video-stats">
                    {video.views || video.viewCount || 0} views • {formatTimeAgo(video.createdAt)}
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LikedVideos;
