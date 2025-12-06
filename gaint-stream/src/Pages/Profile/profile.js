import React, { useState, useEffect, useCallback } from 'react'
import './profile.css';
import SideNavbar from '../../Component/SideNavbar/sideNavbar';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';
import { Link, useParams } from 'react-router-dom';
import { API_ENDPOINTS } from '../../apiConfig';
import axios from 'axios';
import { User2Icon } from 'lucide-react';

const Profile = ({ sideNavbar }) => {
    const { id } = useParams();
    const [data, setData] = useState([]);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchProfileData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            // Get current user ID from localStorage if id is "profile"
            const userId = id === 'profile' ? localStorage.getItem('userId') : id;

            if (!userId) {
                setError('User not found');
                setLoading(false);
                return;
            }

            // Fetch user details
            const userResponse = await axios.get(API_ENDPOINTS.auth.getUserById(userId), {
                withCredentials: true
            });

            // Fetch user videos
            const videosResponse = await axios.get(API_ENDPOINTS.user.getVideos(userId), {
                withCredentials: true
            });

            setUser(userResponse.data.user);
            setData(videosResponse.data.videos || []);
            console.log('Profile data fetched:', { user: userResponse.data.user, videos: videosResponse.data.videos });

        } catch (err) {
            console.error('Error fetching profile data:', err);
            setError('Failed to load profile data');
        } finally {
            setLoading(false);
        }
    }, [id])

    useEffect(() => {
        if (id) {
            fetchProfileData();
        }
    }, [id, fetchProfileData])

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
                        <p className="profile_email">{user?.email}</p>
                        <p className="profile_bio">{user?.about || 'No bio available'}</p>

                        <div className="profile_stats">
                            <div className="stat_item">
                                <span className="stat_number">{data?.length || 0}</span>
                                <span className="stat_label">Videos</span>
                            </div>
                            <div className="stat_item">
                                <span className="stat_number">{user?.subscribers || 0}</span>
                                <span className="stat_label">Subscribers</span>
                            </div>
                            <div className="stat_item">
                                <span className="stat_number">{user?.totalViews || 0}</span>
                                <span className="stat_label">Total Views</span>
                            </div>
                        </div>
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
                                            <img src={item.thumbnail} alt={item.title} />
                                        ) : (
                                            <div className="thumbnail_icon_wrapper">
                                                <User2Icon size={60} color="white" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="video_info">
                                        <h3 className="video_title">{item.title}</h3>
                                        <p className="video_views">{item.viewCount || 0} views</p>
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

export default Profile