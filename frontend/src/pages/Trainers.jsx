
import { useEffect, useState } from 'react';
import {
    UserRound,
    Plus,
    Pencil,
    X,
    UserX,
    Users
} from 'lucide-react';

import API from '../services/api';
import './Trainers.css';

function Trainers() {
    const [trainers, setTrainers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const initialForm = {
        name: '',
        photo: '',
        specialization: '',
        experience: '',
        description: ''
    };

    const [form, setForm] = useState(initialForm);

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

    // Handle form input
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Open add form
    const handleAdd = () => {
        setEditingId(null);
        setForm(initialForm);
        setMessage('');
        setError('');
        setShowForm(true);
    };

    // Open edit form
    const handleEdit = (trainer) => {
        setEditingId(trainer._id);

        setForm({
            name: trainer.name || '',
            photo: trainer.photo || '',
            specialization: trainer.specialization || '',
            experience: trainer.experience ?? '',
            description: trainer.description || ''
        });

        setMessage('');
        setError('');
        setShowForm(true);
    };

    // Add or update trainer
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setError('');
            setMessage('');

            const trainerData = {
                ...form,
                experience: Number(form.experience)
            };

            if (editingId) {
                await API.put(
                    `/admin/trainers/${editingId}`,
                    trainerData
                );

                setMessage('Trainer updated successfully');
            } else {
                await API.post('/admin/trainers', trainerData);

                setMessage('Trainer added successfully');
            }

            setForm(initialForm);
            setEditingId(null);
            setShowForm(false);

            await fetchTrainers();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Something went wrong'
            );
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

    const handleCancel = () => {
        setShowForm(false);
        setEditingId(null);
        setForm(initialForm);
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
                                <label>Photo URL</label>
                                <input
                                    type="url"
                                    name="photo"
                                    value={form.photo}
                                    onChange={handleChange}
                                    placeholder="https://example.com/photo.jpg"
                                />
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
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="save-trainer-btn"
                            >
                                {editingId ? 'Update Trainer' : 'Save Trainer'}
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
