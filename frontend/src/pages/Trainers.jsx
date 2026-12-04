
import { useEffect, useState } from 'react';
import {
    UserRound,
    Plus,
    Pencil,
    X,
    UserX,
    Users,
    Upload
} from 'lucide-react';

import API from '../services/api';
import './Trainers.css';

const initialForm = {
    name: '',
    specialization: '',
    experience: '',
    aadhaarNumber: '',
    panNumber: '',
    description: ''
};

function Trainers() {
    const [trainers, setTrainers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState(initialForm);
    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState('');

    // Fetch trainers
    const fetchTrainers = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await API.get('/user/trainers');

            const data =
                response.data.trainers ||
                response.data.data ||
                response.data;

            setTrainers(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to load trainers'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTrainers();
    }, []);

    // Handle text inputs
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Handle photo selection
    const handlePhotoChange = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (!allowedTypes.includes(file.type)) {
            setError('Please select a JPG, PNG or WEBP image.');
            e.target.value = '';
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError('Image size must be less than 5 MB.');
            e.target.value = '';
            return;
        }

        setPhotoFile(file);
        setPhotoPreview(URL.createObjectURL(file));
        setError('');
    };

    // Open add form
    const handleAdd = () => {
        setEditingId(null);
        setForm(initialForm);
        setPhotoFile(null);
        setPhotoPreview('');
        setMessage('');
        setError('');
        setShowForm(true);
    };

    // Open edit form
    const handleEdit = (trainer) => {
        setEditingId(trainer._id);

        setForm({
            name: trainer.name || '',
            specialization: trainer.specialization || '',
            experience: trainer.experience ?? '',
            aadhaarNumber: '',
            panNumber: '',
            description: trainer.description || ''
        });

        setPhotoFile(null);
        setPhotoPreview(trainer.photo || '');

        setMessage('');
        setError('');
        setShowForm(true);
    };

    // Add or update trainer
    const handleSubmit = async (e) => {
        e.preventDefault();

        const aadhaar = form.aadhaarNumber.trim();
        const pan = form.panNumber.trim().toUpperCase();

        if (!editingId || aadhaar) {
            if (!/^\d{12}$/.test(aadhaar)) {
                setError('Please enter a valid 12-digit Aadhaar number.');
                return;
            }
        }

        if (!editingId || pan) {
            if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) {
                setError('Please enter a valid PAN number.');
                return;
            }
        }

        if (!editingId && !photoFile) {
            setError('Please upload a trainer photo.');
            return;
        }

        try {
            setSaving(true);
            setError('');
            setMessage('');

            const trainerData = new FormData();

            trainerData.append('name', form.name);
            trainerData.append('specialization', form.specialization);
            trainerData.append('experience', Number(form.experience));
            trainerData.append('description', form.description);

            if (aadhaar) {
                trainerData.append('aadhaarNumber', aadhaar);
            }

            if (pan) {
                trainerData.append('panNumber', pan);
            }

            if (photoFile) {
                trainerData.append('photo', photoFile);
            }

            if (editingId) {
                await API.put(
                    `/admin/trainers/${editingId}`,
                    trainerData
                );

                setMessage('Trainer updated successfully');
            } else {
                await API.post(
                    '/admin/trainers',
                    trainerData
                );

                setMessage('Trainer added successfully');
            }

            setForm(initialForm);
            setPhotoFile(null);
            setPhotoPreview('');
            setEditingId(null);
            setShowForm(false);

            await fetchTrainers();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Something went wrong'
            );
        } finally {
            setSaving(false);
        }
    };

    // Deactivate trainer
    const handleDeactivate = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to deactivate this trainer?'
        );

        if (!confirmed) return;

        try {
            setError('');
            setMessage('');

            await API.patch(
                `/admin/trainers/${id}/deactivate`
            );

            setMessage('Trainer deactivated successfully');

            await fetchTrainers();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to deactivate trainer'
            );
        }
    };

    // Close form
    const handleCancel = () => {
        setShowForm(false);
        setEditingId(null);
        setForm(initialForm);
        setPhotoFile(null);
        setPhotoPreview('');
        setError('');
    };

    return (
        <div className="trainers-page">

            <div className="trainers-header">
                <div>
                    <h1>Trainers</h1>
                    <p>Manage your gym trainers here.</p>
                </div>

                <button
                    className="add-trainer-btn"
                    onClick={handleAdd}
                >
                    <Plus size={18} />
                    Add Trainer
                </button>
            </div>

            {message && (
                <div className="trainer-success">
                    {message}
                </div>
            )}

            {error && (
                <div className="trainer-error">
                    {error}
                </div>
            )}

            {/* Trainer Form */}
            {showForm && (
                <div className="trainer-form-card">

                    <div className="trainer-form-header">
                        <h2>
                            {editingId ? 'Edit Trainer' : 'Add New Trainer'}
                        </h2>

                        <button
                            className="close-form-btn"
                            onClick={handleCancel}
                            type="button"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="trainer-form-grid">

                            <div className="trainer-input-group">
                                <label>Trainer Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Enter trainer name"
                                    required
                                />
                            </div>

                            <div className="trainer-input-group">
                                <label>Specialization</label>
                                <input
                                    type="text"
                                    name="specialization"
                                    value={form.specialization}
                                    onChange={handleChange}
                                    placeholder="e.g. Strength Training"
                                    required
                                />
                            </div>

                            <div className="trainer-input-group">
                                <label>Experience (Years)</label>
                                <input
                                    type="number"
                                    name="experience"
                                    value={form.experience}
                                    onChange={handleChange}
                                    placeholder="Enter experience"
                                    min="0"
                                    required
                                />
                            </div>

                            <div className="trainer-input-group">
                                <label>Aadhaar Number</label>
                                <input
                                    type="password"
                                    name="aadhaarNumber"
                                    value={form.aadhaarNumber}
                                    onChange={handleChange}
                                    placeholder={
                                        editingId
                                            ? 'Leave blank to keep existing'
                                            : 'Enter 12-digit Aadhaar'
                                    }
                                    inputMode="numeric"
                                    maxLength="12"
                                    autoComplete="off"
                                    required={!editingId}
                                />
                            </div>

                            <div className="trainer-input-group">
                                <label>PAN Number</label>
                                <input
                                    type="text"
                                    name="panNumber"
                                    value={form.panNumber}
                                    onChange={handleChange}
                                    placeholder={
                                        editingId
                                            ? 'Leave blank to keep existing'
                                            : 'Enter PAN number'
                                    }
                                    maxLength="10"
                                    style={{ textTransform: 'uppercase' }}
                                    autoComplete="off"
                                    required={!editingId}
                                />
                            </div>

                            {/* Trainer Photo Upload */}
                            <div className="trainer-input-group">
                                <label>Trainer Photo</label>

                                <input
                                    id="trainerPhoto"
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp"
                                    onChange={handlePhotoChange}
                                    hidden
                                />

                                <label
                                    htmlFor="trainerPhoto"
                                    className="trainer-photo-upload"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '10px',
                                        padding: '12px',
                                        minHeight: '48px',
                                        cursor: 'pointer',
                                        overflow: 'hidden'
                                    }}
                                >
                                    <Upload size={18} />
                                    <span>Choose Trainer Photo</span>
                                </label>

                                <small
                                    style={{
                                        display: 'block',
                                        marginTop: '8px',
                                        overflowWrap: 'anywhere'
                                    }}
                                >
                                    {photoFile
                                        ? `Selected: ${photoFile.name}`
                                        : editingId
                                            ? 'Choose a new photo or keep the existing one.'
                                            : 'No image selected.'}
                                </small>

                                <small>
                                    JPG, PNG or WEBP. Maximum 5 MB.
                                </small>

                                {photoPreview && (
                                    <div
                                        className="trainer-photo-preview"
                                        style={{
                                            width: '110px',
                                            height: '110px',
                                            marginTop: '12px',
                                            borderRadius: '10px',
                                            overflow: 'hidden',
                                            border: '1px solid #b6f23a',
                                            flexShrink: 0
                                        }}
                                    >
                                        <img
                                            src={photoPreview}
                                            alt="Trainer preview"
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'cover',
                                                display: 'block'
                                            }}
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="trainer-input-group full-width">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Enter trainer description"
                                    rows="4"
                                    required
                                />
                            </div>

                        </div>

                        <div className="trainer-form-actions">
                            <button
                                type="button"
                                className="cancel-trainer-btn"
                                onClick={handleCancel}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="save-trainer-btn"
                                disabled={saving}
                            >
                                {saving
                                    ? 'Saving...'
                                    : editingId
                                        ? 'Update Trainer'
                                        : 'Save Trainer'}
                            </button>
                        </div>

                    </form>
                </div>
            )}

            {/* Trainer List */}
            <div className="trainer-list-header">
                <h2>All Trainers</h2>

                <span>
                    <Users size={16} />
                    {trainers.length} Trainers
                </span>
            </div>

            {loading ? (
                <p className="trainer-loading">Loading trainers...</p>
            ) : trainers.length === 0 ? (
                <div className="trainer-empty">
                    <UserRound size={45} />
                    <h3>No Trainers Found</h3>
                    <p>Add your first trainer to get started.</p>
                </div>
            ) : (
                <div className="trainer-grid">

                    {trainers.map((trainer) => (
                        <div
                            className="trainer-card"
                            key={trainer._id}
                        >

                            <div className="trainer-photo">
                                {trainer.photo ? (
                                    <img
                                        src={trainer.photo}
                                        alt={trainer.name}
                                    />
                                ) : (
                                    <UserRound size={55} />
                                )}
                            </div>

                            <div className="trainer-details">
                                <h3>{trainer.name}</h3>

                                <span className="trainer-specialization">
                                    {trainer.specialization}
                                </span>

                                <p>
                                    {trainer.experience} years experience
                                </p>

                                <p className="trainer-description">
                                    {trainer.description}
                                </p>
                            </div>

                            <div className="trainer-actions">

                                <button
                                    className="edit-trainer-btn"
                                    onClick={() => handleEdit(trainer)}
                                >
                                    <Pencil size={16} />
                                    Edit
                                </button>

                                <button
                                    className="deactivate-trainer-btn"
                                    onClick={() => handleDeactivate(trainer._id)}
                                >
                                    <UserX size={16} />
                                    Deactivate
                                </button>

                            </div>

                        </div>
                    ))}

                </div>
            )}

        </div>
    );
}

export default Trainers;
