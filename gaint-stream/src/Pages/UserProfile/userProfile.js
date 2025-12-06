import React, { useState, useEffect, useCallback } from 'react'
import './profile.css';
import SideNavbar from '../../Component/SideNavbar/sideNavbar';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';
import { Link, useParams } from 'react-router-dom';
import { API_ENDPOINTS } from '../../apiConfig';
import axios from 'axios';
import { User2Icon } from 'lucide-react';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import PersonRemoveIcon from '@mui/icons-material/PersonRemove';

const UserProfile = ({ sideNavbar }) => {
    const { userName } = useParams();
    const [data, setData] = useState([]);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [subscriberCount, setSubscriberCount] = useState(0);

    // Remove @ symbol if present, then fetch profile data
    const cleanUserName = userName?.startsWith('@') ? userName.slice(1) : userName;

    const fetchProfileData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch user details and videos by username
            const response = await axios.get(API_ENDPOINTS.user.getByUserName(cleanUserName), {
                withCredentials: true
            });

            if (response.data.success) {
                setUser(response.data.user);
                setData(response.data.user.videos || []);
                setSubscriberCount(response.data.user.subscribers || 0);
                
                console.log('User profile data fetched:', response.data.user);
                console.log('Total views from backend:', response.data.user.totalViews);
                console.log('Video count from backend:', response.data.user.videoCount);
                
                // Check if current user is subscribed
                const currentUserId = localStorage.getItem('userId');
                console.log('Current user ID:', currentUserId);
                console.log('Subscribers list:', response.data.user.subscribersList);
                
                if (currentUserId && response.data.user.subscribersList) {
                    // Handle both ObjectId and populated subscriber data
                    const currentUserIdStr = currentUserId.toString();
                    const isCurrentlySubscribed = response.data.user.subscribersList.some(
                        subscriber => {
                            // Handle both ObjectId string and populated object
                            const subscriberId = subscriber._id ? subscriber._id.toString() : subscriber.toString();
                            console.log('Comparing:', subscriberId, 'with', currentUserIdStr);
                            return subscriberId === currentUserIdStr;
                        }
                    );
                    console.log('Is subscribed:', isCurrentlySubscribed);
                    setIsSubscribed(isCurrentlySubscribed);
                } else {
                    console.log('No current user ID or subscribers list');
                    setIsSubscribed(false);
                }
                
                console.log('User profile data fetched:', response.data.user);
            } else {
                setError('User not found');
            }

        } catch (err) {
            console.error('Error fetching profile data:', err);
            setError('Failed to load profile data');
        } finally {
            setLoading(false);
        }
    }, [cleanUserName]);

    const handleSubscribe = async () => {
        const currentUserId = localStorage.getItem('userId');
        console.log('Subscribe clicked - Current user ID:', currentUserId);
        console.log('Subscribe clicked - Channel user ID:', user._id);
        
        if (!currentUserId) {
            alert('Please login to subscribe');
            return;
        }

        try {
            const response = await axios.post(`${API_ENDPOINTS.auth.base}/subscribe/${user._id}`, {
                userId: currentUserId
            }, { withCredentials: true });

            console.log('Subscribe response:', response.data);

            if (response.data.success) {
                setIsSubscribed(response.data.subscribed);
                setSubscriberCount(response.data.subscribers);
                console.log('Subscription updated - Subscribed:', response.data.subscribed, 'Count:', response.data.subscribers);
            }
        } catch (error) {
            console.error('Subscribe error:', error);
            alert('Failed to update subscription status');
        }
    };

    useEffect(() => {
        if (cleanUserName) {
            fetchProfileData();
        }
    }, [cleanUserName, fetchProfileData]);

    if (loading) {
        return (
            <div className='profile'>
                <SideNavbar sideNavbar={sideNavbar} />
                <div className={sideNavbar ? "profile_page" : "profile_page_inactive"}>
                    <div className="profile_loading">
                        <div className="loading_spinner"></div>
                        <p>Loading profile...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className='profile'>
                <SideNavbar sideNavbar={sideNavbar} />
                <div className={sideNavbar ? "profile_page" : "profile_page_inactive"}>
                    <div className="profile_error">
                        <p>{error}</p>
                    </div>
                </div>
            </div>
        );
    }

    const currentUserId = localStorage.getItem('userId');
    const isOwnProfile = currentUserId === user._id.toString();

    return (
        <div className='profile'>
            <SideNavbar sideNavbar={sideNavbar} />

            <div className={sideNavbar ? "profile_page" : "profile_page_inactive"}>

                <div className="profile_top_section">
                    <div className="profile_top_section_img_container">
                        {user?.profilePic ? (
                            <img
                                className='profile_top_section_img'
                                src={user.profilePic}
                                alt="Profile"
                            />
                        ) : (
                            <User2Icon size={80} color="white" className="profile_default_icon" />
                        )}
                    </div>

                    <div className="profile_details">
                        <h1 className="profile_channel_name">{user?.channelName || 'Unknown Channel'}</h1>
                        <p className="profile_username">@{user?.userName || 'unknown'}</p>
                        <p className="profile_bio">{user?.about || 'No bio available'}</p>

                        <div className="profile_stats">
                            <div className="stat_item">
                                <span className="stat_number">{user?.videoCount || data?.length || 0}</span>
                                <span className="stat_label">Videos</span>
                            </div>
                            <div className="stat_item">
                                <span className="stat_number">{subscriberCount}</span>
                                <span className="stat_label">Subscribers</span>
                            </div>
                            <div className="stat_item">
                                <span className="stat_number">{user?.totalViews || 0}</span>
                                <span className="stat_label">Total Views</span>
                            </div>
                        </div>

                        {/* Subscribe Button */}
                        {!isOwnProfile && (
                            <button 
                                className={`profile_subscribe_button ${isSubscribed ? 'subscribed' : ''}`}
                                onClick={handleSubscribe}
                            >
                                {isSubscribed ? (
                                    <>
                                        <PersonRemoveIcon />
                                        Subscribed
                                    </>
                                ) : (
                                    <>
                                        <PersonAddIcon />
                                        Subscribe
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>

                <div className="profile_videos">
                    <div className="profile_videos_title">Videos &nbsp; <ArrowRightIcon /></div>

                    <div className="profileVideos">
                        {data && data.length > 0 ? (
                            data.map((item, key) => (
                                <Link key={key} to={`/watch/${item._id}`} className="profileVideo_block">
                                    <div className="video_thumbnail">
                                        {item.thumbnail ? (
                                            <>
                                                <img src={item.thumbnail} alt={item.title} />
                                                {item.videoDuration && (
                                                    <div className="video_duration">{item.videoDuration}</div>
                                                )}
                                            </>
                                        ) : (
                                            <div className="thumbnail_icon_wrapper">
                                                <User2Icon size={60} color="white" />
                                                {item.videoDuration && (
                                                    <div className="video_duration">{item.videoDuration}</div>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    <div className="video_info">
                                        <h3 className="video_title">{item.title}</h3>
                                        <p className="video_views">{item.views || item.viewCount || 0} views</p>
                                        <p className="video_date">{new Date(item.createdAt).toLocaleDateString()}</p>
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <div className="no_videos">
                                <p>No videos uploaded yet</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default UserProfile
