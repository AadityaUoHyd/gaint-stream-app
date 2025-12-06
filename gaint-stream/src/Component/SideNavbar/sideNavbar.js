import React from 'react'
import './sideNavbar.css'
import HomeIcon from '@mui/icons-material/Home';
import SmartDisplayOutlinedIcon from '@mui/icons-material/SmartDisplayOutlined';
import HistoryIcon from '@mui/icons-material/History';
import SubscriptionsIcon from '@mui/icons-material/Subscriptions';
import PlaylistPlayIcon from '@mui/icons-material/PlaylistPlay';
import WatchLaterIcon from '@mui/icons-material/WatchLater';
import SwitchVideoIcon from '@mui/icons-material/SwitchVideo';
import ThumbUpAltIcon from '@mui/icons-material/ThumbUpAlt';
import ExploreIcon from '@mui/icons-material/Explore';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import MusicNoteOutlinedIcon from '@mui/icons-material/MusicNoteOutlined';
import MovieOutlinedIcon from '@mui/icons-material/MovieOutlined';
import LiveTvOutlinedIcon from '@mui/icons-material/LiveTvOutlined';
import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';
import NewspaperOutlinedIcon from '@mui/icons-material/NewspaperOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import CheckroomOutlinedIcon from '@mui/icons-material/CheckroomOutlined';
import PodcastsOutlinedIcon from '@mui/icons-material/PodcastsOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import HelpOutlineOutlinedIcon from '@mui/icons-material/HelpOutlineOutlined';
import FeedbackOutlinedIcon from '@mui/icons-material/FeedbackOutlined';
import MonetizationOnOutlinedIcon from '@mui/icons-material/MonetizationOnOutlined';
import MusicVideoOutlinedIcon from '@mui/icons-material/MusicVideoOutlined';
import ChildCareOutlinedIcon from '@mui/icons-material/ChildCareOutlined';
import { Link } from 'react-router-dom';

const SideNavbar = ({sideNavbar}) => {
    const userId = localStorage.getItem('userId');
    
    return (
        <div className={sideNavbar?"home-sideNavbar":"homeSideNavbarHide"}>
            {/* Main Navigation */}
            <div className="sidebar_section">
                <Link to="/" className="sidebar_item">
                    <HomeIcon />
                    <span>Home</span>
                </Link>
                <Link to="/shorts" className="sidebar_item">
                    <SwitchVideoIcon />
                    <span>Shorts</span>
                </Link>
                <Link to="/subscriptions" className="sidebar_item">
                    <SubscriptionsIcon />
                    <span>My Subscriptions</span>
                </Link>
            </div>

            {/* You Section */}
            <div className="sidebar_section">
                <h3 className="sidebar_header">You</h3>
                <Link to="/history" className="sidebar_item">
                    <HistoryIcon />
                    <span>History</span>
                </Link>
                {!userId ? (
                    <div className="sidebar_item signin_prompt">
                        <span>Sign in to like videos, comment, and subscribe.</span>
                        <Link to="/login" className="signin_button">Sign in</Link>
                    </div>
                ) : (
                    <>
                        <Link to="/playlists" className="sidebar_item">
                            <PlaylistPlayIcon />
                            <span>Your playlists</span>
                        </Link>
                        <Link to="/your-videos" className="sidebar_item">
                            <SmartDisplayOutlinedIcon />
                            <span>Your videos</span>
                        </Link>
                        <Link to="/watch-later" className="sidebar_item">
                            <WatchLaterIcon />
                            <span>Watch later</span>
                        </Link>
                        <Link to="/liked" className="sidebar_item">
                            <ThumbUpAltIcon />
                            <span>Liked videos</span>
                        </Link>
                    </>
                )}
            </div>

            {/* Explore Section */}
            <div className="sidebar_section">
                <h3 className="sidebar_header">Explore</h3>
                <Link to="/trending" className="sidebar_item">
                    <ExploreIcon />
                    <span>Trending</span>
                </Link>
                <Link to="/shopping" className="sidebar_item">
                    <ShoppingBagOutlinedIcon />
                    <span>Shopping</span>
                </Link>
                <Link to="/music" className="sidebar_item">
                    <MusicNoteOutlinedIcon />
                    <span>Music</span>
                </Link>
                <Link to="/movies" className="sidebar_item">
                    <MovieOutlinedIcon />
                    <span>Movies</span>
                </Link>
                <Link to="/live" className="sidebar_item">
                    <LiveTvOutlinedIcon />
                    <span>Live</span>
                </Link>
                <Link to="/gaming" className="sidebar_item">
                    <SportsEsportsOutlinedIcon />
                    <span>Gaming</span>
                </Link>
                <Link to="/news" className="sidebar_item">
                    <NewspaperOutlinedIcon />
                    <span>News</span>
                </Link>
                <Link to="/sports" className="sidebar_item">
                    <EmojiEventsOutlinedIcon />
                    <span>Sports</span>
                </Link>
                <Link to="/learning" className="sidebar_item">
                    <LightbulbOutlinedIcon />
                    <span>Learning</span>
                </Link>
                <Link to="/fashion" className="sidebar_item">
                    <CheckroomOutlinedIcon />
                    <span>Fashion & Beauty</span>
                </Link>
                <Link to="/podcasts" className="sidebar_item">
                    <PodcastsOutlinedIcon />
                    <span>Podcasts</span>
                </Link>
            </div>

            {/* More from GiantStream */}
            <div className="sidebar_section">
                <h3 className="sidebar_header">More </h3>
                <Link to="/premium" className="sidebar_item">
                    <MonetizationOnOutlinedIcon />
                    <span>GiantStream Premium</span>
                </Link>
                <Link to="/music" className="sidebar_item">
                    <MusicVideoOutlinedIcon />
                    <span>GiantStream Music</span>
                </Link>
                <Link to="/kids" className="sidebar_item">
                    <ChildCareOutlinedIcon />
                    <span>GiantStream Kids</span>
                </Link>
            </div>

            {/* Settings Section */}
            <div className="sidebar_section">
                <Link to="/settings" className="sidebar_item">
                    <SettingsOutlinedIcon />
                    <span>Settings</span>
                </Link>
                <Link to="/report-history" className="sidebar_item">
                    <FlagOutlinedIcon />
                    <span>Report history</span>
                </Link>
                <Link to="/help" className="sidebar_item">
                    <HelpOutlineOutlinedIcon />
                    <span>Help</span>
                </Link>
                <Link to="/feedback" className="sidebar_item">
                    <FeedbackOutlinedIcon />
                    <span>Send feedback</span>
                </Link>
            </div>

            {/* Footer */}
            <div className="sidebar_footer">
                <div className="footer_links">
                    <Link to="/about" className="footer_link">About</Link>
                    <Link to="/press" className="footer_link">Press</Link>
                    <Link to="/copyright" className="footer_link">Copyright</Link>
                    <Link to="/contact" className="footer_link">Contact us</Link>
                    <Link to="/creators" className="footer_link">Creators</Link>
                    <Link to="/advertise" className="footer_link">Advertise</Link>
                    <Link to="/developers" className="footer_link">Developers</Link>
                </div>
                <div className="footer_links">
                    <Link to="/terms" className="footer_link">Terms</Link>
                    <Link to="/privacy" className="footer_link">Privacy</Link>
                    <Link to="/policy" className="footer_link">Policy & Safety</Link>
                    <Link to="/how-giantstream-works" className="footer_link">How GiantStream works</Link>
                    <Link to="/test-new" className="footer_link">Test new features</Link>
                </div>
                <div className="footer_copyright">
                    © {new Date().getFullYear()} GiantStream
                </div>
            </div>
        </div>
    )
}

export default SideNavbar