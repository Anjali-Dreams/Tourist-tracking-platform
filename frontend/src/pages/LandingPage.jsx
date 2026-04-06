import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import MapComponent from '../components/MapComponent';
import '../App.css';

const LandingPage = () => {
    const { t } = useTranslation();
    const [currentSlide, setCurrentSlide] = useState(0);

    const slides = [
        {
            title: t('explore_world'),
            subtitle: t('real_time_tracking'),
            image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?ixlib=rb-4.0.3&auto=format&fit=crop&w=2021&q=80',
        },
        {
            title: t('instant_sos'),
            subtitle: t('instant_sos_desc'),
            image: 'https://images.unsplash.com/photo-1506748686214-e9df14d4d9d0?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
        },
        {
            title: t('trusted_by'),
            subtitle: t('trusted_desc'),
            image: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
        },
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 5000);
        return () => clearInterval(interval);
    }, [slides.length]);

    return (
        <div className="landing-page">
            <Navbar />

            {/* Hero Section */}
            <section className="hero-section" style={{ backgroundImage: `url(${slides[currentSlide].image})` }}>
                <div className="hero-overlay"></div>
                <div className="hero-content">
                    <h1 className="fade-in">{slides[currentSlide].title}</h1>
                    <p className="slide-up">{slides[currentSlide].subtitle}</p>
                    <div className="hero-buttons">
                        <Link to="/register" className="btn-hero bounce">{t('start_journey')}</Link>
                        <Link to="/dashboard" className="btn-hero btn-sos-demo" style={{ background: 'linear-gradient(135deg, #FF3366, #E60000)', marginLeft: '20px' }}>{t('emergency_sos')}</Link>
                    </div>
                </div>
                <div className="hero-dots">
                    {slides.map((_, index) => (
                        <span
                            key={index}
                            className={`dot ${index === currentSlide ? 'active' : ''}`}
                            onClick={() => setCurrentSlide(index)}
                        ></span>
                    ))}
                </div>
            </section>

            {/* Live Map Preview Section */}
            <section className="map-preview-section" style={{ height: '500px', position: 'relative' }}>
                <div style={{ height: '100%', width: '100%' }}>
                    <MapComponent role="guest" />
                </div>
                <div className="map-overlay-text" style={{ position:'absolute', top:0, background:'linear-gradient(to bottom, rgba(3,6,16,0.9), transparent)', width:'100%', padding:'2rem', pointerEvents:'none' }}>
                    <h2 className="section-title" style={{margin:0, fontSize:'2rem'}}>Live Global Tracking</h2>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="features-section">
                <h2 className="section-title">Why Choose SafeTravels?</h2>
                <div className="features-grid">
                    <div className="feature-card hover-lift">
                        <div className="icon">📍</div>
                        <h3>Real-Time Tracking</h3>
                        <p>Share your live location with trusted contacts and admins for peace of mind.</p>
                    </div>
                    <div className="feature-card hover-lift">
                        <div className="icon">🚨</div>
                        <h3>Instant SOS</h3>
                        <p>Trigger an emergency alert with a single click. Dispatch help to your exact coordinates.</p>
                    </div>
                    <div className="feature-card hover-lift">
                        <div className="icon">🛡️</div>
                        <h3>24/7 Monitoring</h3>
                        <p>Our dedicated admin team monitors alerts round-the-clock to ensure your safety.</p>
                    </div>
                </div>
            </section>

            {/* Testimonials Section */}
            <section id="testimonials" className="testimonials-section">
                <h2 className="section-title">Happy Travelers</h2>
                <div className="testimonials-slider">
                    <div className="testimonial-card">
                        <p>"SafeTravels saved my trip when I got lost in the mountains. The SOS button works instantly!"</p>
                        <h4>- Sarah J.</h4>
                    </div>
                    <div className="testimonial-card">
                        <p>"I feel so much safer knowing someone is watching over my trek. Highly recommended."</p>
                        <h4>- Mike T.</h4>
                    </div>
                    <div className="testimonial-card">
                        <p>"Professional, reliable, and easy to use. The best travel companion app."</p>
                        <h4>- Emily R.</h4>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="footer">
                <p>&copy; 2026 SafeTravels. All rights reserved. Global Readiness Level: V2.0.</p>
            </footer>
        </div>
    );
};

export default LandingPage;
