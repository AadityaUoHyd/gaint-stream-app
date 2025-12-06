import React, { useEffect, useState } from 'react'
import './homePage.css'
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_ENDPOINTS } from '../../apiConfig';
import { Avatar, Typography, IconButton } from '@mui/material';
import { ChevronLeft, ChevronRight } from '@mui/icons-material';

const HomePage = ({ sideNavbar, searchQuery }) => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [startIndex, setStartIndex] = useState(0);
  const [displayCount, setDisplayCount] = useState(30);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const response = await axios.get(API_ENDPOINTS.allVideo);
        console.log(response.data.videos);
        // Sort videos by createdAt in descending order (latest first)
        const sortedVideos = (response.data.videos || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setData(sortedVideos);
        setFilteredData(sortedVideos);
        setLoading(false);
      } catch (err) {
        console.error(err);
      }
    };

    fetchVideos();
  }, []);

  // Filter videos when category or search query changes
  useEffect(() => {
    // Apply category filtering and sorting
    let filtered = [...data];
    
    if (selectedCategory === 'All') {
      // For 'All' category, show latest videos first (already sorted by createdAt)
      // No additional filtering needed
    } else if (selectedCategory === 'Trending') {
      // For 'Trending', sort by views in descending order
      filtered = filtered.sort((a, b) => (b.views || 0) - (a.views || 0));
    } else {
      // For other categories, filter by category type
      filtered = filtered.filter(video => video.videoType === selectedCategory);
    }

    // Filter by search query (search in title)
    if (searchQuery && searchQuery.trim()) {
      filtered = filtered.filter(video =>
        video.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredData(filtered);
  }, [selectedCategory, data, searchQuery]);

  // Reset display count when category changes
  useEffect(() => {
    setDisplayCount(30);
  }, [selectedCategory]);

  // Handle scroll for lazy loading
  const handleScroll = () => {
    if (loadingMore) return;
    
    const scrollHeight = document.documentElement.scrollHeight;
    const scrollTop = document.documentElement.scrollTop;
    const clientHeight = document.documentElement.clientHeight;
    
    // Load more when user is near bottom (within 200px)
    if (scrollTop + clientHeight >= scrollHeight - 200) {
      loadMoreVideos();
    }
  };

  const loadMoreVideos = () => {
    setLoadingMore(true);
    setTimeout(() => {
      setDisplayCount(prev => prev + 30);
      setLoadingMore(false);
    }, 500); // Small delay for better UX
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loadingMore]);

  const categories = [
    "All",
    "Trending",
    "Film & Animation",
    "Autos & Vehicles",
    "Music",
    "Pets & Animals",
    "Sports",
    "Travel & Events",
    "Gaming",
    "People & Blogs",
    "Comedy",
    "Entertainment",
    "News & Politics",
    "Howto & Style",
    "Education",
    "Science & Technology",
    "Nonprofits & Activism",
    "Lifestyle",
    "Food & Cooking",
    "Health & Fitness",
    "Business & Finance",
    "History",
    "Philosophy",
    "Psychology",
    "Sociology",
    "Religion",
    "Art & Culture",
    "Fashion & Beauty",
    "Kids & Parenting",
    "Crime & Law",
    "Motivation & Inspiration",
    "Nature & Environment",
    "Space & Astronomy"
  ];




  const visibleCategories = 8;
  const endIndex = Math.min(startIndex + visibleCategories, categories.length);
  const displayedCategories = categories.slice(startIndex, endIndex);
  const canScrollLeft = startIndex > 0;
  const canScrollRight = endIndex < categories.length;

  console.log('Categories debug:', { startIndex, endIndex, total: categories.length, canScrollLeft, canScrollRight });

  const handlePrevious = () => {
    setStartIndex(Math.max(0, startIndex - 1));
  };

  const handleNext = () => {
    setStartIndex(Math.min(categories.length - visibleCategories, startIndex + 1));
  };

  const formatViewCount = (views) => {
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M views`;
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K views`;
    return `${views} views`;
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

  if (loading) {
    return (
      <div className={sideNavbar ? 'homePage' : 'fullHomePage'}>
        <div className="loading_container">
          <div className="loading_skeleton">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="video_card_skeleton">
                <div className="skeleton_thumbnail"></div>
                <div className="skeleton_info">
                  <div className="skeleton_title"></div>
                  <div className="skeleton_channel"></div>
                  <div className="skeleton_views"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={sideNavbar ? 'homePage' : 'fullHomePage'}>
      {/* Categories Section - Fixed Position */}
      <div className="categories_container mx-2 px-2">
        <IconButton
          className="category_arrow category_arrow_left "
          onClick={handlePrevious}
        >
          <ChevronLeft />
        </IconButton>

        <div className="categories_scroll_wrapper">
          <div className="categories_display">
            {displayedCategories.map((category, index) => (
              <button
                key={startIndex + index}
                className={`category_button ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <IconButton
          className="category_arrow category_arrow_right"
          onClick={handleNext}
        >
          <ChevronRight />
        </IconButton>
      </div>

    {/* Videos Section - Starts After Categories */}
    <div className="videos_section">

      <div className="videos_container">
        {filteredData?.slice(0, displayCount).map((video, index) => (
          <div key={video._id || index} className="video_card" onClick={() => navigate(`/watch/${video._id}`)}>
            <div className="video_thumbnail">
              <img
                src={video.thumbnail || video.thumbnailUrl || 'https://picsum.photos/320/180?random=' + video.id}
                alt={video.title}
                loading="lazy"
                onError={(e) => {
                  e.target.src = 'https://picsum.photos/320/180?random=' + video.id;
                }}
              />
              {video.videoDuration && (
                <div className="video_duration">{video.videoDuration}</div>
              )}
            </div>

            <div className="video_info">
              <div className="video_content_wrapper">
                <div className="video_profilePic">
                  <Link to={`/@${video.user?.userName}`} onClick={(e) => e.stopPropagation()}>
                    <img
                      src={video.user?.profilePic || 'https://picsum.photos/40/40?random=' + video._id}
                      className='h-10 w-10 rounded-full cursor-pointer hover:opacity-80 transition-opacity'
                      alt={video.user?.channelName || 'Channel'}
                    />
                  </Link>
                </div>
                <div className="video_details">
                  <div className="video_title">
                    {video.title}
                  </div>
                  <div className="video_channel">
                    <Link to={`/@${video.user?.userName}`} onClick={(e) => e.stopPropagation()}>
                      {video.user?.channelName || 'Unknown Channel'}
                    </Link>
                  </div>
                  <div className="video_stats">
                    {video.views || video.viewCount || 0} views • {formatTimeAgo(video.createdAt)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
        
        {/* Loading indicator for lazy loading */}
        {loadingMore && (
          <div className="loading_more_container">
            <div className="loading_spinner"></div>
            <p>Loading more videos...</p>
          </div>
        )}
        
        {/* End of videos indicator */}
        {displayCount >= filteredData?.length && filteredData?.length > 0 && (
          <div className="end_of_videos">
            <p>You've reached the end!</p>
          </div>
        )}

        {filteredData.length === 0 && !loading && (
          <div className="no_videos">
            <Typography variant="h6">No videos found</Typography>
            <Typography variant="body2">
              Start uploading videos to see them here
            </Typography>
          </div>
        )}
      </div>
    </div>
  </div>
  );
};

export default HomePage;