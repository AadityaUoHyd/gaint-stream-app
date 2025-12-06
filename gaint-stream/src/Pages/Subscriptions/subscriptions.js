import React, { useState, useEffect } from 'react';
import './subscriptions.css';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_ENDPOINTS } from '../../apiConfig';

const Subscriptions = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubscriptions = async () => {
      try {
        const userId = localStorage.getItem('userId');
        if (!userId) {
          setLoading(false);
          return;
        }

        // Fetch all users and filter where current user is in their subscribersList
        const response = await axios.get(API_ENDPOINTS.allVideo);
        if (response.data.videos) {
          // Get unique users from videos
          const uniqueUsers = [...new Map(response.data.videos.map(video => [video.user._id, video.user])).values()];
          
          // Filter channels where current user is subscribed
          const subscribedChannels = uniqueUsers.filter(channel => {
            return channel.subscribersList && channel.subscribersList.some(subId => 
              subId.toString() === userId || subId === userId
            );
          });
          
          setSubscriptions(subscribedChannels);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching subscriptions:', error);
        setLoading(false);
      }
    };

    fetchSubscriptions();
  }, []);

  const handleUnsubscribe = async (channelId) => {
    try {
      const userId = localStorage.getItem('userId');
      console.log('Unsubscribing from channel:', channelId);
      console.log('User ID:', userId);
      
      const response = await axios.post(API_ENDPOINTS.user.subscribe(channelId), {
        userId: userId
      });
      
      console.log('Unsubscribe response:', response.data);
      
      // Refresh subscriptions list
      setSubscriptions(prev => prev.filter(channel => channel._id !== channelId));
    } catch (error) {
      console.error('Error unsubscribing:', error);
      console.error('Error details:', error.response?.data);
    }
  };

  if (loading) {
    return (
      <div className="subscriptions-container">
        <div className="loading-spinner">Loading subscriptions...</div>
      </div>
    );
  }

  return (
    <div className="subscriptions-container">
      <div className="subscriptions-header">
        <h1>Subscriptions</h1>
        <p>Channels you're subscribed to</p>
      </div>

      {!localStorage.getItem('userId') ? (
        <div className="not-logged-in">
          <h2>Please sign in to view your subscriptions</h2>
          <Link to="/login" className="signin-btn">Sign In</Link>
        </div>
      ) : subscriptions.length === 0 ? (
        <div className="no-subscriptions">
          <h2>No subscriptions yet</h2>
          <p>Subscribe to channels to see their latest videos here</p>
          <Link to="/" className="browse-btn">Browse Channels</Link>
        </div>
      ) : (
        <div className="subscriptions-grid">
          {subscriptions.map((channel) => (
            <div key={channel._id} className="channel-card">
              <Link to={`/@${channel.userName}`} className="channel-link">
                <div className="channel-avatar">
                  <img
                    src={channel.profilePic || 'https://picsum.photos/80/80?random=' + channel._id}
                    alt={channel.channelName}
                    onError={(e) => {
                      e.target.src = 'https://picsum.photos/80/80?random=' + channel._id;
                    }}
                  />
                </div>
                <div className="channel-info">
                  <h3>{channel.channelName}</h3>
                  <p className="subscriber-count">
                    {channel.subscribers || 0} subscribers
                  </p>
                </div>
              </Link>
              <button
                className="unsubscribe-btn"
                onClick={() => handleUnsubscribe(channel._id)}
              >
                Subscribed
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Subscriptions;
