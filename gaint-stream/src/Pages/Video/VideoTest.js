import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { API_ENDPOINTS } from '../../apiConfig';

const VideoTest = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const { id } = useParams();

    useEffect(() => {
        console.log('VideoTest component mounted with ID:', id);
        
        const fetchVideo = async () => {
            try {
                console.log('Fetching video...');
                const response = await axios.get(API_ENDPOINTS.getVideoById(id));
                console.log('Response:', response.data);
                setData(response.data.video);
            } catch (error) {
                console.error('Error:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchVideo();
    }, [id]);

    if (loading) {
        return <div style={{ color: 'white', padding: '20px' }}>Loading...</div>;
    }

    if (!data) {
        return <div style={{ color: 'white', padding: '20px' }}>No video found</div>;
    }

    return (
        <div style={{ color: 'white', padding: '20px', backgroundColor: '#0f0f0f', minHeight: '100vh' }}>
            <h1>Video Test Page</h1>
            <h2>{data.title}</h2>
            <p>Channel: {data.user?.channelName}</p>
            <p>Views: {data.views}</p>
            <p>Description: {data.description}</p>
            <p>Video URL: {data.videoLink}</p>
            <p>Thumbnail: {data.thumbnail}</p>
            
            {data.videoLink && (
                <video width="600" controls style={{ marginTop: '20px' }}>
                    <source src={data.videoLink} type="video/mp4" />
                    Your browser does not support the video tag.
                </video>
            )}
        </div>
    );
};

export default VideoTest;
