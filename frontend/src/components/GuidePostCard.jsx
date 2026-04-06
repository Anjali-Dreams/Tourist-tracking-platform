const GuidePostCard = ({ post, onBook, onChat }) => {
    const guideData = post.guideId;
    const rating = guideData?.guideProfile?.averageRating || 0;
    const totalReviews = guideData?.guideProfile?.totalReviews || 0;

    const renderStars = (r) => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));

    return (
        <div className="guide-post-card">
            <div className="gpc-header">
                <div className="gpc-avatar">🧭</div>
                <div className="gpc-title-area">
                    <h3 className="gpc-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {post.title}
                        {guideData?.badgeType === 'Verified' && (
                            <span style={{ fontSize: '0.75rem', background: '#e0f2fe', color: '#0369a1', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>✅ Verified</span>
                        )}
                        {(rating >= 4.5 && totalReviews > 0) && (
                            <span style={{ fontSize: '0.75rem', background: '#fef3c7', color: '#b45309', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>⭐ Top Rated</span>
                        )}
                    </h3>
                    <p className="gpc-guide-name">{post.guideName || guideData?.username}</p>
                </div>
                <div className="gpc-price">
                    <span className="gpc-cost">₹{post.cost}</span>
                    <span className="gpc-cost-unit">{post.costUnit}</span>
                </div>
            </div>

            <p className="gpc-description">{post.description}</p>

            <div className="gpc-details">
                <span>📍 {post.locationName}</span>
                {post.duration && <span>⏱️ {post.duration}</span>}
                {post.contactNumber && <span>📞 {post.contactNumber}</span>}
            </div>

            {post.languages?.length > 0 && (
                <div className="gpc-tags">
                    {post.languages.map((l, i) => <span key={i} className="gpc-tag lang">{l}</span>)}
                    {post.specializations?.map((s, i) => <span key={`s${i}`} className="gpc-tag spec">{s}</span>)}
                </div>
            )}

            <div className="gpc-footer">
                <div className="gpc-rating">
                    <span className="gpc-stars">{renderStars(rating)}</span>
                    <span className="gpc-rating-text">{rating.toFixed(1)} ({totalReviews})</span>
                </div>
                <div className="gpc-actions">
                    <button className="gpc-btn chat" onClick={() => onChat && onChat(post)}>💬 Chat</button>
                    <button className="gpc-btn book" onClick={() => onBook && onBook(post)}>📅 Book</button>
                </div>
            </div>
        </div>
    );
};

export default GuidePostCard;
