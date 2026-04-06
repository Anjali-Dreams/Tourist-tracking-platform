import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import './TouristGuide.css';

const defaultDestinations = [
    {
        id: 1,
        title: 'Mystic Mountain Trails',
        type: 'Adventure',
        icon: '⛰️',
        image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=600&auto=format&fit=crop',
        description: 'Explore breathtaking peaks and hidden waterfalls. Perfect for thrill-seekers looking for an unforgettable hike.',
        cost: '$45',
        facilities: ['Guide Station', 'Campsites'],
        itinerary: [
            'Day 1: Base camp arrival & acclimatization hike.',
            'Day 2: Sunrise summit trek & waterfall rappel.',
            'Day 3: Valley descent & hot springs relaxation.'
        ],
        popularity: 98
    },
    {
        id: 2,
        title: 'Historic Old Town',
        type: 'Cultural',
        icon: '🏛️',
        image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=600&auto=format&fit=crop',
        description: 'Step back in time walking through cobblestone streets, ancient ruins, and centuries-old architecture.',
        cost: 'Free Entry',
        facilities: ['Walking Paths', 'Cafes', 'History Museum'],
        itinerary: [
            'Day 1: Guided walking tour of the grand plaza.',
            'Day 2: Museum visits & traditional crafts workshop.',
            'Day 3: Culinary tour of historic corner cafes.'
        ],
        popularity: 92
    },
    {
        id: 3,
        title: 'Crystal Coastline',
        type: 'Relaxation',
        icon: '🌊',
        image: 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?q=80&w=600&auto=format&fit=crop',
        description: 'Pristine white sand beaches meets crystal clear turquoise waters. The ultimate destination to unwind.',
        cost: '$120 (Resort Access)',
        facilities: ['Cabanas', 'Restrooms', 'Food Stalls'],
        itinerary: [
            'Day 1: Beachside cabana lounging.',
            'Day 2: Snorkeling the great coral reef.',
            'Day 3: Sunset catamaran cruise.'
        ],
        popularity: 95
    },
    {
        id: 4,
        title: 'Neon City Nights',
        type: 'Cultural',
        icon: '🌃',
        image: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?q=80&w=600&auto=format&fit=crop',
        description: 'Dive into the vibrant nightlife, street food markets, and towering skyscrapers of the modern metropolis.',
        cost: '$80 (Night Tour)',
        facilities: ['Metro Access', '24/7 Security'],
        itinerary: [
            'Day 1: Arrival & skyline observation deck.',
            'Day 2: Street food tour & neon district walk.',
            'Day 3: Tech museum & underground jazz club.'
        ],
        popularity: 88
    }
];

import { API_URL } from '../config';

const TouristGuide = () => {
    const [activeCard, setActiveCard] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('All');
    
    // AI Integration States
    const [destinations, setDestinations] = useState(defaultDestinations);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTitle, setSearchTitle] = useState('Curated Itineraries');

    const categories = ['All', 'Adventure', 'Cultural', 'Relaxation'];

    const filteredDestinations = destinations.filter(dest => {
        const matchesSearch = dest.title.toLowerCase().includes(searchTerm.toLowerCase()) || dest.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'All' || dest.type === filterType;
        return matchesSearch && matchesType;
    });

    const handleGlobalSearch = async () => {
        if (!searchTerm.trim()) {
            setDestinations(defaultDestinations);
            setSearchTitle('Curated Itineraries');
            return;
        }

        setIsLoading(true);
        setSearchTitle(`AI Generating itineraries for "${searchTerm}"...`);

        try {
            const response = await fetch(`${API_URL}/api/guide/search-destination`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ searchQuery: searchTerm })
            });

            const data = await response.json();

            if (response.ok && Array.isArray(data)) {
                // Map Unsplash images to AI results
                const aiDestinations = data.map(dest => {
                    const iconMap = { 'Adventure': '⛰️', 'Cultural': '🏛️', 'Relaxation': '🌊' };
                    return {
                        ...dest,
                        icon: iconMap[dest.type] || '📍',
                        image: `https://images.unsplash.com/featured/?${encodeURIComponent(dest.title + ' ' + searchTerm)}`
                    };
                });
                setDestinations(aiDestinations);
                setSearchTitle(`Top Places near ${searchTerm}`);
            } else {
                setSearchTitle('Failed to generate itineraries. Try again.');
            }
        } catch (error) {
            console.error('Search failed', error);
            setSearchTitle('AI generation error. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="guide-page-container">
            <Navbar />

            {/* Hero Section */}
            <header className="guide-hero">
                <div className="guide-hero-content">
                    <span className="hero-badge">Global AI Trip Planner</span>
                    <h1 className="hero-title">Discover Your Next Adventure</h1>
                    <p className="hero-subtitle">Search any place on Earth. Our AI will curate destinations, costs & facilities instantly.</p>
                    
                    {/* Interactive Search Bar */}
                    <div className="hero-search-bar">
                        <span className="search-icon">🔍</span>
                        <input 
                            type="text" 
                            placeholder="e.g., Kyoto, Japan or Amalfi Coast..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleGlobalSearch()}
                        />
                        <button className="btn-search" onClick={handleGlobalSearch}>
                            {isLoading ? 'Searching...' : 'Explore'}
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Interactive Content */}
            <main className="guide-main">
                
                <section className="attention-section">
                    <div className="attention-card glassmorphism float-animation">
                        <div className="attention-info">
                            <div className="attention-icon spin-slow">🧭</div>
                            <div className="attention-text">
                                <h3>Local Nav Guide Active</h3>
                                <p>Real-time translation and trusted local guides are available anywhere you search.</p>
                            </div>
                        </div>
                        <button className="btn-glass alert-flash" onClick={() => window.location.href = '/dashboard'}>Connect Now</button>
                    </div>
                </section>

                <div className="section-header-row">
                    <h2 className="section-heading">{searchTitle}</h2>
                    <div className="filter-tags">
                        {categories.map(cat => (
                            <button 
                                key={cat} 
                                className={`filter-tag ${filterType === cat ? 'active' : ''}`}
                                onClick={() => setFilterType(cat)}
                                disabled={isLoading}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Visual Scenarios Gallery */}
                <div className="destination-gallery">
                    {isLoading ? (
                        <div className="ai-loading-container">
                            <div className="ai-spinner"></div>
                            <p>Analyzing global databases for the best tourist spots...</p>
                        </div>
                    ) : filteredDestinations.length === 0 ? (
                        <div className="no-results">
                            <span style={{ fontSize: '3rem' }}>🏜️</span>
                            <p>No destinations found matching your search.</p>
                        </div>
                    ) : (
                        filteredDestinations.map((dest) => (
                            <div
                                key={dest.id || Math.random()}
                                className={`destination-card glassmorphism ${activeCard === (dest.id || dest.title) ? 'expanded' : ''}`}
                                onMouseEnter={() => setActiveCard(dest.id || dest.title)}
                                onMouseLeave={() => setActiveCard(null)}
                            >
                                <div className="card-image-wrapper">
                                    <img src={dest.image} alt={dest.title} className="card-image" />
                                    <div className="card-badge-overlay">
                                        <span className="card-icon">{dest.icon}</span>
                                        <span className="card-badge">{dest.type}</span>
                                    </div>
                                </div>
                                
                                <div className="card-content-wrapper">
                                    <div className="title-cost-row">
                                        <h3>{dest.title}</h3>
                                        <span className="cost-badge">{dest.cost}</span>
                                    </div>
                                    <p className="card-desc">{dest.description}</p>
                                    
                                    <div className="facilities-container">
                                        {dest.facilities?.map((f, i) => (
                                            <span key={i} className="facility-pill">{f}</span>
                                        ))}
                                    </div>

                                    {/* Hover Reveal Content (Visual Scenario) */}
                                    <div className="itinerary-reveal">
                                        <h4>Suggested Itinerary:</h4>
                                        <ul>
                                            {dest.itinerary.map((item, index) => (
                                                <li key={index}><span>{index + 1}</span> {item}</li>
                                            ))}
                                        </ul>
                                        <div className="popularity-bar">
                                            <div className="fill" style={{ width: `${dest.popularity || 90}%` }}></div>
                                            <span className="pop-text">{dest.popularity || 90}% Match</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <section className="safety-tips-section glassmorphism">
                    <div className="tips-header">
                        <h2>🛡️ Essential Travel Tips</h2>
                        <p>Stay safe and secure wherever you drift.</p>
                    </div>
                    <ul className="tips-list">
                        <li>
                            <div className="tip-icon pulse-icon">📌</div>
                            <div className="tip-content">
                                <strong>Keep Location Sharing On</strong>
                                <span>Always keep your SafeTravels SOS location sharing active in crowded areas.</span>
                            </div>
                        </li>
                        <li>
                            <div className="tip-icon pulse-icon">💧</div>
                            <div className="tip-content">
                                <strong>Stay Hydrated</strong>
                                <span>The local climate varies. Carry water especially during long excursions.</span>
                            </div>
                        </li>
                        <li>
                            <div className="tip-icon pulse-icon">📸</div>
                            <div className="tip-content">
                                <strong>Cultural Respect</strong>
                                <span>Respect photography boundaries around historic or sacred sites globally.</span>
                            </div>
                        </li>
                    </ul>
                </section>
            </main>
        </div>
    );
};

export default TouristGuide;
