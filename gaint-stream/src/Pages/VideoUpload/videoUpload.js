import React, { useEffect, useState } from 'react'
import './videoUpload.css';
import { Link, useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { api } from '../../apiConfig';
import { Select, MenuItem, FormControl, InputLabel } from '@mui/material';

const VideoUpload = () => {
    const navigate = useNavigate();
    const [uploadData, setUploadData] = useState({
        title: '',
        description: '',
        videoFile: null,
        thumbnailFile: null,
        category: 'All',
        videoDuration: '0:00'
    });
    const [uploading, setUploading] = useState(false);
    const [previewUrl, setPreviewUrl] = useState('');

    useEffect(() => {
        let isLogin = localStorage.getItem("userId");
        if (isLogin === null) {
            navigate('/')
        }
    }, [navigate]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setUploadData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Function to calculate video duration
    const calculateVideoDuration = (file) => {
        return new Promise((resolve) => {
            const video = document.createElement('video');
            video.preload = 'metadata';
            
            video.onloadedmetadata = () => {
                window.URL.revokeObjectURL(video.src);
                const duration = video.duration;
                const minutes = Math.floor(duration / 60);
                const seconds = Math.floor(duration % 60);
                const formattedDuration = `${minutes}:${seconds.toString().padStart(2, '0')}`;
                resolve(formattedDuration);
            };
            
            video.onerror = () => {
                resolve('0:00');
            };
            
            video.src = URL.createObjectURL(file);
        });
    };

    const handleVideoChange = async (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!file.type.startsWith('video/')) {
                toast.error('Please select a video file');
                return;
            }
            if (file.size > 100 * 1024 * 1024) { // 100MB limit
                toast.error('Video size should be less than 100MB');
                return;
            }
            
            // Calculate video duration
            const duration = await calculateVideoDuration(file);
            
            setUploadData(prev => ({
                ...prev,
                videoFile: file,
                videoDuration: duration
            }));
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleThumbnailChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                toast.error('Please select an image file for thumbnail');
                return;
            }
            setUploadData(prev => ({
                ...prev,
                thumbnailFile: file
            }));
        }
    };

    const categories = [
        "All",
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



    const handleSubmitFunc = async () => {
        if (!uploadData.title || !uploadData.description || !uploadData.videoFile) {
            toast.error('Please fill all required fields and select a video');
            return;
        }

        setUploading(true);

        try {
            const formData = new FormData();
            formData.append('title', uploadData.title);
            formData.append('description', uploadData.description);
            formData.append('video', uploadData.videoFile);
            formData.append('category', uploadData.category);
            formData.append('videoDuration', uploadData.videoDuration);
            if (uploadData.thumbnailFile) {
                formData.append('thumbnail', uploadData.thumbnailFile);
            }

            // Use the configured api instance which automatically handles cookies
            const response = await api.post('/api/video', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            console.log('Upload response:', response.data);
            toast.success('Video uploaded successfully!');

            setTimeout(() => {
                navigate('/');
            }, 2000);

        } catch (error) {
            console.error('Upload error:', error);
            toast.error(error.response?.data?.message || 'Failed to upload video');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className='videoUpload mb-4'>
            <div className="uploadBox">
                <div className="uploadVideoTitle">
                    <img src="/logo.png" alt="GiantStream" style={{ width: "54px", height: "54px" }} />
                    &nbsp;Upload Video
                </div>

                <div className="uploadForm">
                    <div className="form_group">
                        <label>Video Title*</label>
                        <input
                            type="text"
                            name="title"
                            value={uploadData.title}
                            onChange={handleInputChange}
                            placeholder="Enter video title"
                            className="form_input"
                            maxLength="100"
                        />
                    </div>

                    <div className="form_group">
                        <label>Description*</label>
                        <textarea
                            name="description"
                            value={uploadData.description}
                            onChange={handleInputChange}
                            placeholder="Describe your video"
                            className="form_textarea"
                            rows="4"
                            maxLength="500"
                        />
                    </div>

                    <div className="form_group">
                        <label>Category*</label>
                        <FormControl fullWidth className="form_select">
                            <InputLabel>Category</InputLabel>
                            <Select
                                name="category"
                                value={uploadData.category}
                                onChange={handleInputChange}
                                label="Category"
                            >
                                {categories.map((category, index) => (
                                    <MenuItem key={index} value={category}>
                                        {category}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </div>

                    <div className="form_group">
                        <label>Video File*</label>
                        <input
                            type="file"
                            accept="video/*"
                            onChange={handleVideoChange}
                            className="form_file"
                        />
                        {previewUrl && (
                            <video className="video_preview" controls>
                                <source src={previewUrl} />
                                Your browser does not support the video tag.
                            </video>
                        )}
                    </div>

                    <div className="form_group">
                        <label>Thumbnail (Optional)</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleThumbnailChange}
                            className="form_file"
                        />
                    </div>
                </div>

                <div className="uploadBtns">
                    <button
                        className="uploadBtn-form"
                        onClick={handleSubmitFunc}
                        disabled={uploading}
                    >
                        {uploading ? 'Uploading...' : 'Upload'}
                    </button>
                    <Link to={'/'} className="uploadBtn-form">Home</Link>
                </div>
            </div>
            <ToastContainer />
        </div>
    )
}

export default VideoUpload