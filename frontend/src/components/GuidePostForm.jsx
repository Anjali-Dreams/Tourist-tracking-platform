import { useState, useEffect } from 'react';
import axios from 'axios';

import { API_URL } from '../config';

const GuidePostForm = ({ user, editingPost, onDone, onCancel }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        locationName: '',
        cost: '',
        costUnit: 'per day',
        duration: '',
        languages: '',
        specializations: '',
        contactNumber: '',
    });

    useEffect(() => {
        if (editingPost) {
            setFormData({
                title: editingPost.title || '',
                description: editingPost.description || '',
                locationName: editingPost.locationName || '',
                cost: editingPost.cost || '',
                costUnit: editingPost.costUnit || 'per day',
                duration: editingPost.duration || '',
                languages: editingPost.languages?.join(', ') || '',
                specializations: editingPost.specializations?.join(', ') || '',
                contactNumber: editingPost.contactNumber || '',
            });
        }
    }, [editingPost]);

    const onChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                cost: Number(formData.cost),
                languages: formData.languages ? formData.languages.split(',').map(s => s.trim()) : [],
                specializations: formData.specializations ? formData.specializations.split(',').map(s => s.trim()) : [],
            };

            if (editingPost) {
                await axios.put(`${API_URL}/api/guide/posts/${editingPost._id}`, payload, {
                    headers: { Authorization: `Bearer ${user.token}` },
                });
            } else {
                await axios.post(`${API_URL}/api/guide/posts`, payload, {
                    headers: { Authorization: `Bearer ${user.token}` },
                });
            }
            onDone();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Error saving post');
        }
    };

    return (
        <div className="guide-post-form">
            <h3>{editingPost ? '✏️ Edit Listing' : '📝 Create New Listing'}</h3>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Title</label>
                    <input name="title" placeholder="e.g., Heritage Walking Tour of Old City" value={formData.title} onChange={onChange} required />
                </div>
                <div className="form-group">
                    <label>Description</label>
                    <textarea name="description" placeholder="Describe your tour or service in detail..." value={formData.description} onChange={onChange} rows={3} required />
                </div>
                <div className="form-group">
                    <label>Location</label>
                    <input name="locationName" placeholder="e.g., Jaipur, Rajasthan" value={formData.locationName} onChange={onChange} required />
                </div>
                <div className="form-row">
                    <div className="form-group">
                        <label>Cost (₹)</label>
                        <input name="cost" type="number" placeholder="1500" value={formData.cost} onChange={onChange} required />
                    </div>
                    <div className="form-group">
                        <label>Cost Unit</label>
                        <select name="costUnit" value={formData.costUnit} onChange={onChange}>
                            <option value="per day">Per Day</option>
                            <option value="per hour">Per Hour</option>
                            <option value="per trip">Per Trip</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Duration</label>
                        <input name="duration" placeholder="e.g., 4 hours" value={formData.duration} onChange={onChange} />
                    </div>
                </div>
                <div className="form-group">
                    <label>Languages (comma separated)</label>
                    <input name="languages" placeholder="English, Hindi, French" value={formData.languages} onChange={onChange} />
                </div>
                <div className="form-group">
                    <label>Specializations (comma separated)</label>
                    <input name="specializations" placeholder="Heritage, Adventure, Food" value={formData.specializations} onChange={onChange} />
                </div>
                <div className="form-group">
                    <label>Contact Number</label>
                    <input name="contactNumber" placeholder="+91 9876543210" value={formData.contactNumber} onChange={onChange} />
                </div>
                <div className="form-actions">
                    <button type="submit" className="btn-submit">
                        {editingPost ? '✅ Update Listing' : '🚀 Publish Listing'}
                    </button>
                    <button type="button" className="btn-cancel" onClick={onCancel}>Cancel</button>
                </div>
            </form>
        </div>
    );
};

export default GuidePostForm;
