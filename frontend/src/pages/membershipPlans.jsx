
import { useEffect, useState } from 'react';
import {
    Plus,
    Pencil,
    Power,
    RefreshCw,
    X,
    Dumbbell,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Sparkles
} from 'lucide-react';

import API from '../services/api';
import './membershipPlans.css';

const planDurations = {
    Monthly: 30,
    Quarterly: 90,
    'Half-Yearly': 180,
    Yearly: 360
};

const initialForm = {
    planName: 'Monthly',
    durationDays: 30,
    price: '',
    description: ''
};

function MembershipPlans() {
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [editingPlan, setEditingPlan] = useState(null);
    const [formData, setFormData] = useState(initialForm);
    const [saving, setSaving] = useState(false);

    // Fetch membership plans
    const fetchPlans = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await API.get('/admin/membership-plans');

            const result = response.data.data;

            setPlans(
                Array.isArray(result)
                    ? result
                    : result?.plans || response.data.plans || []
            );

        } catch (err) {
            console.error('Fetch Plans Error:', err);

            setError(
                err.response?.data?.message ||
                'Failed to fetch membership plans'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPlans();
    }, []);

    // Plan statistics
    const activePlans = plans.filter(plan => plan.isActive).length;
    const inactivePlans = plans.length - activePlans;

    // Form input handler
    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'planName') {
            setFormData(prev => ({
                ...prev,
                planName: value,
                durationDays: planDurations[value]
            }));
            return;
        }

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Open create form
    const handleAddPlan = () => {
        setEditingPlan(null);
        setFormData(initialForm);
        setMessage('');
        setError('');
        setShowForm(true);
    };

    // Open edit form
    const handleEditPlan = (plan) => {
        setEditingPlan(plan);

        setFormData({
            planName: plan.planName,
            durationDays: planDurations[plan.planName],
            price: plan.price,
            description: plan.description || ''
        });

        setMessage('');
        setError('');
        setShowForm(true);
    };

    // Create or update plan
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Confirmation before creating or updating
        const confirmMessage = editingPlan
            ? 'Are you sure you want to update this membership plan?'
            : 'Are you sure you want to add this membership plan?';

        const confirmed = window.confirm(confirmMessage);

        if (!confirmed) return;

        const duration = planDurations[formData.planName];
        const price = Number(formData.price);

        if (
            !duration ||
            formData.price === '' ||
            !Number.isFinite(price) ||
            price < 0
        ) {
            setError('Please enter a valid price.');
            return;
        }

        try {
            setSaving(true);
            setError('');
            setMessage('');

            const payload = {
                planName: formData.planName,
                durationDays: duration,
                price,
                description: formData.description
            };

            if (editingPlan) {
                await API.put(
                    `/admin/membership-plan/${editingPlan._id}`,
                    payload
                );

                setMessage('Membership plan updated successfully.');
            } else {
                await API.post('/admin/membership-plan', payload);

                setMessage('Membership plan created successfully.');
            }

            setShowForm(false);
            setEditingPlan(null);
            setFormData(initialForm);

            await fetchPlans();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to save membership plan'
            );
        } finally {
            setSaving(false);
        }
    };

    // Deactivate plan
    const handleDeactivate = async (plan) => {
        const confirmed = window.confirm(
            `Deactivate the ${plan.planName} membership plan?`
        );

        if (!confirmed) return;

        try {
            setError('');
            setMessage('');

            await API.delete(`/admin/membership-plan/${plan._id}`);

            setMessage(`${plan.planName} plan deactivated successfully.`);

            await fetchPlans();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to deactivate membership plan'
            );
        }
    };

    // Activate plan
    const handleActivate = async (plan) => {
        try {
            setError('');
            setMessage('');

            await API.put(`/admin/membership-plan/${plan._id}`, {
                isActive: true
            });

            setMessage(`${plan.planName} plan activated successfully.`);

            await fetchPlans();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to activate membership plan'
            );
        }
    };

    // Close form
    const handleCancel = () => {
        setShowForm(false);
        setEditingPlan(null);
        setFormData(initialForm);
        setError('');
    };

    return (
        <div className="plans-page">

            {/* Page Header */}
            <div className="plans-header">
                <div className="plans-heading">
                    <div className="plans-heading-icon">
                        <Dumbbell size={24} />
                    </div>

                    <div>
                        <span className="plans-eyebrow">
                            GYM MANAGEMENT
                        </span>

                        <h1>Membership Plans</h1>

                        <p>
                            Manage your gym subscriptions and pricing.
                        </p>
                    </div>
                </div>

                <div className="plans-header-actions">
                    <button
                        className="plans-refresh-btn"
                        onClick={fetchPlans}
                        disabled={loading}
                    >
                        <RefreshCw
                            size={17}
                            className={loading ? 'refresh-spinning' : ''}
                        />
                        Refresh
                    </button>

                    <button
                        className="add-plan-btn"
                        onClick={handleAddPlan}
                    >
                        <Plus size={19} />
                        Create New Plan
                    </button>
                </div>
            </div>

            {/* Notifications */}
            {message && (
                <div className="plans-alert plans-alert-success">
                    <CheckCircle2 size={18} />
                    {message}
                    <button onClick={() => setMessage('')}>
                        <X size={17} />
                    </button>
                </div>
            )}

            {error && (
                <div className="plans-alert plans-alert-error">
                    {error}
                    <button onClick={() => setError('')}>
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* Statistics */}
            <div className="plans-stats-grid">

                <div className="plans-stat-card">
                    <div className="plans-stat-icon purple">
                        <Dumbbell size={22} />
                    </div>

                    <div>
                        <span>Total Plans</span>
                        <h2>{plans.length}</h2>
                        <p>All membership plans</p>
                    </div>
                </div>

                <div className="plans-stat-card">
                    <div className="plans-stat-icon green">
                        <CheckCircle2 size={22} />
                    </div>

                    <div>
                        <span>Active Plans</span>
                        <h2>{activePlans}</h2>
                        <p>Currently available</p>
                    </div>
                </div>

                <div className="plans-stat-card">
                    <div className="plans-stat-icon orange">
                        <Clock3 size={22} />
                    </div>

                    <div>
                        <span>Inactive Plans</span>
                        <h2>{inactivePlans}</h2>
                        <p>Currently unavailable</p>
                    </div>
                </div>

            </div>

            {/* Create / Edit Form */}
            {showForm && (
                <div className="plan-form-card">

                    <div className="plan-form-header">
                        <div>
                            <span className="plans-eyebrow">
                                PLAN CONFIGURATION
                            </span>

                            <h2>
                                {editingPlan
                                    ? 'Edit Membership Plan'
                                    : 'Create New Plan'}
                            </h2>

                            <p>
                                Configure the duration, price and details.
                            </p>
                        </div>

                        <button
                            className="close-form-btn"
                            onClick={handleCancel}
                            type="button"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="plan-form-grid">

                            <div className="plan-form-group">
                                <label htmlFor="planName">
                                    Membership Type
                                </label>

                                <select
                                    id="planName"
                                    name="planName"
                                    value={formData.planName}
                                    onChange={handleChange}
                                    required
                                    disabled={Boolean(editingPlan)}
                                >
                                    <option value="Monthly">Monthly</option>
                                    <option value="Quarterly">Quarterly</option>
                                    <option value="Half-Yearly">Half-Yearly</option>
                                    <option value="Yearly">Yearly</option>
                                </select>
                            </div>

                            <div className="plan-form-group">
                                <label htmlFor="durationDays">
                                    Duration (Days)
                                </label>

                                <input
                                    id="durationDays"
                                    type="number"
                                    name="durationDays"
                                    value={formData.durationDays}
                                    disabled
                                    readOnly
                                />
                            </div>

                            <div className="plan-form-group">
                                <label htmlFor="price">
                                    Price (₹)
                                </label>

                                <input
                                    id="price"
                                    type="number"
                                    name="price"
                                    min="0"
                                    step="0.01"
                                    placeholder="Enter price"
                                    value={formData.price}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="plan-form-group">
                                <label htmlFor="description">
                                    Description
                                </label>

                                <input
                                    id="description"
                                    type="text"
                                    name="description"
                                    placeholder="Short plan description"
                                    value={formData.description}
                                    onChange={handleChange}
                                />
                            </div>

                        </div>

                        <div className="plan-form-actions">

                            <button
                                type="button"
                                className="cancel-plan-btn"
                                onClick={handleCancel}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="save-plan-btn"
                                disabled={saving}
                            >
                                {saving
                                    ? 'Saving...'
                                    : editingPlan
                                        ? 'Save Changes'
                                        : 'Create Membership Plan'}
                            </button>

                        </div>

                    </form>
                </div>
            )}

            {/* Plans Section */}
            <div className="plans-section">

                <div className="plans-section-header">
                    <div>
                        <span className="plans-eyebrow">
                            SUBSCRIPTION MANAGEMENT
                        </span>

                        <h2>All Membership Plans</h2>

                        <p>
                            View and manage your available gym packages.
                        </p>
                    </div>

                    <span className="plans-count">
                        {plans.length} Plans
                    </span>
                </div>

                {/* Loading */}
                {loading ? (
                    <div className="plans-empty-state">
                        <RefreshCw size={30} className="refresh-spinning" />
                        <h3>Loading membership plans</h3>
                        <p>Please wait while we fetch your plans.</p>
                    </div>
                ) : plans.length === 0 ? (
                    /* Empty State */
                    <div className="plans-empty-state">
                        <div className="empty-plan-icon">
                            <Dumbbell size={32} />
                        </div>

                        <h3>No membership plans yet</h3>

                        <p>
                            Create your first membership plan to get started.
                        </p>

                        <button
                            className="add-plan-btn"
                            onClick={handleAddPlan}
                        >
                            <Plus size={18} />
                            Create First Plan
                        </button>
                    </div>
                ) : (
                    /* Plan Cards */
                    <div className="plans-grid">

                        {plans.map(plan => (
                            <div
                                className={`plan-card ${
                                    plan.isActive ? '' : 'plan-card-inactive'
                                }`}
                                key={plan._id}
                            >

                                <div className="plan-card-top">
                                    <div className="plan-card-icon">
                                        <Dumbbell size={23} />
                                    </div>

                                    <span
                                        className={`plan-status ${
                                            plan.isActive
                                                ? 'active'
                                                : 'inactive'
                                        }`}
                                    >
                                        <span></span>
                                        {plan.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>

                                <div className="plan-card-content">
                                    <span className="plan-card-label">
                                        GYM MEMBERSHIP
                                    </span>

                                    <h3>{plan.planName}</h3>

                                    <div className="plan-price">
                                        <span>₹</span>
                                        {Number(plan.price).toLocaleString('en-IN')}
                                    </div>

                                    <div className="plan-duration">
                                        <CalendarDays size={16} />
                                        {plan.durationDays} Days Membership
                                    </div>

                                    <div className="plan-card-divider"></div>

                                    <div className="plan-description">
                                        <Sparkles size={16} />
                                        <p>
                                            {plan.description ||
                                                'Enjoy access to our gym facilities.'}
                                        </p>
                                    </div>
                                </div>

                                <div className="plan-card-actions">

                                    <button
                                        className="edit-plan-btn"
                                        onClick={() => handleEditPlan(plan)}
                                    >
                                        <Pencil size={16} />
                                        Edit Plan
                                    </button>

                                    {plan.isActive ? (
                                        <button
                                            className="deactivate-plan-btn"
                                            onClick={() => handleDeactivate(plan)}
                                        >
                                            <Power size={16} />
                                        </button>
                                    ) : (
                                        <button
                                            className="activate-plan-btn"
                                            onClick={() => handleActivate(plan)}
                                        >
                                            <Power size={16} />
                                            Activate
                                        </button>
                                    )}

                                </div>

                            </div>
                        ))}

                    </div>
                )}
            </div>

        </div>
    );
}

export default MembershipPlans;
