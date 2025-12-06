import React, { useState, useEffect } from 'react';
import './watchLater.css';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_ENDPOINTS } from '../../apiConfig';

const WatchLater = () => {
  const [watchLaterVideos, setWatchLaterVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWatchLaterVideos = async () => {
      try {
        const userId = localStorage.getItem('userId');
        console.log('Fetching watch later videos for userId:', userId);
        
        if (!userId) {
          console.log('No userId found in localStorage');
          setLoading(false);
          return;
        }

        // Fetch user data first
        const userResponse = await axios.get(API_ENDPOINTS.auth.getUserById(userId));
        console.log('User data response:', userResponse.data);
        
        if (userResponse.data.user && userResponse.data.user.watchLater && userResponse.data.user.watchLater.length > 0) {
          console.log('Watch later videos IDs found:', userResponse.data.user.watchLater);
          
          // Fetch full video details for each watch later video
          const videoPromises = userResponse.data.user.watchLater.map(videoId => {
            console.log('Fetching video details for ID:', videoId);
            return axios.get(API_ENDPOINTS.getVideoById(videoId)).catch(err => {
              console.error('Failed to fetch video:', videoId, err);
              return null;
            });
          });
          
          const videoResponses = await Promise.all(videoPromises);
          const videos = videoResponses
            .filter(res => res && res.data && res.data.success && res.data.video)
            .map(res => res.data.video);
          
          console.log('Final watch later videos array:', videos);
          
          // Sort by most recently saved (reverse order)
          setWatchLaterVideos(videos.reverse());
        } else {
          console.log('No watch later videos found in user data');
          setWatchLaterVideos([]);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching watch later videos:', error);
        console.error('Error details:', error.response?.data);
        setLoading(false);
      }
    };

    fetchWatchLaterVideos();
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
      <div className="watch-later-container">
        <div className="loading-spinner">Loading watch later videos...</div>
      </div>
    );
  }

  return (
    <div className="watch-later-container">
      <div className="watch-later-header">
        <h1>Watch Later</h1>
        <p>Videos you've saved to watch later</p>
      </div>

      {!localStorage.getItem('userId') ? (
        <div className="not-logged-in">
          <h2>Please sign in to view your watch later videos</h2>
          <Link to="/login" className="signin-btn">Sign In</Link>
        </div>
      ) : watchLaterVideos.length === 0 ? (
        <div className="no-watch-later">
          <h2>No videos saved yet</h2>
          <p>Start saving videos to watch them later</p>
          <Link to="/" className="browse-btn">Browse Videos</Link>
        </div>
      ) : (
        <div className="watch-later-grid">
          {watchLaterVideos.map((video) => (
            <div key={video._id} className="watch-later-video-item">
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

export default WatchLater;
