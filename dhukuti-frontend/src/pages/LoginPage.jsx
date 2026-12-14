import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Form, InputGroup } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { DEMO_USERS } from '../data/seed';
import { IconEye, IconMoon, IconSun } from '../components/Icons';

export default function LoginPage() {
  const { login, loginAsDemoRole } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(email, password, rememberMe);
    setLoading(false);
    if (!result.ok) {
      setError(result.message || 'Invalid credentials.');
      return;
    }
    navigate(result.user.homePath || '/dashboard', { replace: true });
  };

  const handleDemoLogin = async (role) => {
    setError('');
    setLoading(true);
    const result = await loginAsDemoRole(role);
    setLoading(false);
    if (result.ok) {
      navigate(result.user.homePath || '/dashboard', { replace: true });
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ backgroundColor: 'var(--dhk-bg)' }}>
      <div className="flex-grow-1 container-fluid px-0 d-flex">
        <div className="row g-0 flex-grow-1 w-100">
          {/* Left Branding Panel */}
          <div
            className="col-lg-6 d-flex flex-column justify-content-between p-4 p-md-5 text-white"
            style={{
              background:
                'linear-gradient(145deg, #0f766e 0%, #115e59 55%, #083344 100%)',
            }}
          >
            <div className="d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center gap-2">
                <div
                  className="d-flex align-items-center justify-content-center rounded-3 fw-bold"
                  style={{
                    width: 40,
                    height: 40,
                    backgroundColor: 'rgba(255,255,255,0.18)',
                    fontSize: '1.2rem',
                  }}
                >
                  ध
                </div>
                <span className="fw-bold fs-5">Dhukuti</span>
              </div>
              <span className="badge rounded-pill bg-light text-dark px-3 py-2 fw-semibold">
                BCA Project II · Mid-Term
              </span>
            </div>

            <div className="my-5" style={{ maxWidth: 460 }}>
              <h1 className="display-6 fw-bold mb-3">
                Digital Sahakari Savings &amp; Loan Management
              </h1>
              <p className="fs-6 opacity-90 mb-4">
                Transparent member deposits, door-to-door daily collection reconciliation,
                reducing-balance EMI schedules, and rule-based loan eligibility scoring.
              </p>
              <div
                className="p-3 rounded-4"
                style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
              >
                <div className="small fw-semibold mb-1">Built for Nepali Cooperatives</div>
                <div className="small opacity-75">
                  Supports Bikram Sambat (BS) dates, Nepali rupee grouping, four user roles,
                  and full audit accountability.
                </div>
              </div>
            </div>

            <div className="small opacity-75 d-flex justify-content-between">
              <span>Dhukuti Savings &amp; Credit Cooperative Ltd.</span>
              <span>Demo data mode</span>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="col-lg-6 d-flex flex-column justify-content-center align-items-center p-4 p-md-5">
            <div className="w-100" style={{ maxWidth: 420 }}>
              <div className="d-flex justify-content-end mb-3">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
                  onClick={toggleTheme}
                  aria-label="Toggle color theme"
                >
                  {theme === 'light' ? <IconMoon size={15} /> : <IconSun size={15} />}
                  <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
                </button>
              </div>

              <div className="dhk-card p-4 p-md-4">
                <h2 className="h4 fw-bold mb-1">Sign in to Dhukuti</h2>
                <p className="text-muted small mb-4">
                  Enter your cooperative credentials or pick a demo role below.
                </p>

                {error && (
                  <Alert variant="danger" className="py-2 small">
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3" controlId="loginEmail">
                    <Form.Label className="small fw-semibold">Email address</Form.Label>
                    <Form.Control
                      type="email"
                      placeholder="cashier@dhukuti.coop"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3" controlId="loginPassword">
                    <Form.Label className="small fw-semibold">Password</Form.Label>
                    <InputGroup>
                      <Form.Control
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <Button
                        variant="outline-secondary"
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        <IconEye size={16} off={showPassword} />
                      </Button>
                    </InputGroup>
                  </Form.Group>

                  <Form.Group className="mb-3" controlId="loginRemember">
                    <Form.Check
                      type="checkbox"
                      label="Remember me on this device"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="small text-muted"
                    />
                  </Form.Group>

                  <Button
                    type="submit"
                    className="w-100 dhk-btn-primary py-2 mb-3"
                    disabled={loading}
                  >
                    {loading ? 'Signing in…' : 'Sign in'}
                  </Button>
                </Form>

                <hr className="my-3" />

                <div className="small fw-semibold text-muted mb-2">
                  Quick demo login (seeded roles)
                </div>
                <div className="row g-2">
                  {DEMO_USERS.map((demo) => (
                    <div className="col-6" key={demo.role}>
                      <Button
                        type="button"
                        variant="outline-secondary"
                        size="sm"
                        className="w-100 text-start py-2 px-2"
                        onClick={() => handleDemoLogin(demo.role)}
                        disabled={loading}
                      >
                        <div className="fw-semibold small" style={{ color: 'var(--dhk-text)' }}>
                          {demo.roleLabel}
                        </div>
                        <div
                          className="text-muted text-truncate"
                          style={{ fontSize: '0.7rem' }}
                        >
                          {demo.name}
                        </div>
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-center mt-3 small text-muted">
                <span className="dhk-badge dhk-badge-inactive">Demo data</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
