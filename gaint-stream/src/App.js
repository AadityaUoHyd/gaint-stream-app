
import './App.css';
import Navbar from './Component/Navbar/navbar';
import Home from './Pages/Home/home';
import Landing from './Pages/Landing/Landing';
import Video from './Pages/Video/video';
import { useState, useEffect } from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import Profile from './Pages/Profile/profile';
import UserProfile from './Pages/UserProfile/userProfile';
import Subscriptions from './Pages/Subscriptions/subscriptions';
import History from './Pages/History/history';
import LikedVideos from './Pages/LikedVideos/likedVideos';
import MyVideos from './Pages/MyVideos/myVideos';
import WatchLater from './Pages/WatchLater/watchLater';
import Settings from './Pages/Settings/settings';
import VideoUpload from './Pages/VideoUpload/videoUpload';
import SignUp from './Pages/SignUp/signUp';
import Login from './Component/Login/login';

function App() {
  const [sideNavbar, setSideNavbar] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Check if user is logged in
    const checkLoginStatus = () => {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      
      console.log('Checking login status:', { token: !!token, userId: !!userId });
      
      if (token && userId) {
        setIsLoggedIn(true);
      } else {
        setIsLoggedIn(false);
      }
      setLoading(false);
    };

    checkLoginStatus();

    // Listen for storage changes (for login from other tabs)
    window.addEventListener('storage', checkLoginStatus);
    
    // Custom event listener for login updates
    window.addEventListener('loginStateChange', checkLoginStatus);

    return () => {
      window.removeEventListener('storage', checkLoginStatus);
      window.removeEventListener('loginStateChange', checkLoginStatus);
    };
  }, []);

  const setSideNavbarFunc = (value) => {
    setSideNavbar(value);
  };

  if (loading) {
    return (
      <div className="app_loading">
        <div className="loading_spinner"></div>
      </div>
    );
  }

  return (
    <div className="App">
      {isLoggedIn && <Navbar setSideNavbarFunc={setSideNavbarFunc} sideNavbar={sideNavbar} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />}
      <Routes>
        <Route 
          path='/' 
          element={isLoggedIn ? <Home sideNavbar={sideNavbar} searchQuery={searchQuery} /> : <Landing />} 
        />
        <Route 
          path='/home' 
          element={isLoggedIn ? <Home sideNavbar={sideNavbar} searchQuery={searchQuery} /> : <Navigate to="/" replace />} 
        />
        <Route path='/watch/:id' element={<Video />} />
        <Route path='/shorts' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/subscriptions' element={<Subscriptions />} />
        <Route path='/history' element={<History />} />
        <Route path='/liked' element={<LikedVideos />} />
        <Route path='/playlists' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/your-videos' element={<MyVideos />} />
        <Route path='/watch-later' element={<WatchLater />} />
        <Route path='/trending' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/shopping' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/music' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/movies' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/live' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/gaming' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/news' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/sports' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/learning' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/fashion' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/podcasts' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/premium' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/kids' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/report-history' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/help' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/feedback' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/about' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/press' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/copyright' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/contact' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/creators' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/advertise' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/developers' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/terms' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/privacy' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/policy' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/how-giantstream-works' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/test-new' element={<div className="coming-soon-container"><h2>Yet to be implemented. This feature coming soon.</h2></div>} />
        <Route path='/:userName' element={<UserProfile sideNavbar={sideNavbar} />} />
        <Route path='/settings' element={<Settings sideNavbar={sideNavbar} />} />
        <Route path='/upload' element={<VideoUpload />} />
        <Route path='/:id/upload' element={<VideoUpload />} />
        <Route path='/signup' element={<SignUp />} />
        <Route path='/login' element={<Login />} />
      </Routes>
    </div>
  );
}

export default App;
