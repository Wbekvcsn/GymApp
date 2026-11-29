
import { useEffect, useMemo, useState } from 'react';
import {
    Star,
    Search,
    RefreshCw,
    MessageSquare,
    Trash2,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';

import API from '../services/api';
import './reviews.css';

const PAGE_SIZE = 8;

function Reviews() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [reviewType, setReviewType] = useState('All');
    const [currentPage, setCurrentPage] = useState(1);
    const [deletingId, setDeletingId] = useState(null);
    const [actionMessage, setActionMessage] = useState('');

    // Fetch all reviews
    const fetchReviews = async () => {
        try {
            setLoading(true);
            setError('');
            setActionMessage('');

            const response = await API.get('/admin/reviews');

            setReviews(response.data.reviews || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to fetch reviews'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    // Get reviewer name
    const getFullName = (review) => {
        const user = review.userId;

        if (!user || typeof user !== 'object') {
            return 'Unknown User';
        }

        const firstName = user.firstName || '';
        const lastName = user.lastName || '';

        return `${firstName} ${lastName}`.trim() || 'Unknown User';
    };

    // Get reviewer initials
    const getInitials = (review) => {
        const user = review.userId;

        if (!user || typeof user !== 'object') {
            return 'U';
        }

        const firstName = user.firstName || '';
        const lastName = user.lastName || '';

        const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

        return initials || 'U';
    };

    // Filter reviews
    const filteredReviews = useMemo(() => {
        return reviews.filter((review) => {
            const fullName = getFullName(review);

            const searchMatch =
                fullName.toLowerCase().includes(search.toLowerCase()) ||
                (review.userId?.email || '').toLowerCase().includes(search.toLowerCase()) ||
                (review.comment || '').toLowerCase().includes(search.toLowerCase()) ||
                (review.planId?.planName || '').toLowerCase().includes(search.toLowerCase());

            const typeMatch =
                reviewType === 'All' || review.reviewType === reviewType;

            return searchMatch && typeMatch;
        });
    }, [reviews, search, reviewType]);

    // Pagination
    const totalPages = Math.max(
        1,
        Math.ceil(filteredReviews.length / PAGE_SIZE)
    );

    const paginatedReviews = filteredReviews.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
    );

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    // Review statistics
    const averageRating = reviews.length
        ? (
            reviews.reduce(
                (total, review) => total + Number(review.rating || 0),
                0
            ) / reviews.length
        ).toFixed(1)
        : '0.0';

    const gymReviews = reviews.filter(
        (review) => review.reviewType === 'Gym'
    ).length;

    const planReviews = reviews.filter(
        (review) => review.reviewType === 'Plan'
    ).length;

    // Format date
    const formatDate = (date) => {
        if (!date) return '—';

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return '—';

        return parsedDate.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    // Delete review
    const handleDelete = async (review) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this review?'
        );

        if (!confirmed) return;

        try {
            setDeletingId(review._id);
            setError('');
            setActionMessage('');

            const response = await API.delete(
                `/admin/reviews/${review._id}`
            );

            setReviews((previous) =>
                previous.filter((item) => item._id !== review._id)
            );

            setActionMessage(
                response.data.message || 'Review deleted successfully'
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to delete review'
            );
        } finally {
            setDeletingId(null);
        }
    };

    // Change filters
    const handleTypeChange = (value) => {
        setReviewType(value);
        setCurrentPage(1);
    };

    const handleSearchChange = (value) => {
        setSearch(value);
        setCurrentPage(1);
    };

    // Render rating stars
    const renderStars = (rating) => {
        return (
            <div className="review-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        size={16}
                        fill={
                            star <= Number(rating)
                                ? 'currentColor'
                                : 'none'
                        }
                    />
                ))}
                <span>{rating}/5</span>
            </div>
        );
    };

    return (
        <div className="reviews-page">

            {/* Header */}
            <div className="reviews-header">
                <div>
                    <h1>Reviews</h1>
                    <p>View and manage feedback from your gym members.</p>
                </div>

                <button
                    className="reviews-refresh"
                    onClick={fetchReviews}
                    disabled={loading}
                >
                    <RefreshCw
                        size={17}
                        className={loading ? 'spinning' : ''}
                    />
                    Refresh
                </button>
            </div>

            {/* Statistics */}
            <div className="reviews-stats">

                <div className="review-stat-card">
                    <div className="review-stat-icon total-reviews-icon">
                        <MessageSquare size={22} />
                    </div>
                    <div>
                        <p>Total Reviews</p>
                        <h2>{reviews.length}</h2>
                    </div>
                </div>

                <div className="review-stat-card">
                    <div className="review-stat-icon average-rating-icon">
                        <Star size={22} />
                    </div>
                    <div>
                        <p>Average Rating</p>
                        <h2>{averageRating} / 5</h2>
                    </div>
                </div>

                <div className="review-stat-card">
                    <div className="review-stat-icon gym-reviews-icon">
                        <MessageSquare size={22} />
                    </div>
                    <div>
                        <p>Gym Reviews</p>
                        <h2>{gymReviews}</h2>
                    </div>
                </div>

                <div className="review-stat-card">
                    <div className="review-stat-icon plan-reviews-icon">
                        <Star size={22} />
                    </div>
                    <div>
                        <p>Plan Reviews</p>
                        <h2>{planReviews}</h2>
                    </div>
                </div>

            </div>

            {/* Reviews Content */}
            <div className="reviews-content">

                {/* Toolbar */}
                <div className="reviews-toolbar">

                    <div className="reviews-search">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search member, review or plan..."
                            value={search}
                            onChange={(e) =>
                                handleSearchChange(e.target.value)
                            }
                        />
                    </div>

                    <select
                        className="reviews-filter"
                        value={reviewType}
                        onChange={(e) =>
                            handleTypeChange(e.target.value)
                        }
                    >
                        <option value="All">All Reviews</option>
                        <option value="Gym">Gym Reviews</option>
                        <option value="Plan">Plan Reviews</option>
                    </select>

                </div>

                {error && (
                    <div className="reviews-error">{error}</div>
                )}

                {actionMessage && (
                    <div className="reviews-success">
                        {actionMessage}
                    </div>
                )}

                {/* Reviews Table */}
                <div className="reviews-table-container">

                    {loading ? (
                        <div className="reviews-message">
                            <RefreshCw size={24} className="spinning" />
                            <p>Loading reviews...</p>
                        </div>
                    ) : filteredReviews.length === 0 ? (
                        <div className="reviews-message">
                            <MessageSquare size={35} />
                            <h3>No reviews found</h3>
                            <p>Try changing your search or review filter.</p>
                        </div>
                    ) : (
                        <div className="reviews-table-wrapper">

                            <table className="reviews-table">

                                <thead>
                                    <tr>
                                        <th>MEMBER</th>
                                        <th>REVIEW TYPE</th>
                                        <th>RATING</th>
                                        <th>COMMENT</th>
                                        <th>DATE</th>
                                        <th>ACTION</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {paginatedReviews.map((review) => (
                                        <tr key={review._id}>

                                            <td>
                                                <div className="review-member">
                                                    <div className="review-avatar">
                                                        {getInitials(review)}
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {getFullName(review)}
                                                        </strong>
                                                        <small>
                                                            {review.userId?.email || 'No email'}
                                                        </small>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <div className="review-type">
                                                    <span
                                                        className={`review-type-badge ${review.reviewType?.toLowerCase()}`}
                                                    >
                                                        {review.reviewType}
                                                    </span>

                                                    {review.reviewType === 'Plan' && (
                                                        <small>
                                                            {review.planId?.planName || 'Unknown Plan'}
                                                        </small>
                                                    )}
                                                </div>
                                            </td>

                                            <td>
                                                {renderStars(review.rating)}
                                            </td>

                                            <td>
                                                <div className="review-comment">
                                                    {review.comment || 'No comment'}
                                                </div>
                                            </td>

                                            <td>
                                                {formatDate(review.createdAt)}
                                            </td>

                                            <td>
                                                <button
                                                    className="review-delete-btn"
                                                    onClick={() => handleDelete(review)}
                                                    disabled={deletingId === review._id}
                                                    title="Delete review"
                                                >
                                                    {deletingId === review._id
                                                        ? <RefreshCw size={17} className="spinning" />
                                                        : <Trash2 size={17} />
                                                    }
                                                </button>
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>

                            </table>

                        </div>
                    )}

                </div>

                {/* Pagination */}
                {!loading && filteredReviews.length > 0 && (
                    <div className="reviews-pagination">

                        <p>
                            Showing {Math.min(
                                (currentPage - 1) * PAGE_SIZE + 1,
                                filteredReviews.length
                            )}
                            {' '}to{' '}
                            {Math.min(
                                currentPage * PAGE_SIZE,
                                filteredReviews.length
                            )}
                            {' '}of {filteredReviews.length} reviews
                        </p>

                        <div className="pagination-controls">

                            <button
                                onClick={() =>
                                    setCurrentPage((page) =>
                                        Math.max(1, page - 1)
                                    )
                                }
                                disabled={currentPage === 1}
                            >
                                <ChevronLeft size={18} />
                                Previous
                            </button>

                            <span>
                                Page {currentPage} of {totalPages}
                            </span>

                            <button
                                onClick={() =>
                                    setCurrentPage((page) =>
                                        Math.min(totalPages, page + 1)
                                    )
                                }
                                disabled={currentPage === totalPages}
                            >
                                Next
                                <ChevronRight size={18} />
                            </button>

                        </div>

                    </div>
                )}

            </div>
        </div>
    );
}

export default Reviews;
