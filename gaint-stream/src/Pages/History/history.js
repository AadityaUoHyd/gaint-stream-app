import React, { useState, useEffect } from 'react';
import './history.css';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_ENDPOINTS } from '../../apiConfig';

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const userId = localStorage.getItem('userId');
        console.log('Fetching history for userId:', userId);
        
        if (!userId) {
          console.log('No userId found in localStorage');
          setLoading(false);
          return;
        }

        // Fetch user data first
        const userResponse = await axios.get(API_ENDPOINTS.auth.getUserById(userId));
        console.log('User data response:', userResponse.data);
        
        if (userResponse.data.user && userResponse.data.user.viewHistory && userResponse.data.user.viewHistory.length > 0) {
          console.log('View history IDs found:', userResponse.data.user.viewHistory);
          
          // Fetch full video details for each history item
          const videoPromises = userResponse.data.user.viewHistory.map(videoId => {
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
          
          console.log('Final videos array:', videos);
          
          // Sort by most recently viewed (reverse order)
          setHistory(videos.reverse());
        } else {
          console.log('No view history found in user data');
          setHistory([]);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching history:', error);
        console.error('Error details:', error.response?.data);
        setLoading(false);
      }
    };

    fetchHistory();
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

  const clearHistory = async () => {
    try {
      const userId = localStorage.getItem('userId');
      await axios.post(`${API_ENDPOINTS.auth.base}/clear-history`, { userId });
      setHistory([]);
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  };

  const removeFromHistory = async (videoId) => {
    try {
      const userId = localStorage.getItem('userId');
      await axios.post(`${API_ENDPOINTS.auth.base}/remove-from-history`, { 
        userId, 
        videoId 
      });
      setHistory(prev => prev.filter(video => video._id !== videoId));
    } catch (error) {
      console.error('Error removing from history:', error);
    }
  };

  if (loading) {
    return (
      <div className="history-container">
        <div className="loading-spinner">Loading history...</div>
      </div>
    );
  }

  return (
    <div className="history-container">
      <div className="history-header">
        <h1>Watch History</h1>
        <p>Videos you've watched recently</p>
        {history.length > 0 && (
          <button className="clear-history-btn" onClick={clearHistory}>
            Clear All Watch History
          </button>
        )}
      </div>

      {!localStorage.getItem('userId') ? (
        <div className="not-logged-in">
          <h2>Please sign in to view your watch history</h2>
          <Link to="/login" className="signin-btn">Sign In</Link>
        </div>
      ) : history.length === 0 ? (
        <div className="no-history">
          <h2>No watch history yet</h2>
          <p>Start watching videos to see them here</p>
          <Link to="/" className="browse-btn">Browse Videos</Link>
        </div>
      ) : (
        <div className="history-grid">
          {history.map((video) => (
            <div key={video._id} className="history-item">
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
              <button
                className="remove-btn"
                onClick={() => removeFromHistory(video._id)}
                title="Remove from history"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
