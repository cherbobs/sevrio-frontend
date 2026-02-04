import { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/Register.scss';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (password !== confirmPassword) {
      setErrorMsg('Les mots de passe ne correspondent pas');
      return;
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/auth/register`, {
        email,
        password,
      });

      const { token, user } = res.data;

      if (user.role !== 'admin') {
        setErrorMsg("Accès refusé : vous n'avez pas le rôle admin.");
        return;
      }

      localStorage.setItem('token', token);
      localStorage.setItem("role", user.role);
      localStorage.setItem("email", user.email);
      navigate('/dashboard');
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setErrorMsg(err.response?.data?.message || "Erreur lors de l'inscription");
      } else {
        setErrorMsg("Erreur lors de l'inscription");
      }
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <h2 className="register-title">S'inscrire</h2>
        <form className="register-form" onSubmit={handleSubmit}>
          <input
            className="register-input"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="register-input"
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <input
            className="register-input"
            type="password"
            placeholder="Confirmer le mot de passe"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <button className="btn btn-register" type="submit">S'inscrire</button>
        </form>
        <div className="register-login">
          <Link to="/login" className="btn btn-register">
            J'ai déjà un compte
          </Link>
        </div>
        {errorMsg && <p style={{ color: 'red', marginTop: 8 }}>{errorMsg}</p>}
      </div>
    </div>
  );
}