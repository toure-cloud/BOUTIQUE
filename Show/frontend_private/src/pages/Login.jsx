// src/pages/Login.jsx
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Container, Paper, Typography, TextField, Button, Alert,
  Box, InputAdornment, Fade, CircularProgress, alpha,
  Stack, Chip,
} from '@mui/material';
import {
  Visibility, VisibilityOff, Email, Lock, Login as LoginIcon, Security,
  Storefront, LocalMall, VerifiedUser, CheckCircle, ArrowForward,
} from '@mui/icons-material';

// ═══════════════════════════════════════════════════════════════════════════════
// PALETTE (revisitée)
// ═══════════════════════════════════════════════════════════════════════════════
const T = {
  bg:        '#F8FAFC',
  surface:   '#FFFFFF',
  primary:   '#0F172A',
  secondary: '#1E293B',
  accent:    '#6366F1',
  accentH:   '#4F46E5',
  accent2:   '#A855F7',
  success:   '#10B981',
  warning:   '#F59E0B',
  danger:    '#EF4444',
  border:    '#E2E8F0',
  muted:     '#94A3B8',
  gradient:  'linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #A855F7 100%)',
  darkPanel: 'linear-gradient(145deg, #0F172A 0%, #1E1B4B 55%, #312E81 100%)',
};

// ═══════════════════════════════════════════════════════════════════════════════
// UTILITAIRES SÉCURITÉ
// ═══════════════════════════════════════════════════════════════════════════════
const sanitizeInput = (value) => {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, 150);
};

const isValidUsernameOrEmail = (value) => {
  if (!value || value.length < 3) return false;
  if (/[<>"'`\\]/.test(value)) return false;
  return true;
};

// ═══════════════════════════════════════════════════════════════════════════════
// FEATURES PANNEAU GAUCHE
// ═══════════════════════════════════════════════════════════════════════════════
const FEATURES = [
  { icon: <LocalMall fontSize="small" />, text: 'Gestion complète du catalogue produits' },
  { icon: <VerifiedUser fontSize="small" />, text: 'Sécurité renforcée & anti-bruteforce' },
  { icon: <CheckCircle fontSize="small" />, text: 'Suivi des commandes en temps réel' },
];

// ═══════════════════════════════════════════════════════════════════════════════
// COMPOSANT PRINCIPAL
// ═══════════════════════════════════════════════════════════════════════════════
const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(null);

  const { login } = useAuth();
  const navigate = useNavigate();
  const formRef = useRef(null);
  const submitLock = useRef(false);

  const isLocked = lockedUntil && Date.now() < lockedUntil;

  useEffect(() => {
    if (!isLocked) return;
    const timer = setInterval(() => {
      if (Date.now() >= lockedUntil) {
        setLockedUntil(null);
        setAttempts(0);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isLocked, lockedUntil]);

  const handleUsernameChange = useCallback((e) => {
    setUsername(sanitizeInput(e.target.value));
    setError(null);
  }, []);

  const handlePasswordChange = useCallback((e) => {
    setPassword(e.target.value.slice(0, 128));
    setError(null);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLock.current || loading || isLocked) return;
    submitLock.current = true;

    setLoading(true);
    setError(null);

    const cleanUsername = sanitizeInput(username);
    const cleanPassword = password;

    if (!cleanUsername || !cleanPassword) {
      setError('Veuillez remplir tous les champs');
      setLoading(false);
      submitLock.current = false;
      return;
    }
    if (!isValidUsernameOrEmail(cleanUsername)) {
      setError('Identifiant invalide');
      setLoading(false);
      submitLock.current = false;
      return;
    }
    if (cleanPassword.length < 6) {
      setError('Mot de passe trop court');
      setLoading(false);
      submitLock.current = false;
      return;
    }

    try {
      const result = await login(cleanUsername, cleanPassword);

      if (result.success) {
        setAttempts(0);
        setLockedUntil(null);
        if (result.user?.is_staff || result.user?.is_superuser) {
          navigate('/dashboard', { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      } else {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        if (newAttempts >= 5) {
          setLockedUntil(Date.now() + 30_000);
          setError('Trop de tentatives. Veuillez patienter 30 secondes.');
        } else if (newAttempts >= 3) {
          setError('Identifiants incorrects. Attention : verrouillage imminent.');
        } else {
          setError(result.error || 'Identifiants incorrects');
        }
      }
    } catch (err) {
      setError('Erreur de connexion. Veuillez réessayer.');
    } finally {
      setLoading(false);
      setTimeout(() => { submitLock.current = false; }, 400);
    }
  };

  const remainingLockSeconds = isLocked
    ? Math.ceil((lockedUntil - Date.now()) / 1000)
    : 0;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        bgcolor: T.bg,
        backgroundImage: `
          radial-gradient(circle at 15% 15%, ${alpha(T.accent, 0.06)} 0%, transparent 40%),
          radial-gradient(circle at 85% 85%, ${alpha(T.accent2, 0.06)} 0%, transparent 40%)
        `,
      }}
    >
      {/* ═══════════════ PANNEAU GAUCHE — MARQUE (≥ md) ═══════════════ */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          width: { md: '45%', lg: '50%' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: { md: 5, lg: 7 },
          position: 'relative',
          overflow: 'hidden',
          background: T.darkPanel,
          color: 'white',
        }}
      >
        {/* Décor : cercles flous */}
        <Box sx={{
          position: 'absolute', top: -120, right: -120,
          width: 380, height: 380, borderRadius: '50%',
          background: alpha(T.accent, 0.22), filter: 'blur(80px)',
          pointerEvents: 'none',
        }} />
        <Box sx={{
          position: 'absolute', bottom: -140, left: -100,
          width: 420, height: 420, borderRadius: '50%',
          background: alpha(T.accent2, 0.22), filter: 'blur(100px)',
          pointerEvents: 'none',
        }} />

        {/* Logo / marque */}
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ position: 'relative', zIndex: 1 }}>
          <Box sx={{
            width: 44, height: 44, borderRadius: '12px',
            background: T.gradient,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 8px 24px ${alpha(T.accent, 0.5)}`,
          }}>
            <Storefront fontSize="small" />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: 18, letterSpacing: -0.3 }}>
              BOUTIQUE
            </Typography>
            <Typography sx={{ fontSize: 11, color: alpha('#FFFFFF', 0.55), letterSpacing: 2 }}>
              ESPACE MODÉRATEUR
            </Typography>
          </Box>
        </Stack>

        {/* Bloc central */}
        <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 480 }}>
          <Chip
            label="Plateforme sécurisée"
            size="small"
            icon={<VerifiedUser sx={{ fontSize: 14, color: '#A5B4FC !important' }} />}
            sx={{
              mb: 3,
              bgcolor: alpha('#FFFFFF', 0.08),
              color: alpha('#FFFFFF', 0.85),
              border: `1px solid ${alpha('#FFFFFF', 0.12)}`,
              fontWeight: 500,
              fontSize: 11,
            }}
          />
          <Typography
            sx={{
              fontSize: { md: 34, lg: 42 },
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: -1,
              mb: 2,
            }}
          >
            Pilotez votre boutique
            <Box component="span" sx={{
              display: 'block',
              background: 'linear-gradient(135deg, #A5B4FC 0%, #D8B4FE 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              depuis un seul espace.
            </Box>
          </Typography>
          <Typography sx={{ color: alpha('#FFFFFF', 0.65), fontSize: 15, lineHeight: 1.7, mb: 4 }}>
            Catalogue, commandes, clients — tout est centralisé dans un tableau de bord
            pensé pour votre équipe.
          </Typography>

          <Stack spacing={1.6}>
            {FEATURES.map((f, i) => (
              <Stack key={i} direction="row" spacing={1.4} alignItems="center">
                <Box sx={{
                  width: 32, height: 32, borderRadius: '10px',
                  bgcolor: alpha('#FFFFFF', 0.08),
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#A5B4FC',
                  flexShrink: 0,
                }}>
                  {f.icon}
                </Box>
                <Typography sx={{ color: alpha('#FFFFFF', 0.8), fontSize: 14 }}>
                  {f.text}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        {/* Footer panneau */}
        <Typography sx={{ position: 'relative', zIndex: 1, fontSize: 12, color: alpha('#FFFFFF', 0.4) }}>
          © {new Date().getFullYear()} BOUTIQUE · Tous droits réservés
        </Typography>
      </Box>

      {/* ═══════════════ PANNEAU DROIT — FORMULAIRE ═══════════════ */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 2, sm: 4 },
        }}
      >
        <Container maxWidth="sm" disableGutters>
          <Fade in timeout={450}>
            <Box>
              {/* En-tête mobile */}
              <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 1.2, mb: 3, mt: 1 }}>
                <Box sx={{
                  width: 38, height: 38, borderRadius: '10px',
                  background: T.gradient,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white',
                  boxShadow: `0 6px 18px ${alpha(T.accent, 0.4)}`,
                }}>
                  <Storefront fontSize="small" />
                </Box>
                <Typography sx={{ fontWeight: 800, fontSize: 16, color: T.primary }}>
                  BOUTIQUE
                </Typography>
              </Box>

              <Paper
                elevation={0}
                sx={{
                  p: { xs: 3, sm: 5 },
                  borderRadius: '20px',
                  border: `1px solid ${T.border}`,
                  bgcolor: T.surface,
                  boxShadow: `0 8px 32px ${alpha(T.primary, 0.04)}`,
                }}
              >
                {/* Titre */}
                <Box sx={{ mb: 4 }}>
                  <Typography sx={{
                    fontSize: { xs: 24, sm: 28 },
                    fontWeight: 800,
                    color: T.primary,
                    letterSpacing: -0.6,
                    mb: 0.8,
                  }}>
                    Bon retour 👋
                  </Typography>
                  <Typography sx={{ color: T.muted, fontSize: 14 }}>
                    Connectez-vous à votre espace pour continuer.
                  </Typography>
                </Box>

                {/* Alerte */}
                {(error || isLocked) && (
                  <Alert
                    severity={isLocked ? 'warning' : 'error'}
                    onClose={isLocked ? undefined : () => setError(null)}
                    icon={isLocked ? <Security fontSize="small" /> : undefined}
                    sx={{
                      mb: 3,
                      borderRadius: '12px',
                      fontSize: 13,
                      '& .MuiAlert-icon': { fontSize: 20 },
                    }}
                  >
                    {isLocked
                      ? `Compte verrouillé. Réessayez dans ${remainingLockSeconds}s.`
                      : error}
                  </Alert>
                )}

                <Box
                  component="form"
                  ref={formRef}
                  onSubmit={handleSubmit}
                  noValidate
                  autoComplete="off"
                >
                  {/* Identifiant */}
                  <Box sx={{ mb: 2.5 }}>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: T.secondary, mb: 0.8, ml: 0.2 }}>
                      Identifiant
                    </Typography>
                    <TextField
                      fullWidth
                      required
                      autoFocus
                      placeholder="Nom d'utilisateur ou email"
                      variant="outlined"
                      value={username}
                      onChange={handleUsernameChange}
                      disabled={loading || isLocked}
                      inputProps={{
                        maxLength: 150,
                        autoComplete: 'username',
                        spellCheck: false,
                        'aria-label': "Nom d'utilisateur ou email",
                      }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Email sx={{ color: T.muted, fontSize: 20 }} />
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '12px',
                          bgcolor: '#F8FAFC',
                          fontSize: 14.5,
                          '& fieldset': { borderColor: T.border },
                          '&:hover fieldset': { borderColor: alpha(T.accent, 0.4) },
                          '&.Mui-focused fieldset': { borderColor: T.accent, borderWidth: 2 },
                          '&.Mui-focused': { bgcolor: T.surface },
                        },
                      }}
                    />
                  </Box>

                  {/* Mot de passe + VOIR / MASQUER bien visible */}
                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.8, ml: 0.2 }}>
                      <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: T.secondary }}>
                        Mot de passe
                      </Typography>
                      <Button
                        type="button"
                        size="small"
                        onClick={() => setShowPassword((v) => !v)}
                        disabled={loading || isLocked}
                        startIcon={showPassword
                          ? <VisibilityOff sx={{ fontSize: '16px !important' }} />
                          : <Visibility sx={{ fontSize: '16px !important' }} />}
                        sx={{
                          textTransform: 'none',
                          fontSize: 12,
                          fontWeight: 600,
                          color: T.accent,
                          minWidth: 'auto',
                          p: '2px 6px',
                          borderRadius: '6px',
                          '&:hover': {
                            bgcolor: alpha(T.accent, 0.08),
                            color: T.accentH,
                          },
                        }}
                        aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                      >
                        {showPassword ? 'Masquer' : 'Voir'}
                      </Button>
                    </Box>
                    <TextField
                      fullWidth
                      required
                      placeholder="Entrez votre mot de passe"
                      type={showPassword ? 'text' : 'password'}
                      variant="outlined"
                      value={password}
                      onChange={handlePasswordChange}
                      disabled={loading || isLocked}
                      inputProps={{
                        maxLength: 128,
                        autoComplete: 'current-password',
                        'aria-label': 'Mot de passe',
                      }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Lock sx={{ color: T.muted, fontSize: 20 }} />
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '12px',
                          bgcolor: '#F8FAFC',
                          fontSize: 14.5,
                          '& fieldset': { borderColor: T.border },
                          '&:hover fieldset': { borderColor: alpha(T.accent, 0.4) },
                          '&.Mui-focused fieldset': { borderColor: T.accent, borderWidth: 2 },
                          '&.Mui-focused': { bgcolor: T.surface },
                        },
                      }}
                    />
                  </Box>

                  {/* Bouton connexion */}
                  <Button
                    fullWidth
                    type="submit"
                    variant="contained"
                    disabled={loading || isLocked}
                    endIcon={
                      loading
                        ? <CircularProgress size={16} color="inherit" />
                        : <ArrowForward sx={{ fontSize: '18px !important' }} />
                    }
                    sx={{
                      mt: 1,
                      py: 1.5,
                      borderRadius: '12px',
                      fontWeight: 700,
                      fontSize: 14,
                      textTransform: 'none',
                      background: isLocked ? T.muted : T.gradient,
                      boxShadow: isLocked ? 'none' : `0 6px 20px ${alpha(T.accent, 0.4)}`,
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        background: isLocked ? T.muted : T.gradient,
                        boxShadow: isLocked ? 'none' : `0 8px 26px ${alpha(T.accent, 0.5)}`,
                        transform: isLocked ? 'none' : 'translateY(-1px)',
                      },
                      '&:disabled': {
                        background: T.muted,
                        color: 'white',
                        boxShadow: 'none',
                      },
                    }}
                  >
                    {loading
                      ? 'Connexion en cours…'
                      : isLocked
                        ? `Verrouillé (${remainingLockSeconds}s)`
                        : 'Se connecter'}
                  </Button>
                </Box>

                {/* Lien inscription */}
                <Box sx={{ mt: 3, textAlign: 'center' }}>
                  <Typography sx={{ fontSize: 13.5, color: T.muted }}>
                    Pas encore de compte ?{' '}
                    <Link
                      to="/register"
                      style={{
                        color: T.accent,
                        fontWeight: 700,
                        textDecoration: 'none',
                      }}
                    >
                      Créer un compte
                    </Link>
                  </Typography>
                </Box>

                {/* Indicateur sécurité */}
                <Box sx={{
                  mt: 3.5, pt: 2.5,
                  borderTop: `1px dashed ${T.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 0.8,
                }}>
                  <Security sx={{ fontSize: 14, color: T.success }} />
                  <Typography sx={{ fontSize: 11.5, color: T.muted, letterSpacing: 0.2 }}>
                    Connexion sécurisée · Protection anti‑bruteforce
                  </Typography>
                </Box>
              </Paper>
            </Box>
          </Fade>
        </Container>
      </Box>
    </Box>
  );
};

export default Login;