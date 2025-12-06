import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { API_ENDPOINTS } from '../../apiConfig';
import { ThumbUp, ThumbDown, Share, Download, SentimentSatisfied, ChevronLeft, ChevronRight } from '@mui/icons-material';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import './youtube_exact.css';

// Debug: Verify Link import
// console.log('Link component:', Link);

const Video = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [user, setUser] = useState(null);
    const [comments, setComments] = useState([]);
    const [commentText, setCommentText] = useState('');
    const [replyingTo, setReplyingTo] = useState(null); // Track which comment we're replying to
    const [replyText, setReplyText] = useState('');
    const [showReplyEmojiPicker, setShowReplyEmojiPicker] = useState(false);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [showFullDescription, setShowFullDescription] = useState(false);
    const [isSubscribed, setIsSubscribed] = useState(false);
    // Fresh Like/Dislike State
    const [isLiked, setIsLiked] = useState(false);
    const [isDisliked, setIsDisliked] = useState(false);
    const [likeCount, setLikeCount] = useState(0);
    const [dislikeCount, setDislikeCount] = useState(0);
    const [subscriberCount, setSubscriberCount] = useState(0);
    const [suggestedVideos, setSuggestedVideos] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isSaved, setIsSaved] = useState(false);
    const videosPerPage = 20;
    const viewIncrementedRef = useRef(false);
    const emojiPickerRef = useRef(null);
    const incrementLock = useRef(false);
    const { id } = useParams();

    // State reset function
    // Load like/dislike counts and user state
    const commonEmojis = ['😀', '😂', '❤️', '👍', '👎', '😢', '😍', '🔥', '🎉', '👏', '🙏', '💯', '😎', '🤔', '😅', '🤣'];

    // Close emoji picker when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
                setShowEmojiPicker(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Add emoji to comment
    const addEmoji = (emoji) => {
        setCommentText(prev => prev + emoji);
        setShowEmojiPicker(false);
    };

    // Check if description needs truncation
    const shouldTruncateDescription = (text) => {
        if (!text) return false;
        const lines = text.split('\n');
        return lines.length > 3 || text.length > 200;
    };

    // Get truncated description
    const getTruncatedDescription = (text) => {
        if (!text) return '';
        const lines = text.split('\n');
        if (lines.length > 3) {
            return lines.slice(0, 3).join('\n');
        }
        return text.length > 200 ? text.substring(0, 200) + '...' : text;
    };

    useEffect(() => {
        const fetchVideo = async () => {
            try {
                const response = await axios.get(API_ENDPOINTS.getVideoById(id));

                if (response.data.success) {
                    setData(response.data.video);
                    // Load like/dislike counts and user state
                    setLikeCount(response.data.video.like || 0);
                    setDislikeCount(response.data.video.dislike || 0);

                    // Check if current user liked/disliked this video
                    const userId = localStorage.getItem('userId');
                    if (userId) {
                        const hasLiked = response.data.video.likedBy?.some(id =>
                            id.toString() === userId
                        ) || false;

                        const hasDisliked = response.data.video.dislikedBy?.some(id =>
                            id.toString() === userId
                        ) || false;

                        setIsLiked(hasLiked);
                        setIsDisliked(hasDisliked);
                    }
                    setSubscriberCount(response.data.video.user?.subscribers || 0);

                    // Check if current user is subscribed
                    if (userId && response.data.video.user?.subscribersList) {
                        const isCurrentlySubscribed = response.data.video.user.subscribersList.some(
                            subscriberId => subscriberId.toString() === userId || subscriberId === userId
                        );
                        setIsSubscribed(isCurrentlySubscribed);
                    }

                    // Check if current user saved this video
                    if (userId) {
                        const userResponse = await axios.get(API_ENDPOINTS.auth.getUserById(userId));
                        if (userResponse.data.user && userResponse.data.user.watchLater) {
                            const isVideoSaved = userResponse.data.user.watchLater.some(videoId =>
                                videoId.toString() === id || videoId === id
                            );
                            setIsSaved(isVideoSaved);
                        }
                    }

                    // Fetch comments
                    const commentsResponse = await axios.get(API_ENDPOINTS.comment.get(id));
                    setComments(commentsResponse.data.comments || []);

                    // Increment video views (only once per video load)
                    if (!viewIncrementedRef.current && !incrementLock.current) {
                        incrementLock.current = true;
                        viewIncrementedRef.current = true;
                        await incrementVideoViews(id);
                    }
                } else {
                    setError('Video not found');
                }
            } catch (error) {
                console.error('Error fetching video:', error);
                setError('Video not found');
            } finally {
                setLoading(false);
            }
        };

        fetchVideo();

        // Reset refs when video ID changes
        return () => {
            viewIncrementedRef.current = false;
            incrementLock.current = false;
        };
    }, [id]);

    // Function to increment video views
    const incrementVideoViews = async (videoId) => {
        // Attempting to increment views for video
        // Current userId from localStorage
        try {
            const response = await axios.post(API_ENDPOINTS.incrementViews(videoId), {
                userId: localStorage.getItem('userId')
            });
        } catch (error) {
            console.error('Error incrementing views:', error.response?.data || error.message);
            // Don't show error to user as view increment should be silent
        }
    };

    // Fetch suggested videos from same category
    useEffect(() => {
        const fetchSuggestedVideos = async () => {
            if (data && data.videoType) {
                try {
                    const response = await axios.get(API_ENDPOINTS.allVideo);
                    const allVideos = response.data.videos || [];

                    // Filter videos from same category, exclude current video, sort by latest
                    const sameCategoryVideos = allVideos
                        .filter(video => video.videoType === data.videoType && video._id !== id)
                        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

                    setSuggestedVideos(sameCategoryVideos);
                    setTotalPages(Math.ceil(sameCategoryVideos.length / videosPerPage));
                    setCurrentPage(1); // Reset to first page
                } catch (error) {
                    // Error fetching suggested videos
                }
            }
        };

        fetchSuggestedVideos();
    }, [data, id]);

    // Get paginated videos
    const getPaginatedVideos = () => {
        const startIndex = (currentPage - 1) * videosPerPage;
        const endIndex = startIndex + videosPerPage;
        return suggestedVideos.slice(startIndex, endIndex);
    };

    // Pagination handlers removed - duplicates below

    const handleSubscribe = async () => {
        const userId = localStorage.getItem('userId');
        if (!userId) {
            alert('Please login to subscribe');
            return;
        }

        try {
            const response = await axios.post(`${API_ENDPOINTS.auth.base}/subscribe/${data.user._id}`, {
                userId: userId
            }, { withCredentials: true });

            if (response.data.success) {
                setIsSubscribed(response.data.subscribed);
                setSubscriberCount(response.data.subscribers);
                // Subscribe response
            }
        } catch (error) {
            console.error('Subscribe error:', error);
            alert('Failed to update subscription');
        }
    };

    // Fresh Like/Dislike Handlers
    const handleLike = async () => {
        const userId = localStorage.getItem('userId');
        if (!userId) {
            alert('Please login to like videos');
            return;
        }

        try {
            const response = await axios.post(`http://localhost:8000/api/like/${id}`, {
                userId: userId
            }, { withCredentials: true });

            if (response.data.success) {
                setIsLiked(response.data.liked);
                setIsDisliked(response.data.disliked);
                setLikeCount(response.data.likeCount);
                setDislikeCount(response.data.dislikeCount);

                // Trigger refresh of LikedVideos page
                window.dispatchEvent(new CustomEvent('likedVideosUpdated'));
                localStorage.setItem('likedVideosUpdated', Date.now().toString());
            }
        } catch (error) {
            console.error('Like error:', error);
            alert('Failed to update like status');
        }
    };

    const handleDislike = async () => {
        const userId = localStorage.getItem('userId');
        if (!userId) {
            alert('Please login to dislike videos');
            return;
        }

        try {
            const response = await axios.post(`http://localhost:8000/api/dislike/${id}`, {
                userId: userId
            }, { withCredentials: true });

            if (response.data.success) {
                setIsLiked(response.data.liked);
                setIsDisliked(response.data.disliked);
                setLikeCount(response.data.likeCount);
                setDislikeCount(response.data.dislikeCount);

                // Trigger refresh of LikedVideos page
                window.dispatchEvent(new CustomEvent('likedVideosUpdated'));
                localStorage.setItem('likedVideosUpdated', Date.now().toString());
            }
        } catch (error) {
            console.error('Dislike error:', error);
            alert('Failed to update dislike status');
        }
    };

    const formatTimeAgo = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();

        // Convert to IST (UTC+5:30)
        const istOffset = 5.5 * 60 * 60 * 1000; // 5 hours 30 minutes in milliseconds
        const istDate = new Date(date.getTime() + istOffset);
        const istNow = new Date(now.getTime() + istOffset);

        const diffTime = Math.abs(istNow - istDate);
        const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        // For first 24 hours, show relative time
        if (diffHours < 1) {
            const diffMinutes = Math.floor(diffTime / (1000 * 60));
            return diffMinutes <= 1 ? 'Just now' : `${diffMinutes} minutes ago`;
        } else if (diffHours < 24) {
            return diffHours === 1 ? '1 hour ago' : `${diffHours} hours ago`;
        }

        // After 24 hours, show date and time
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;

        // Show date for older content
        return istDate.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: istDate.getFullYear() !== istNow.getFullYear() ? 'numeric' : undefined,
            timeZone: 'Asia/Kolkata'
        });
    };

    const formatViewCount = (views) => {
        if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M views`;
        if (views >= 1000) return `${(views / 1000).toFixed(1)}K views`;
        return `${views} views`;
    };

    const handleShare = async () => {
        const videoUrl = window.location.href;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: data.title,
                    text: `Check out this video: ${data.title}`,
                    url: videoUrl
                });
            } catch (error) {
                console.log('Share cancelled');
            }
        } else {
            // Fallback: Copy to clipboard
            try {
                await navigator.clipboard.writeText(videoUrl);
                alert('Video link copied to clipboard!');
            } catch (error) {
                console.error('Copy failed:', error);
                alert('Could not copy link');
            }
        }
    };

    const handleSave = async () => {
        try {
            const userId = localStorage.getItem('userId');
            if (!userId) {
                alert('Please login to save videos');
                return;
            }

            const response = await axios.post(API_ENDPOINTS.user.toggleWatchLater, {
                userId: userId,
                videoId: id
            });

            if (response.data.success) {
                setIsSaved(response.data.saved);
                alert(response.data.message);
            }
        } catch (error) {
            console.error('Save error:', error);
            alert('Failed to update save status');
        }
    };

    // Pagination handlers
    const handlePreviousPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    const handleCommentSubmit = async (e) => {
        e.preventDefault();

        const userId = localStorage.getItem('userId');
        if (!userId) {
            alert('Please login to comment');
            return;
        }

        if (!commentText.trim()) {
            return;
        }

        try {
            const response = await axios.post(API_ENDPOINTS.comment.post, {
                videoId: id,
                message: commentText
            }, {
                withCredentials: true // Send cookies with the request
            });

            if (response.data.success) {
                setComments([response.data.comment, ...comments]);
                setCommentText('');
            }
        } catch (error) {
            console.error('Comment error:', error);
            alert('Failed to post comment: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleReply = async (parentCommentId) => {
        const userId = localStorage.getItem('userId');
        if (!userId) {
            alert('Please login to reply');
            return;
        }

        if (!replyText.trim()) {
            alert('Please enter a reply');
            return;
        }

        try {
            const response = await axios.post('http://localhost:8000/commentApi/comment', {
                videoId: id,
                message: replyText.trim(),
                userId: userId,
                parentComment: parentCommentId
            }, {
                withCredentials: true
            });

            if (response.data.success) {
                // Add the new reply to comments list
                setComments([response.data.comment, ...comments]);
                setReplyText('');
                setReplyingTo(null);
            }
        } catch (error) {
            console.error('Reply error:', error);
            alert('Failed to post reply: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleDeleteComment = async (commentId) => {
        const userId = localStorage.getItem('userId');
        if (!userId) {
            alert('Please login to delete comments');
            return;
        }

        if (!window.confirm('Are you sure you want to delete this comment?')) {
            return;
        }

        try {
            const response = await axios.delete(`http://localhost:8000/commentApi/comment/${commentId}`, {
                withCredentials: true
            });

            if (response.data.success) {
                setComments(comments.filter(comment => comment._id !== commentId));
            }
        } catch (error) {
            console.error('Delete error:', error);
            alert('Failed to delete comment: ' + (error.response?.data?.message || error.message));
        }
    };

    // Function to group comments by parent
    const groupCommentsByParent = (comments) => {
        const parentComments = [];
        const repliesMap = {};

        comments.forEach(comment => {
            if (comment.parentComment) {
                // This is a reply
                if (!repliesMap[comment.parentComment]) {
                    repliesMap[comment.parentComment] = [];
                }
                repliesMap[comment.parentComment].push(comment);
            } else {
                // This is a parent comment
                parentComments.push(comment);
            }
        });

        return { parentComments, repliesMap };
    };

    const { parentComments, repliesMap } = groupCommentsByParent(comments);

    if (loading) {
        return <div style={{ color: 'white', padding: '20px' }}>Loading...</div>;
    }

    if (!data) {
        return <div style={{ color: 'white', padding: '20px' }}>No video found</div>;
    }

    return (
        <div className="youtube-watch-page">
            <div className="youtube-watch-flex">
                {/* Main Content Column */}
                <div className="youtube-watch-column">
                    {/* Video Player */}
                    <div className="youtube-video-container">
                        {data.videoLink && (
                            <video
                                key={data.videoLink} // Force re-render when video changes
                                className="html5-main-video"
                                controls
                                preload="auto"
                                autoPlay
                                poster={data.thumbnail}
                            >
                                <source src={data.videoLink} type="video/mp4" />
                                Your browser does not support the video tag.
                            </video>
                        )}
                    </div>

                    {/* Video Info */}
                    <div className="youtube-video-info">
                        <span className="youtube-video-title font-4xl">{data.title}</span>
                    </div>

                    {/* Channel Section */}
                    <div className="youtube-channel-section">
                        <div className="youtube-channel-info">
                            <Link to={`/@${data.user?.userName}`} className="youtube-channel-avatar-link">
                                <img className='youtube-channel-avatar' src={data.user?.profilePic} alt="Profile" />
                            </Link>
                            <div className="youtube-channel-details">
                                <div className="youtube-channel-name">{data.user?.channelName}</div>
                                <div className="youtube-channel-subscribers">{subscriberCount.toLocaleString()} subscribers</div>
                            </div>
                            <button
                                className={`youtube-subscribe-button ${isSubscribed ? 'subscribed' : ''}`}
                                onClick={handleSubscribe}
                            >
                                {isSubscribed ? 'Subscribed' : 'Subscribe'}
                            </button>
                        </div>

                        {/* Actions Bar */}
                        <div className="youtube-actions-bar">
                            {/* Fresh Like/Dislike Buttons */}
                            <div className="youtube-actions-left">
                                <button
                                    className={`youtube-like-button ${isLiked ? 'active' : ''}`}
                                    onClick={handleLike}
                                >
                                    <ThumbUp />
                                    <span>{likeCount.toLocaleString()}</span>
                                </button>
                                <button
                                    className={`youtube-dislike-button ${isDisliked ? 'active' : ''}`}
                                    onClick={handleDislike}
                                >
                                    <ThumbDown />
                                    <span>{dislikeCount.toLocaleString()}</span>
                                </button>
                                <button className="youtube-share-button" onClick={handleShare}>
                                    <Share />
                                    <span>Share</span>
                                </button>
                                <button className="youtube-download-button" onClick={handleSave}>
                                    {isSaved ? <BookmarkIcon /> : <BookmarkBorderIcon />}
                                    <span>{isSaved ? 'Saved' : 'Save'}</span>
                                </button>
                                <button className="youtube-download-button">
                                    <Download />
                                    <span>Download</span>
                                </button>

                                
                            </div>
                        </div>


                    </div>

                    {/* Description */}
                    <div className="youtube-description-section">
                        <div className="youtube-description-content">
                            <div className="youtube-video-stats-row">
                                <div className="youtube-view-count">
                                    {data.views ? `${data.views.toLocaleString()} views` : 'No views'}
                                </div>
                                <div className="youtube-video-date">
                                    {formatTimeAgo(data.createdAt)}
                                </div>
                            </div>
                            <p className='text-gray-200'>
                                {showFullDescription || !shouldTruncateDescription(data.description)
                                    ? data.description
                                    : getTruncatedDescription(data.description)
                                }
                            </p>
                            {shouldTruncateDescription(data.description) && (
                                <button
                                    className="youtube-description-toggle"
                                    onClick={() => setShowFullDescription(!showFullDescription)}
                                >
                                    {showFullDescription ? 'Show less' : 'Show more'}
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Comments Section */}
                    <div className="youtube-comments-section">
                        <div className="youtube-comments-count">{comments.length} Comments</div>

                        {/* Comment Input */}
                        <form onSubmit={handleCommentSubmit} className="youtube-comment-input-wrapper">
                            <div className="youtube-comment-input-container">
                                <img
                                    className="youtube-comment-avatar"
                                    src={user?.profilePic || localStorage.getItem('userProfilePic') || 'https://picsum.photos/40/40'}
                                    alt="User"
                                />
                                <div className="youtube-comment-input-area">
                                    <textarea
                                        className="youtube-comment-textarea"
                                        placeholder="Add a comment..."
                                        value={commentText}
                                        onChange={(e) => setCommentText(e.target.value)}
                                        rows="1"
                                        style={{ height: 'auto' }}
                                        onInput={(e) => {
                                            e.target.style.height = 'auto';
                                            e.target.style.height = Math.min(e.target.scrollHeight, 200) + 'px';
                                        }}
                                    />
                                    <div className="youtube-comment-actions">
                                        <div className="youtube-comment-left-actions">
                                            <button
                                                type="button"
                                                className="youtube-emoji-button"
                                                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                            >
                                                <SentimentSatisfied />
                                            </button>
                                        </div>
                                        <div className="youtube-comment-right-actions">
                                            <button
                                                type="button"
                                                className="youtube-cancel-button"
                                                onClick={() => setCommentText('')}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                className={`youtube-comment-submit ${commentText.trim() ? 'active' : ''}`}
                                                disabled={!commentText.trim()}
                                            >
                                                Comment
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Emoji Picker */}
                            {showEmojiPicker && (
                                <div className="youtube-emoji-picker" ref={emojiPickerRef}>
                                    <div className="emoji-picker-header">
                                        <span>Emojis</span>
                                        <button
                                            className="emoji-picker-close"
                                            onClick={() => setShowEmojiPicker(false)}
                                        >
                                            ×
                                        </button>
                                    </div>
                                    <div className="emoji-grid">
                                        {commonEmojis.map((emoji, index) => (
                                            <button
                                                key={index}
                                                className="emoji-button"
                                                onClick={() => addEmoji(emoji)}
                                            >
                                                {emoji}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </form>

                        {/* Comments List */}
                        <div className="youtube-comments-list">
                            {parentComments.map((comment) => (
                                <div key={comment._id} className="youtube-comment-item">
                                    <Link to={`/${comment.user?.userName || 'user'}`}>
                                        <img
                                            className="youtube-comment-avatar"
                                            src={comment.user?.profilePic || 'https://picsum.photos/40/40'}
                                            alt={comment.user?.userName || 'User'}
                                        />
                                    </Link>
                                    <div className="youtube-comment-content">
                                        <div className="youtube-comment-header">
                                            <Link to={`/${comment.user?.userName || 'user'}`} className="youtube-comment-author">
                                                {comment.user?.channelName || 'Anonymous'}
                                            </Link>
                                            <span className="youtube-comment-time">
                                                {formatTimeAgo(comment.createdAt)}
                                            </span>
                                        </div>
                                        <div className="youtube-comment-text">
                                            {comment.message}
                                        </div>
                                        <div className="youtube-comment-actions">
                                            <button
                                                className="reply-button"
                                                onClick={() => setReplyingTo(replyingTo === comment._id ? null : comment._id)}
                                            >
                                                {replyingTo === comment._id ? 'Cancel' : 'Reply'}
                                            </button>
                                            {comment.user?._id === localStorage.getItem('userId') && (
                                                <button
                                                    className="delete-button"
                                                    onClick={() => handleDeleteComment(comment._id)}
                                                >
                                                    Delete
                                                </button>
                                            )}
                                        </div>

                                        {/* Reply Form */}
                                        {replyingTo === comment._id && (
                                            <form onSubmit={(e) => { e.preventDefault(); handleReply(comment._id); }} className="youtube-comment-input-wrapper">
                                                <div className="youtube-comment-input-container">
                                                    <img
                                                        className="youtube-comment-avatar"
                                                        src={user?.profilePic || localStorage.getItem('userProfilePic') || 'https://picsum.photos/40/40'}
                                                        alt="User"
                                                    />
                                                    <div className="youtube-comment-input-area">
                                                        <textarea
                                                            className="youtube-comment-textarea reply-textarea"
                                                            placeholder="Write a reply..."
                                                            value={replyText}
                                                            onChange={(e) => setReplyText(e.target.value)}
                                                            rows="1"
                                                            style={{ height: 'auto', background: '#2a2a2a', border: '3px solid #ff6b6b', color: '#ffffff' }}
                                                            onInput={(e) => {
                                                                e.target.style.height = 'auto';
                                                                e.target.style.height = Math.min(e.target.scrollHeight, 200) + 'px';
                                                            }}
                                                        />
                                                        <div className="youtube-comment-actions">
                                                            <div className="youtube-comment-left-actions">
                                                                <button
                                                                    type="button"
                                                                    className="youtube-emoji-button"
                                                                    onClick={() => setShowReplyEmojiPicker(!showReplyEmojiPicker)}
                                                                >
                                                                    <SentimentSatisfied />
                                                                </button>
                                                                {showReplyEmojiPicker && (
                                                                    <div className="emoji-picker-container">
                                                                        <div className="emoji-picker-header">
                                                                            <span>Emojis</span>
                                                                            <button
                                                                                className="emoji-picker-close"
                                                                                onClick={() => setShowReplyEmojiPicker(false)}
                                                                            >
                                                                                ×
                                                                            </button>
                                                                        </div>
                                                                        <div className="emoji-grid">
                                                                            {commonEmojis.map((emoji, index) => (
                                                                                <button
                                                                                    key={index}
                                                                                    className="emoji-button"
                                                                                    onClick={() => {
                                                                                        setReplyText(replyText + emoji);
                                                                                        setShowReplyEmojiPicker(false);
                                                                                    }}
                                                                                >
                                                                                    {emoji}
                                                                                </button>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="youtube-comment-right-actions">
                                                                <button
                                                                    type="button"
                                                                    className="youtube-cancel-button"
                                                                    onClick={() => {
                                                                        setReplyingTo(null);
                                                                        setReplyText('');
                                                                    }}
                                                                >
                                                                    Cancel
                                                                </button>
                                                                <button
                                                                    type="submit"
                                                                    className="youtube-comment-button"
                                                                >
                                                                    Reply
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </form>
                                        )}

                                        {/* Nested Replies */}
                                        {repliesMap[comment._id] && repliesMap[comment._id].length > 0 && (
                                            <div className="youtube-replies-container">
                                                {repliesMap[comment._id].map((reply) => (
                                                    <div key={reply._id} className="youtube-reply-item">
                                                        <Link to={`/${reply.user?.userName || 'user'}`}>
                                                            <img
                                                                className="youtube-comment-avatar"
                                                                src={reply.user?.profilePic || 'https://picsum.photos/40/40'}
                                                                alt={reply.user?.userName || 'User'}
                                                            />
                                                        </Link>
                                                        <div className="youtube-comment-content">
                                                            <div className="youtube-comment-header">
                                                                <Link to={`/${reply.user?.userName || 'user'}`} className="youtube-comment-author">
                                                                    {reply.user?.channelName || 'Anonymous'}
                                                                </Link>
                                                                <span className="youtube-comment-time">
                                                                    {formatTimeAgo(reply.createdAt)}
                                                                </span>
                                                            </div>
                                                            <div className="youtube-comment-text">
                                                                {reply.message}
                                                            </div>
                                                            <div className="youtube-comment-actions">
                                                                {reply.user?._id === localStorage.getItem('userId') && (
                                                                    <button
                                                                        className="delete-button"
                                                                        onClick={() => handleDeleteComment(reply._id)}
                                                                    >
                                                                        Delete
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="youtube-sidebar">
                    <div className="youtube-sidebar-content">
                        <div className="youtube-sidebar-title">Up next</div>

                        {suggestedVideos.length > 0 ? (
                            <>
                                {/* Suggested Videos List */}
                                <div className="suggested-videos-list">
                                    {getPaginatedVideos().map((video) => (
                                        <Link key={video._id} to={`/watch/${video._id}`} className="suggested-video-item">
                                            <div className="suggested-video-thumbnail">
                                                <img
                                                    src={video.thumbnail || 'https://picsum.photos/168/94?random=' + video._id}
                                                    alt={video.title}
                                                    onError={(e) => {
                                                        e.target.src = 'https://picsum.photos/168/94?random=' + video._id;
                                                    }}
                                                />
                                                {video.videoDuration && (
                                                    <div className="suggested-video-duration">{video.videoDuration}</div>
                                                )}
                                            </div>
                                            <div className="suggested-video-info">
                                                <div className="suggested-video-title">{video.title}</div>
                                                <div className="suggested-video-channel">
                                                    {video.user?.channelName || 'Unknown Channel'}
                                                </div>
                                                <div className="suggested-video-stats">
                                                    {formatViewCount(video.views || 0)} • {formatTimeAgo(video.createdAt)}
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="suggested-videos-pagination">
                                        <button
                                            className="pagination-arrow"
                                            onClick={handlePreviousPage}
                                            disabled={currentPage === 1}
                                        >
                                            <ChevronLeft />
                                        </button>
                                        <span className="pagination-info">
                                            {currentPage} / {totalPages}
                                        </span>
                                        <button
                                            className="pagination-arrow"
                                            onClick={handleNextPage}
                                            disabled={currentPage === totalPages}
                                        >
                                            <ChevronRight />
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div style={{ color: '#aaa', padding: '20px', textAlign: 'center' }}>
                                No suggested videos available
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Video;