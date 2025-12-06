import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../apiConfig';
import './myVideos.css';

const MyVideos = () => {
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [stats, setStats] = useState({
        totalVideos: 0,
        totalViews: 0,
        totalLikes: 0,
        totalComments: 0
    });

    useEffect(() => {
        const fetchMyVideos = async () => {
            try {
                const userId = localStorage.getItem('userId');
                if (!userId) {
                    setError('Please login to view your videos');
                    setLoading(false);
                    return;
                }

                // Fetch user's videos
                const videosResponse = await axios.get(API_ENDPOINTS.user.getVideos(userId));
                
                if (videosResponse.data.success) {
                    const userVideos = videosResponse.data.videos || [];
                    setVideos(userVideos);

                    // Calculate stats
                    const totalViews = userVideos.reduce((sum, video) => sum + (video.views || 0), 0);
                    const totalLikes = userVideos.reduce((sum, video) => sum + (video.like || 0), 0);
                    const totalComments = userVideos.reduce((sum, video) => sum + (video.comments?.length || 0), 0);

                    setStats({
                        totalVideos: userVideos.length,
                        totalViews,
                        totalLikes,
                        totalComments
                    });
                }
            } catch (error) {
                console.error('Error fetching my videos:', error);
                console.error('Error response:', error.response?.data);
                setError(`Failed to load your videos: ${error.response?.data?.message || error.message}`);
            } finally {
                setLoading(false);
            }
        };

        fetchMyVideos();
    }, []);

    const formatViewCount = (views) => {
        if (views >= 1000000) {
            return (views / 1000000).toFixed(1) + 'M';
        } else if (views >= 1000) {
            return (views / 1000).toFixed(1) + 'K';
        }
        return views.toString();
    };

    const formatTimeAgo = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) {
            const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
            if (diffHours === 0) {
                const diffMinutes = Math.floor(diffTime / (1000 * 60));
                return diffMinutes <= 1 ? 'Just now' : `${diffMinutes} minutes ago`;
            }
            return diffHours === 1 ? '1 hour ago' : `${diffHours} hours ago`;
        } else if (diffDays === 1) {
            return 'Yesterday';
        } else if (diffDays < 30) {
            return `${diffDays} days ago`;
        } else {
            const diffMonths = Math.floor(diffDays / 30);
            return diffMonths === 1 ? '1 month ago' : `${diffMonths} months ago`;
        }
    };

    const handleDeleteVideo = async (videoId) => {
        if (!window.confirm('Are you sure you want to delete this video? This action cannot be undone.')) {
            return;
        }

        try {
            await axios.delete(API_ENDPOINTS.video.delete(videoId), {
                data: { userId: localStorage.getItem('userId') }
            });
            setVideos(videos.filter(video => video._id !== videoId));
            
            // Update stats
            const deletedVideo = videos.find(video => video._id === videoId);
            setStats(prev => ({
                totalVideos: prev.totalVideos - 1,
                totalViews: prev.totalViews - (deletedVideo?.views || 0),
                totalLikes: prev.totalLikes - (deletedVideo?.like || 0),
                totalComments: prev.totalComments - (deletedVideo?.comments?.length || 0)
            }));
        } catch (error) {
            console.error('Error deleting video:', error);
            alert('Failed to delete video');
        }
    };

    if (loading) {
        return (
            <div className="my-videos-container">
                <div className="loading-spinner">Loading your videos...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="my-videos-container">
                <div className="error-message">{error}</div>
            </div>
        );
    }

    return (
        <div className="my-videos-container">
            <div className="my-videos-header">
                <h1>My Videos</h1>
                <p>Manage your uploaded videos and track their performance</p>
            </div>

            {/* Stats Dashboard */}
            <div className="stats-dashboard">
                <div className="stat-card">
                    <div className="stat-number">{stats.totalVideos}</div>
                    <div className="stat-label">Total Videos</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{formatViewCount(stats.totalViews)}</div>
                    <div className="stat-label">Total Views</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{formatViewCount(stats.totalLikes)}</div>
                    <div className="stat-label">Total Likes</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{formatViewCount(stats.totalComments)}</div>
                    <div className="stat-label">Total Comments</div>
                </div>
            </div>

            {/* Videos List */}
            {videos.length === 0 ? (
                <div className="no-videos">
                    <h2>No videos uploaded yet</h2>
                    <p>Start uploading your content to see them here!</p>
                    <button 
                        className="upload-button"
                        onClick={() => window.location.href = '/upload'}
                    >
                        Upload Your First Video
                    </button>
                </div>
            ) : (
                <div className="videos-grid">
                    {videos.map((video) => (
                        <div key={video._id} className="video-card">
                            <div className="video-thumbnail">
                                <img 
                                    src={video.thumbnail} 
                                    alt={video.title}
                                    onClick={() => window.location.href = `/video/${video._id}`}
                                />
                                <div className="video-duration">{video.duration}</div>
                            </div>
                            
                            <div className="video-info">
                                <h3 
                                    className="video-title"
                                    onClick={() => window.location.href = `/video/${video._id}`}
                                >
                                    {video.title}
                                </h3>
                                
                                <div className="video-stats">
                                    <span className="views">{formatViewCount(video.views || 0)} views</span>
                                    <span className="likes">{video.like || 0} likes</span>
                                    <span className="comments">{video.comments?.length || 0} comments</span>
                                </div>
                                
                                <div className="video-meta">
                                    <span className="upload-date">{formatTimeAgo(video.createdAt)}</span>
                                </div>
                                
                                <div className="video-actions">
                                    <button 
                                        className="edit-button"
                                        onClick={() => window.location.href = `/edit-video/${video._id}`}
                                    >
                                        Edit
                                    </button>
                                    <button 
                                        className="delete-button"
                                        onClick={() => handleDeleteVideo(video._id)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyVideos;
