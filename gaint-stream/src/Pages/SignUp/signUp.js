import React, { useState } from 'react'
import './signUp.css';
import GoogleIcon from '@mui/icons-material/Google';
import FacebookIcon from '@mui/icons-material/Facebook';
import AppleIcon from '@mui/icons-material/Apple';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Upload, Check, X } from 'lucide-react';
import { API_ENDPOINTS } from '../../apiConfig';

const SignUp = () => {
    const [uploadedImageUrl, setUploadedImageUrl] = useState(null);
    const [signUpField, setSignUpField] = useState({ 
        "channelName": "", 
        "userName": "", 
        "email": "",
        "password": "", 
        "confirmPassword": "",
        "about": "", 
        "profilePic": uploadedImageUrl 
    });
    const [progressBar, setProgressBar] = useState(false);
    const navigate = useNavigate();

    const handleInputField = (event) => {
        setSignUpField({
            ...signUpField, [event.target.name]: event.target.value
        })
    }

    const uploadImage = async (e) => {
        const files = e.target.files;
        if (!files[0]) return;
        
        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!allowedTypes.includes(files[0].type)) {
            toast.error("Please upload a valid image file (JPEG, PNG, GIF, or WebP)");
            return;
        }
        
        // Validate file size (max 5MB)
        if (files[0].size > 5 * 1024 * 1024) {
            toast.error("Image size should be less than 5MB");
            return;
        }
        
        // Create local preview immediately
        const localPreview = URL.createObjectURL(files[0]);
        setUploadedImageUrl(localPreview);
        setSignUpField({
            ...signUpField, "profilePic": localPreview
        });
        
        // Try backend upload first (more reliable)
        try {
            setProgressBar(true);
            const backendFormData = new FormData();
            backendFormData.append('profileImage', files[0]);
            
            const backendResponse = await axios.post(
                API_ENDPOINTS.auth.uploadProfile,
                backendFormData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );
            
            if (backendResponse.data.success) {
                const imageUrl = backendResponse.data.profilePic;
                URL.revokeObjectURL(localPreview);
                setUploadedImageUrl(imageUrl);
                setSignUpField({
                    ...signUpField, "profilePic": imageUrl
                });
                toast.success("Image uploaded successfully!");
                console.log('Backend upload successful:', imageUrl);
            }
        } catch (backendErr) {
            console.log('Backend upload failed, trying direct Cloudinary:', backendErr);
            
            // Fallback to direct Cloudinary upload
            const data = new FormData();
            data.append('file', files[0]);
            data.append('upload_preset', 'giantstream_profile');
            
            try {
                const response = await axios.post(
                    `https://api.cloudinary.com/v1_1/${process.env.REACT_APP_CLOUDINARY_CLOUD_NAME}/image/upload`, 
                    data,
                    {
                        headers: {
                            'Content-Type': 'multipart/form-data'
                        }
                    }
                );
                
                setProgressBar(false);
                
                // Clean up local preview
                URL.revokeObjectURL(localPreview);
                
                const imageUrl = response.data.secure_url;
                setUploadedImageUrl(imageUrl);
                setSignUpField({
                    ...signUpField, "profilePic": imageUrl
                });
                toast.success("Image uploaded successfully!");
                console.log('Cloudinary upload successful:', imageUrl);
            } catch (err) {
                console.log('Cloudinary Error:', err.response?.data || err);
                setProgressBar(false);
                toast.error("Image upload failed. Please try again.");
                // Keep the blob URL as fallback but warn user
                setSignUpField({
                    ...signUpField, "profilePic": localPreview
                });
            }
        } finally {
            setProgressBar(false);
        }
    }

    const validateForm = () => {
        if (!signUpField.channelName || !signUpField.userName || !signUpField.email || 
            !signUpField.password || !signUpField.confirmPassword) {
            toast.error("Please fill all required fields");
            return false;
        }
        
        if (signUpField.password !== signUpField.confirmPassword) {
            toast.error("Passwords do not match");
            return false;
        }
        
        if (signUpField.password.length < 6) {
            toast.error("Password must be at least 6 characters");
            return false;
        }
        
        return true;
    }

    const handleSignup = async () => {
        if (!validateForm()) return;

        const { confirmPassword, ...signupData } = signUpField;
        console.log('Attempting signup to:', API_ENDPOINTS.auth.signup);
        console.log('Signup data:', signupData);
        
        try {
            setProgressBar(true);
            const response = await axios.post(API_ENDPOINTS.auth.signup, signupData);
            console.log('Signup response:', response);
            setProgressBar(false);
            toast.success("Account created successfully!");
            
            // Save user data to localStorage for immediate login
            if (response.data.user) {
                localStorage.setItem('userId', response.data.user.id);
                localStorage.setItem('userName', response.data.user.userName);
            }
            
            setTimeout(() => {
                navigate('/');
            }, 2000);
        } catch (err) {
            setProgressBar(false);
            console.log('Signup error:', err);
            toast.error(err.response?.data?.message || "Signup failed");
        }
    }

    return (
        <motion.div 
            className='signUp'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            <div className="signup_overlay"></div>
            <motion.div 
                className="signup_card"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
            >
                <motion.div 
                    className="signup_header"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                >
                    <h2>Create your account</h2>
                    <Link to="/" className="close_btn">
                        <X size={24} />
                    </Link>
                </motion.div>

                <div className="signup_form">
                    <motion.div 
                        className="image_upload_section"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, delay: 0.4 }}
                    >
                        <div className="image_preview">
                            <AnimatePresence mode="wait">
                                {uploadedImageUrl ? (
                                    <motion.img
                                        key="uploaded"
                                        src={uploadedImageUrl} 
                                        alt="Profile"
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.8 }}
                                        transition={{ duration: 0.3 }}
                                    />
                                ) : (
                                    <motion.div
                                        key="default"
                                        className="default_avatar"
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.8 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        <User size={48} color="#ffffff" />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                        <div className="image_upload_btn">
                            <input 
                                type='file' 
                                id="profileImage"
                                accept="image/*"
                                onChange={(e) => uploadImage(e)} 
                                style={{ display: 'none' }}
                            />
                            <label htmlFor="profileImage">
                                <motion.div
                                    className="upload_content"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    {progressBar ? (
                                        <motion.div
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                        >
                                            <Upload size={20} color="#fff" />
                                        </motion.div>
                                    ) : uploadedImageUrl ? (
                                        <Check size={20} color="#fff" />
                                    ) : (
                                        <Upload size={20} color="#fff" />
                                    )}
                                    <span>
                                        {progressBar ? 'Uploading...' : uploadedImageUrl ? 'Photo Added' : 'Add Photo'}
                                    </span>
                                </motion.div>
                            </label>
                        </div>
                    </motion.div>

                    <form onSubmit={(e) => { e.preventDefault(); handleSignup(); }} className="form_grid">
                            <motion.div 
                                className="input_group"
                                whileFocus={{ scale: 1.02 }}
                                transition={{ duration: 0.2 }}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                            >
                                <input 
                                    type="text" 
                                    name="channelName"
                                    placeholder="Channel Name*"
                                    value={signUpField.channelName}
                                    onChange={handleInputField}
                                    className="form_input"
                                    required
                                    autoComplete="organization"
                                />
                            </motion.div>
                            <motion.div 
                                className="input_group"
                                whileFocus={{ scale: 1.02 }}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2, delay: 0.1 }}
                            >
                                <input 
                                    type="text" 
                                    name="userName"
                                    placeholder="Username*"
                                    value={signUpField.userName}
                                    onChange={handleInputField}
                                    className="form_input"
                                    required
                                    autoComplete="username"
                                />
                            </motion.div>
                            <motion.div 
                                className="input_group full_width"
                                whileFocus={{ scale: 1.02 }}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2, delay: 0.2 }}
                            >
                                <input 
                                    type="email" 
                                    name="email"
                                    placeholder="Email*"
                                    value={signUpField.email}
                                    onChange={handleInputField}
                                    className="form_input"
                                    required
                                    autoComplete="email"
                                />
                            </motion.div>
                            <motion.div 
                                className="input_group"
                                whileFocus={{ scale: 1.02 }}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2, delay: 0.3 }}
                            >
                                <input 
                                    type="password" 
                                    name="password"
                                    placeholder="Password*"
                                    value={signUpField.password}
                                    onChange={handleInputField}
                                    className="form_input"
                                    required
                                    minLength="6"
                                    autoComplete="new-password"
                                />
                            </motion.div>
                            <motion.div 
                                className="input_group"
                                whileFocus={{ scale: 1.02 }}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2, delay: 0.4 }}
                            >
                                <input 
                                    type="password" 
                                    name="confirmPassword"
                                    placeholder="Confirm Password*"
                                    value={signUpField.confirmPassword}
                                    onChange={handleInputField}
                                    className="form_input"
                                    required
                                    minLength="6"
                                    autoComplete="new-password"
                                />
                            </motion.div>
                            <motion.div 
                                className="input_group full_width"
                                whileFocus={{ scale: 1.02 }}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2, delay: 0.5 }}
                            >
                                <textarea 
                                    name="about"
                                    placeholder="Tell us about your channel..."
                                    value={signUpField.about}
                                    onChange={handleInputField}
                                    rows="3"
                                    className="form_textarea"
                                />
                            </motion.div>
                        </form>

                    <motion.button 
                        className="signup_btn" 
                        onClick={handleSignup}
                        disabled={progressBar}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.6 }}
                    >
                        {progressBar ? (
                            <motion.span
                                animate={{ opacity: [0.5, 1, 0.5] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                            >
                                Creating Account...
                            </motion.span>
                        ) : 'Create Account'}
                    </motion.button>
                </div>

                <motion.div 
                    className="signup_divider"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.7 }}
                >
                    <span>OR</span>
                </motion.div>

                <motion.div 
                    className="social_signup"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.8 }}
                >
                    {[
                        { icon: GoogleIcon, text: 'Continue with Google', className: 'google_btn' },
                        { icon: FacebookIcon, text: 'Continue with Facebook', className: 'facebook_btn' },
                        { icon: AppleIcon, text: 'Continue with Apple', className: 'apple_btn' }
                    ].map((social, index) => (
                        <motion.button
                            key={social.text}
                            className={`social_btn ${social.className}`}
                            whileHover={{ scale: 1.02, y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3, delay: 0.9 + index * 0.1 }}
                        >
                            <social.icon />
                            {social.text}
                        </motion.button>
                    ))}
                </motion.div>

                <motion.div 
                    className="signin_prompt"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 1.0 }}
                >
                    <span>Already have an account?</span>
                    <Link to="/" className="signin_link">Sign in</Link>
                </motion.div>
            </motion.div>
            <ToastContainer />
        </motion.div>
    )
}

export default SignUp