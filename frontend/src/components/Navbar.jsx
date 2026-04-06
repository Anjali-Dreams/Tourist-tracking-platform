import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import AuthContext from '../context/AuthContext';
import '../App.css';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const { i18n } = useTranslation();

    const getDashboardLink = () => {
        if (!user) return '/dashboard';
        if (user.role === 'admin') return '/admin';
        if (user.role === 'guide') return '/guide-dashboard';
        return '/dashboard';
    };

    const changeLanguage = (e) => {
        i18n.changeLanguage(e.target.value);
    };

    return (
        <nav className="main-navbar">
            <div className="navbar-brand">
                <Link to="/">SafeTravels</Link>
            </div>
            <div className="navbar-links">
                <Link to="/">Home</Link>
                <Link to="/guide">Tourist Guide</Link>
                <a href="#features">Features</a>
                <a href="#testimonials">Testimonials</a>
                
                <select onChange={changeLanguage} defaultValue={i18n.language} className="lang-select">
                    <option value="en">EN</option>
                    <option value="es">ES</option>
                    <option value="fr">FR</option>
                    <option value="hi">HI</option>
                </select>

                {user ? (
                    <>
                        <Link to={getDashboardLink()}>
                            Dashboard
                        </Link>
                        <button onClick={logout} className="btn-nav">
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register" className="btn-nav">
                            Get Started
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
