import React, { useState, useEffect, useRef } from 'react';
import './notifications.css';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_ENDPOINTS } from '../../apiConfig';
import NotificationsIcon from '@mui/icons-material/Notifications';
import CloseIcon from '@mui/icons-material/Close';
import ThumbUpAltIcon from '@mui/icons-material/ThumbUpAlt';
import CommentIcon from '@mui/icons-material/Comment';
import SubscriptionsIcon from '@mui/icons-material/Subscriptions';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch unread count
  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const userId = localStorage.getItem('userId');
        if (!userId) return;

        const response = await axios.get(API_ENDPOINTS.notifications.getUnreadCount(userId));
        if (response.data.success) {
          setUnreadCount(response.data.unreadCount);
        }
      } catch (error) {
        console.error('Error fetching unread count:', error);
      }
    };

    fetchUnreadCount();
    // Poll every 30 seconds for new notifications
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  // Fetch notifications when dropdown opens
  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const userId = localStorage.getItem('userId');
      if (!userId) return;

      const response = await axios.get(API_ENDPOINTS.notifications.getNotifications(userId));
      if (response.data.success) {
        setNotifications(response.data.notifications);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationIds = null) => {
    console.log('markAsRead called with:', notificationIds);
    try {
      const userId = localStorage.getItem('userId');
      if (!userId) {
        console.log('No userId found');
        return;
      }

      console.log('Making API call to mark as read');
      const response = await axios.post(API_ENDPOINTS.notifications.markAsRead(userId), {
        notificationIds
      });

      console.log('API response:', response.data);

      if (response.data.success) {
        if (!notificationIds) {
          // Mark all as read
          console.log('Marking all as read locally');
          setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
          setUnreadCount(0);
        } else {
          // Mark specific notifications as read
          console.log('Marking specific notifications as read locally');
          setNotifications(prev => 
            prev.map(notif => 
              notificationIds.includes(notif._id) 
                ? { ...notif, read: true } 
                : notif
            )
          );
          setUnreadCount(prev => Math.max(0, prev - notificationIds.length));
        }
      } else {
        console.log('API call failed:', response.data);
      }
    } catch (error) {
      console.error('Error marking notifications as read:', error);
      console.error('Error details:', error.response?.data);
    }
  };

  const removeNotification = async (notificationId, event) => {
    event.preventDefault();
    event.stopPropagation();
    
    try {
      // Remove from local state immediately for better UX
      setNotifications(prev => prev.filter(notif => notif._id !== notificationId));
      
      // If the notification was unread, decrease the count
      const notification = notifications.find(notif => notif._id === notificationId);
      if (notification && !notification.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      
      // TODO: Add backend API call to remove notification
      console.log('Remove notification:', notificationId);
    } catch (error) {
      console.error('Error removing notification:', error);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'like':
        return <ThumbUpAltIcon className="notification-icon like" />;
      case 'comment':
        return <CommentIcon className="notification-icon comment" />;
      case 'subscription':
        return <SubscriptionsIcon className="notification-icon subscription" />;
      default:
        return <NotificationsIcon className="notification-icon" />;
    }
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    
    const diffTime = Math.abs(now - date);
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffHours < 1) {
      const diffMinutes = Math.floor(diffTime / (1000 * 60));
      return diffMinutes <= 1 ? 'Just now' : `${diffMinutes}m ago`;
    } else if (diffHours < 24) {
      return diffHours === 1 ? '1h ago' : `${diffHours}h ago`;
    }

    if (diffDays === 1) return '1d ago';
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const getNotificationLink = (notification) => {
    if (notification.type === 'like' && notification.relatedVideo) {
      return `/watch/${notification.relatedVideo._id}`;
    }
    if (notification.type === 'comment' && notification.relatedVideo) {
      return `/watch/${notification.relatedVideo._id}`;
    }
    if (notification.type === 'subscription') {
      return `/@${notification.sender.userName}`;
    }
    return '#';
  };

  return (
    <div className="notifications-container" ref={dropdownRef}>
      <button 
        className="notifications-button"
        onClick={() => setIsOpen(!isOpen)}
      >
        <NotificationsIcon />
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notifications-dropdown">
          <div className="notifications-header">
            <h3>Notifications</h3>
            {notifications.length > 0 && (
              <button 
                className="mark-all-read-btn"
                onClick={() => {
                  console.log('Mark all as read clicked');
                  markAsRead();
                }}
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className="notifications-list">
            {loading ? (
              <div className="loading-notifications">Loading notifications...</div>
            ) : notifications.length === 0 ? (
              <div className="no-notifications">
                <NotificationsIcon className="empty-icon" />
                <p>No notifications yet</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div 
                  key={notification._id} 
                  className={`notification-item ${!notification.read ? 'unread' : ''}`}
                  onClick={() => {
                    if (!notification.read) {
                      markAsRead([notification._id]);
                    }
                  }}
                >
                  <Link to={getNotificationLink(notification)} className="notification-link">
                    <div className="notification-avatar">
                      <img
                        src={notification.sender.profilePic || 'https://picsum.photos/40/40?random=' + notification.sender._id}
                        alt={notification.sender.channelName}
                        onError={(e) => {
                          e.target.src = 'https://picsum.photos/40/40?random=' + notification.sender._id;
                        }}
                      />
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="notification-content">
                      <div className="notification-message">
                        <strong>{notification.sender.channelName}</strong> {notification.message}
                      </div>
                      <div className="notification-time">
                        {formatTimeAgo(notification.createdAt)}
                      </div>
                    </div>
                    {!notification.read && (
                      <div className="notification-dot"></div>
                    )}
                  </Link>
                  <button 
                    className="remove-notification-btn"
                    onClick={(e) => removeNotification(notification._id, e)}
                  >
                    <CloseIcon />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;
