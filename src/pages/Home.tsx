import { Link } from 'react-router-dom';
import '../styles/Home.scss';
import serenityLogo from '../assets/Logo.png';

export default function Home() {
  return (
    <div className="home-container">
      <div className="welcome-card">
        <div className="logo">
          <img src={serenityLogo} alt="Serenity" className="logo-image" />
        </div>
        
        <div className="button-group">
          <Link to="/login" className="btn btn-login">
            Login
          </Link>
          <Link to="/register" className="btn btn-register">
            Register
          </Link>
        </div>
      </div>
    </div>
  );
}