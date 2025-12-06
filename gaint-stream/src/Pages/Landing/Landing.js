import React, { useState, useEffect } from 'react';
import './landing.css';
import { Link } from 'react-router-dom';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary';
import SubscriptionsIcon from '@mui/icons-material/Subscriptions';
import HistoryIcon from '@mui/icons-material/History';
import SlideshowIcon from '@mui/icons-material/Slideshow';
import { Button, Typography } from '@mui/material';
import axios from 'axios';
import { API_ENDPOINTS } from '../../apiConfig';

const Landing = () => {
  const [featuredVideos, setFeaturedVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch real videos from backend
    const fetchVideos = async () => {
      try {
        const response = await axios.get(API_ENDPOINTS.allVideo);
        if (response.data.success) {
          // Sort videos by createdAt in descending order (latest first) and take first 3
          const videos = response.data.videos
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 3)
            .map(video => ({
              id: video._id,
              title: video.title,
              thumbnail: video.thumbnail,
              channel: video.user?.channelName || 'Unknown Channel',
              views: video.views || 0,
              timestamp: formatTimeAgo(video.createdAt),
              duration: "0:00" // You might want to add duration to video schema
            }));
          setFeaturedVideos(videos);
        }
      } catch (error) {
        console.error('Error fetching videos:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, []);

  // Helper function to format time (you can reuse from video.js)
  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();

    // Convert to IST (UTC+5:30)
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istDate = new Date(date.getTime() + istOffset);
    const istNow = new Date(now.getTime() + istOffset);

    const diffTime = Math.abs(istNow - istDate);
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

    return istDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: istDate.getFullYear() !== istNow.getFullYear() ? 'numeric' : undefined
    });
  };

  // Helper function to format view count
  const formatViewCount = (views) => {
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M views`;
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K views`;
    return `${views} views`;
  };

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


  return (
    <div className="landing">
      {/* Hero Section */}
      <section className="hero_section">
        <div className="hero_content">
          <div className="hero_logo">
            <img src="/logo.png" alt="GiantStream" className="logo_img" />
            <Typography variant="h2" className="hero_title">GiantStream</Typography>
          </div>

          <Typography variant="h5" className="hero_subtitle">
            Discover, Watch, and Share Amazing Videos
          </Typography>

          <div className="hero_actions">
            <Link to="/signup">
              <Button variant="contained" className="cta_button primary">
                Get Started
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outlined" className="cta_button secondary">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features_section">
        <div className="container">
          <Typography variant="h3" className="section_title">
            Why Choose GiantStream?
          </Typography>

          <div className="features_grid">
            <div className="feature_card">
              <VideoLibraryIcon className="feature_icon" />
              <Typography variant="h6">Unlimited Content</Typography>
              <Typography variant="body2">
                Access millions of videos across every category imaginable
              </Typography>
            </div>

            <div className="feature_card">
              <SlideshowIcon className="feature_icon" />
              <Typography variant="h6">Upload & Share</Typography>
              <Typography variant="body2">
                Share your own videos with the world and build your audience
              </Typography>
            </div>

            <div className="feature_card">
              <SubscriptionsIcon className="feature_icon" />
              <Typography variant="h6">Subscribe & Follow</Typography>
              <Typography variant="body2">
                Stay updated with your favorite creators and channels
              </Typography>
            </div>

            <div className="feature_card">
              <ThumbUpIcon className="feature_icon" />
              <Typography variant="h6">Like, Comment</Typography>
              <Typography variant="body2">
                Get Likes and Comments on your videos
              </Typography>
            </div>

            

            <div className="feature_card">
              <HistoryIcon className="feature_icon" />
              <Typography variant="h6">Watch History</Typography>
              <Typography variant="body2">
                Keep track of everything you've watched and pick up where you left off
              </Typography>
            </div>

            <div className="feature_card">
              <LightbulbIcon className="feature_icon" />
              <Typography variant="h6">Learn</Typography>
              <Typography variant="body2">
                Learn, Fun and Grow with us.
              </Typography>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories_section">
        <div className="container">
          <Typography variant="h3" className="section_title">
            Explore Categories
          </Typography>

          <div className="categories_grid">
            {categories.map((category, index) => (
              <button key={index} className="category_card">
                <Typography variant="body1">{category}</Typography>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Videos Section */}
      <section className="featured_section">
        <div className="container">
          <Typography variant="h3" className="section_title">
            Featured Videos
          </Typography>

          {loading ? (
            <div className="loading_grid">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="video_skeleton">
                  <div className="skeleton_thumbnail"></div>
                  <div className="skeleton_info">
                    <div className="skeleton_title"></div>
                    <div className="skeleton_meta"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="featured_videos">
              {featuredVideos.map((video) => (
                <Link key={video.id} to={`/video/${video.id}`} className="featured_video_link">
                  <div className="featured_video">
                    <div className="video_thumbnail">
                      <img src={video.thumbnail} alt={video.title} />
                      <div className="video_duration">{video.videoDuration || '0:00'}</div>
                      <div className="play_overlay">
                        <PlayArrowIcon />
                      </div>
                    </div>

                    <div className="video_info">
                      <Typography variant="h6" className="video_title">
                        {video.title}
                      </Typography>
                      <Typography variant="body2" className="video_channel">
                        {video.channel}
                      </Typography>
                      <Typography variant="body2" className="video_stats">
                        {formatViewCount(video.views)} • {video.timestamp}
                      </Typography>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta_section">
        <div className="container">
          <Typography variant="h3" className="cta_title">
            Ready to Start Watching?
          </Typography>
          <Typography variant="h6" className="cta_subtitle">
            Join millions of users discovering amazing content every day
          </Typography>

          <div className="cta_actions">
            <Link to="/signup">
              <Button variant="contained" size="large" className="cta_button primary">
                Create Free Account
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outlined" size="large" className="cta_button secondary">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing_footer">
        <div className="container">
          <div className="footer_content">
            <div className="footer_section">

              <Typography variant="h6">GiantStream</Typography>
              <Typography>
                Your premier video sharing platform
              </Typography>
              <span variant="body2">
                Developed by - <a href="https://github.com/AadityaUoHyd">Aaditya B Chatterjee</a>
              </span>
            </div>

            <div className="footer_section">
              <Typography variant="h6">Features</Typography>
              <Typography variant="body2">Video Upload</Typography>
              <Typography variant="body2">Live Streaming</Typography>
              <Typography variant="body2">Analytics</Typography>
            </div>

            <div className="footer_section">
              <Typography variant="h6">Support</Typography>
              <Typography variant="body2">Help Center</Typography>
              <Typography variant="body2">Community</Typography>
              <Typography variant="body2">Safety</Typography>
            </div>

            <div className="footer_section">
              <Typography variant="h6">Legal</Typography>
              <Typography variant="body2">Terms</Typography>
              <Typography variant="body2">Privacy</Typography>
              <Typography variant="body2">Copyright</Typography>
            </div>
          </div>

          <Typography variant="body2" className="footer_copyright">
            © {new Date().getFullYear()} GiantStream. All rights reserved.
          </Typography>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
