import React, { useState, useEffect, useRef } from 'react'
import './navbar.css';
import MenuIcon from '@mui/icons-material/Menu';
import KeyboardVoiceIcon from '@mui/icons-material/KeyboardVoice';
import VideoCallIcon from '@mui/icons-material/VideoCall';
import SearchIcon from '@mui/icons-material/Search';
import { TextField, InputAdornment } from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import SettingsIcon from '@mui/icons-material/Settings';
import { Link, useNavigate } from 'react-router-dom';
import Login from '../Login/login';
import Notifications from '../Notifications/notifications';
import axios from 'axios';
import { API_ENDPOINTS } from '../../apiConfig';
import { User } from "lucide-react";

const Navbar = ({ setSideNavbarFunc, sideNavbar, searchQuery, setSearchQuery }) => {
  const [userPic, setUserPic] = useState(null);
  const [user, setUser] = useState(null);
  const [navbarModal, setNavbarModal] = useState(false);
  const [login, setLogin] = useState(false);
  const [isLogedIn, setIsLogedIn] = useState(false)
  const modalRef = useRef(null);
  const navigate = useNavigate();

  const handleClickModal = () => {
    setNavbarModal(prev => !prev);
  }
  const sideNavbarFunc = () => {
    setSideNavbarFunc(!sideNavbar)
  }

  const setLoginModal = () => {
    setLogin(false);
  }

  const onclickOfPopUpOption = (button) => {
    setNavbarModal(false);

    if (button === "login") {
      setLogin(true);
    } else if (button === "profile") {
      const userName = localStorage.getItem('userName');
      if (userName) {
        navigate(`/@${userName}`);
      } else {
        navigate('/profile'); 
      }
    } else if (button === "settings") {
      navigate('/settings');
    } else if (button === "logout") {
      localStorage.clear();
      getLogoutFun();
      setTimeout(() => {
        navigate('/')
        window.location.reload();
      }, 2000);
    }
  }

  const getLogoutFun = async () => {
    axios.post(API_ENDPOINTS.auth.logout, {}, { withCredentials: true }).then((res) => {
      console.log("Logout ")
    }).catch(err => {
      console.log(err)
    })
  }

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    setIsLogedIn(userId !== null);
    
    let userProfilePic = localStorage.getItem("userProfilePic");
    if (userProfilePic !== null) {
      setUserPic(userProfilePic);
    }

    // Fetch current user data to get latest profile picture
    if (userId) {
      axios.get(API_ENDPOINTS.auth.getUserById(userId))
        .then(response => {
          if (response.data.user && response.data.user.profilePic) {
            setUserPic(response.data.user.profilePic);
            setUser(response.data.user);
            localStorage.setItem("userProfilePic", response.data.user.profilePic);
          }
        })
        .catch(err => {
          console.log('Error fetching user data:', err);
        });
    }

    // Add outside click handler
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        setNavbarModal(false);
      }
    };

    if (navbarModal) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [navbarModal])


  return (
    <div className='navbar'>

      <div className="navbar-left">
        <div className="navbarHamberger" onClick={sideNavbarFunc}>
          <MenuIcon sx={{ color: "white" }} />
        </div>

        <Link to={'/'} className="navbar_giantstreamImg">
          <img src="/logo.png" alt="Logo" height={"25px"} width={"25px"} />
          <div className='navbar_utubeTitle'>&nbsp;GiantStream</div>
        </Link>

      </div>

      <div className="navbar-middle">
        <TextField
          variant="outlined"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="navbar_search"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: "#aaa" }} />
              </InputAdornment>
            ),
          }}
        />
        <div className="navbar_mike">
          <KeyboardVoiceIcon sx={{ color: "white" }} />
        </div>
      </div>

      <div className="navbar-right">

        <Link to={'/upload'}>
          <VideoCallIcon sx={{ fontSize: "30px", cursor: "pointer", color: "white" }} />
        </Link>

        <Notifications />

        <div onClick={handleClickModal} className='navbar-right-logo'>
          {userPic ? (
            <img src={userPic} className="rounded-full" alt="User" />
          ) : (
            <User color="white" size={28} />
          )}
        </div>


        {navbarModal &&
          <div className='navbar-modal' ref={modalRef}>
            {isLogedIn ? (
              <div className='navbar-modal-option' onClick={() => onclickOfPopUpOption("profile")}>
                <PersonIcon sx={{ color: "white", marginRight: "10px" }} />
                <span>Profile</span>
              </div>
            ) : (
              <div className='navbar-modal-option' onClick={() => onclickOfPopUpOption("login")}>
                <PersonIcon sx={{ color: "white", marginRight: "10px" }} />
                <span>Login</span>
              </div>
            )}
            {isLogedIn && (
              <div className='navbar-modal-option' onClick={() => onclickOfPopUpOption("settings")}>
                <SettingsIcon sx={{ color: "white", marginRight: "10px" }} />
                <span>Settings</span>
              </div>
            )}
            {isLogedIn && (
              <div className='navbar-modal-option navbar-modal-option-logout' onClick={() => onclickOfPopUpOption("logout")}>
                <LogoutIcon sx={{ color: "white", marginRight: "10px" }} />
                <span>Logout</span>
              </div>
            )}
          </div>
        }

      </div>

      {
        login && <Login setLoginModal={setLoginModal} />
      }
    </div>
  )
}

export default Navbar