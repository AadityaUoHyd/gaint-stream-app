import React, { useState, useEffect } from 'react';
import './settings.css';
import SideNavbar from '../../Component/SideNavbar/sideNavbar';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_ENDPOINTS } from '../../apiConfig';
import { User2Icon, Trash2Icon, AlertTriangleIcon } from 'lucide-react';

const Settings = ({ sideNavbar }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteConfirmText, setDeleteConfirmText] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const userId = localStorage.getItem('userId');
                if (!userId) {
                    navigate('/login');
                    return;
                }

                const response = await axios.get(API_ENDPOINTS.auth.getUserById(userId), {
                    withCredentials: true
                });

                if (response.data.user) {
                    setUser(response.data.user);
                }
            } catch (error) {
                console.error('Error fetching user data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchUserData();
    }, [navigate]);

    const handleDeleteAccount = async () => {
        if (deleteConfirmText !== 'DELETE') {
            alert('Please type "DELETE" to confirm account deletion');
            return;
        }

        setIsDeleting(true);
        try {
            const userId = localStorage.getItem('userId');
            await axios.delete(`${API_ENDPOINTS.auth.base}/delete-account/${userId}`, {
                withCredentials: true
            });

            // Clear local storage and redirect
            localStorage.clear();
            navigate('/');
            window.location.reload();
        } catch (error) {
            console.error('Error deleting account:', error);
            alert('Failed to delete account. Please try again.');
        } finally {
            setIsDeleting(false);
            setShowDeleteModal(false);
            setDeleteConfirmText('');
        }
    };

    if (loading) {
        return (
            <div className='settings'>
                <SideNavbar sideNavbar={sideNavbar} />
                <div className={sideNavbar ? "settings_page" : "settings_page_inactive"}>
                    <div className="settings_loading">
                        <div className="loading_spinner"></div>
                        <p>Loading settings...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className='settings'>
            <SideNavbar sideNavbar={sideNavbar} />

            <div className={sideNavbar ? "settings_page" : "settings_page_inactive"}>
                <div className="settings_header">
                    <h1>Settings</h1>
                    <p>Manage your account settings and preferences</p>
                </div>

                <div className="settings_content">
                    <div className="settings_section">
                        <h2>Account Information</h2>
                        <div className="account_info">
                            <div className="info_item">
                                <label>Channel Name</label>
                                <span>{user?.channelName || 'Not set'}</span>
                            </div>
                            <div className="info_item">
                                <label>Username</label>
                                <span>@{user?.userName || 'Not set'}</span>
                            </div>
                            <div className="info_item">
                                <label>Email</label>
                                <span>{user?.email || 'Not set'}</span>
                            </div>
                            <div className="info_item">
                                <label>Member Since</label>
                                <span>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { 
                                    year: 'numeric', 
                                    month: 'long', 
                                    day: 'numeric' 
                                }) : 'Not available'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="settings_section danger_zone">
                        <h2>Danger Zone</h2>
                        <div className="danger_warning">
                            <AlertTriangleIcon size={20} color="#dc2626" />
                            <p>These actions are irreversible. Please be careful.</p>
                        </div>
                        
                        <div className="delete_account_section">
                            <div className="delete_info">
                                <h3>Delete Account</h3>
                                <p>Permanently delete your account and all associated data. This action cannot be undone.</p>
                            </div>
                            <button 
                                className="delete_account_button"
                                onClick={() => setShowDeleteModal(true)}
                            >
                                <Trash2Icon size={16} />
                                Delete Account
                            </button>
                        </div>
                    </div>
                </div>

                {/* Delete Account Modal */}
                {showDeleteModal && (
                    <div className="delete_modal_overlay">
                        <div className="delete_modal">
                            <div className="delete_modal_header">
                                <h3>Delete Account</h3>
                                <button 
                                    className="close_modal"
                                    onClick={() => setShowDeleteModal(false)}
                                >
                                    ×
                                </button>
                            </div>
                            
                            <div className="delete_modal_content">
                                <div className="warning_message">
                                    <AlertTriangleIcon size={24} color="#dc2626" />
                                    <p>This action is permanent and cannot be undone.</p>
                                </div>
                                
                                <ul className="destruction_list">
                                    <li>All your videos will be deleted</li>
                                    <li>All your comments will be removed</li>
                                    <li>Your channel will be permanently deleted</li>
                                    <li>All your data will be erased from our servers</li>
                                </ul>
                                
                                <div className="confirmation_section">
                                    <p>To confirm deletion, type <strong>"DELETE"</strong> in the box below:</p>
                                    <input
                                        type="text"
                                        value={deleteConfirmText}
                                        onChange={(e) => setDeleteConfirmText(e.target.value)}
                                        placeholder="Type DELETE"
                                        className="delete_confirm_input"
                                    />
                                </div>
                                
                                <div className="modal_actions">
                                    <button 
                                        className="cancel_button"
                                        onClick={() => setShowDeleteModal(false)}
                                        disabled={isDeleting}
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        className="confirm_delete_button"
                                        onClick={handleDeleteAccount}
                                        disabled={isDeleting || deleteConfirmText !== 'DELETE'}
                                    >
                                        {isDeleting ? 'Deleting...' : 'Delete Account'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Settings;
