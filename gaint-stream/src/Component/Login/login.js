import React, { useState } from 'react'
import './login.css'
import axios from 'axios'
import { API_ENDPOINTS } from '../../apiConfig'
import { Google as GoogleIcon, Apple as AppleIcon } from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { api } from '../../apiConfig';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';

const Login = () => {
    const [loginField, setLoginField] = useState({ "email": "", "password": "" });
    const [loader, setLoader] = useState(false);
    const navigate = useNavigate();

    const handleOnChangeInput = (event) => {
        setLoginField({
            ...loginField, [event.target.name]: event.target.value
        })
    }

    const handleLoginFun = async () => {
        if (!loginField.email || !loginField.password) {
            toast.error("Please fill all fields");
            return;
        }

        setLoader(true);
        try {
            const response = await api.post(API_ENDPOINTS.auth.login, loginField);
            console.log('Login response:', response);
            
            // Save user data to localStorage
            if (response.data.user) {
                localStorage.setItem('userId', response.data.user.id);
                localStorage.setItem('userName', response.data.user.userName);
                localStorage.setItem('token', 'authenticated'); // Set a flag to indicate login state
            }
            
            setLoader(false);
            toast.success("Login successful!");
            
            // Redirect to home page
            setTimeout(() => {
                // Force app to recheck login state
                window.location.href = '/';
            }, 1000);
        } catch (err) {
            toast.error("Invalid Credentials");
            console.log(err);
            setLoader(false);
        }
    }

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleLoginFun();
        }
    }

    return (
        <div className='login'>
            <div className="login_card">
                <div className="login_header">
                    <h2>Sign in</h2>
                    <Link to="/" className="close_btn">
                        ×
                    </Link>
                </div>

                <form className="login_form" onSubmit={(e) => { e.preventDefault(); handleLoginFun(); }}>
                    <div className="input_group">
                        <input 
                            type="text" 
                            name="email"
                            placeholder="Email or phone number"
                            value={loginField.email}
                            onChange={handleOnChangeInput}
                            onKeyPress={handleKeyPress}
                            className="form_input"
                            required
                            autoComplete="email"
                        />
                    </div>

                    <div className="input_group">
                        <input 
                            type="password" 
                            name="password"
                            placeholder="Password"
                            value={loginField.password}
                            onChange={handleOnChangeInput}
                            onKeyPress={handleKeyPress}
                            className="form_input"
                            required
                            autoComplete="current-password"
                        />
                    </div>

                    <button type="submit" className="login_btn" disabled={loader}>
                        {loader ? "Signing in..." : "Sign in"}
                    </button>
                </form>

                <div className="login_options">
                    <Link to="#" className="forgot_link">Forgot password?</Link>
                </div>

                <div className="login_divider">
                    <span>OR</span>
                </div>

                <div className="social_login">
                    <button className="social_btn google_btn">
                        <GoogleIcon />
                        Continue with Google
                    </button>
                    <button className="social_btn apple_btn">
                        <AppleIcon />
                        Continue with Apple
                    </button>
                </div>

                <div className="signup_prompt">
                    <span>Don't have an account?</span>
                    <Link to="/signup" className="signup_link">
                        Sign up
                    </Link>
                </div>
            </div>
            <ToastContainer />
        </div>
    )
}

export default Login