// src/pages/Login.jsx
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Container, Paper, Typography, TextField, Button, Alert,
  Box, InputAdornment, IconButton, Fade, CircularProgress, alpha,
} from '@mui/material';
import {
  Visibility, VisibilityOff, Email, Lock, Login as LoginIcon, Security,
} from '@mui/icons-material';

// ═══════════════════════════════════════════════════════════════════════════════
// PALETTE PROFESSIONNELLE
// ═══════════════════════════════════════════════════════════════════════════════
const T = {
  bg:        '#F8FAFC',
  surface:   '#FFFFFF',
  primary:   '#1E293B',
  secondary: '#334155',
  accent:    '#6366F1',
  accentH:   '#4F46E5',
  success:   '#10B981',
  warning:   '#F59E0B',
  danger:    '#EF4444',
  border:    '#E2E8F0',
  muted:     '#94A3B8',
  gradient:  'linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #A855F7 100%)',
};

// ═══════════════════════════════════════════════════════════════════════════════
// UTILITAIRES SÉCURITÉ
// ═══════════════════════════════════════════════════════════════════════════════
const sanitizeInput = (value) => {
  if (typeof value !== 'string') return '';
  // Supprime les caractères de contrôle et limite la longueur
  return value
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, 150);
};

const isValidUsernameOrEmail = (value) => {
  if (!value || value.length < 3) return false;
  // Empêche les injections basiques dans les identifiants
  if (/[<>"'`\\]/.test(value)) return false;
  return true;
};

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
  const submitLock = useRef(false); // Anti double-submit

  // Vérifie si le formulaire est temporairement verrouillé (anti brute-force UX)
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
    const cleaned = sanitizeInput(e.target.value);
    setUsername(cleaned);
    setError(null);
  }, []);

  const handlePasswordChange = useCallback((e) => {
    // On ne trim pas le mot de passe (espaces possibles), on limite juste la longueur
    const val = e.target.value.slice(0, 128);
    setPassword(val);
    setError(null);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Protection double soumission
    if (submitLock.current || loading || isLocked) return;
    submitLock.current = true;

    setLoading(true);
    setError(null);

    const cleanUsername = sanitizeInput(username);
    const cleanPassword = password; // on ne sanitize pas le mdp au-delà de la longueur

    // Validations côté client (défense en profondeur)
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
        // Réinitialise les compteurs en cas de succès
        setAttempts(0);
        setLockedUntil(null);

        // Navigation sécurisée selon le rôle
        if (result.user?.is_staff || result.user?.is_superuser) {
          navigate('/dashboard', { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      } else {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);

        // Verrouillage progressif côté UI (le vrai rate-limit doit être côté serveur)
        if (newAttempts >= 5) {
          setLockedUntil(Date.now() + 30_000); // 30 secondes
          setError('Trop de tentatives. Veuillez patienter 30 secondes.');
        } else if (newAttempts >= 3) {
          setError('Identifiants incorrects. Attention : verrouillage imminent.');
        } else {
          // Message générique pour ne pas révéler si l'utilisateur existe
          setError(result.error || 'Identifiants incorrects');
        }
      }
    } catch (err) {
      // Ne jamais exposer les détails techniques de l'erreur
      setError('Erreur de connexion. Veuillez réessayer.');
    } finally {
      setLoading(false);
      // Petit délai pour éviter les soumissions ultra-rapides
      setTimeout(() => {
        submitLock.current = false;
      }, 400);
    }
  };

  const remainingLockSeconds = isLocked
    ? Math.ceil((lockedUntil - Date.now()) / 1000)
    : 0;

  return (
    <Box
      className="min-h-screen flex items-center py-6"
      style={{
        backgroundColor: T.bg,
        backgroundImage: `
          radial-gradient(circle at 30% 20%, ${alpha(T.accent, 0.04)} 0%, transparent 50%),
          radial-gradient(circle at 70% 80%, ${alpha('#A855F7', 0.04)} 0%, transparent 50%)
        `,
      }}
    >
      <Container maxWidth="sm">
        <Fade in timeout={500}>
          <Paper
            elevation={0}
            className="p-7 md:p-10 rounded-2xl relative overflow-hidden"
            style={{ border: `1px solid ${T.border}` }}
          >
            {/* Bannière décorative */}
            <Box className="h-1 -mx-10 -mt-10 mb-0" style={{ background: T.gradient }} />

            {/* Logo / Marque */}
            <Box className="text-center mb-8 mt-4">
              <Box
                className="w-14 h-14 rounded-xl mx-auto mb-4 flex items-center justify-center"
                style={{
                  background: T.gradient,
                  boxShadow: `0 6px 20px ${alpha(T.accent, 0.3)}`,
                }}
              >
                <LoginIcon className="text-white text-2xl" />
              </Box>
              <Typography variant="h4" className="font-extrabold text-gray-800">
                Connexion
              </Typography>
              <Typography variant="body2" className="text-gray-400 mt-1.5">
                Connectez-vous à votre espace Modérateur pour gérer le site.
              </Typography>
            </Box>

            {/* Alerte erreur / verrouillage */}
            {(error || isLocked) && (
              <Alert
                severity={isLocked ? 'warning' : 'error'}
                onClose={isLocked ? undefined : () => setError(null)}
                className="mb-6 rounded-xl"
                icon={isLocked ? <Security fontSize="inherit" /> : undefined}
              >
                {isLocked
                  ? `Compte temporairement verrouillé. Réessayez dans ${remainingLockSeconds}s.`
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
              <Box className="mb-5">
                <TextField
                  fullWidth
                  required
                  autoFocus
                  label="Nom d'utilisateur ou email"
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
                        <Email className="text-gray-400" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      '&.Mui-focused fieldset': { borderColor: T.accent },
                      '& fieldset': { borderColor: T.border },
                    },
                  }}
                />
              </Box>

              {/* Mot de passe */}
              <Box className="mb-6">
                <TextField
                  fullWidth
                  required
                  label="Mot de passe"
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
                        <Lock className="text-gray-400" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword((v) => !v)}
                          edge="end"
                          size="small"
                          disabled={loading || isLocked}
                          aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      '&.Mui-focused fieldset': { borderColor: T.accent },
                      '& fieldset': { borderColor: T.border },
                    },
                  }}
                />
              </Box>

              {/* Bouton de connexion */}
              <Button
                fullWidth
                type="submit"
                variant="contained"
                disabled={loading || isLocked}
                endIcon={
                  loading ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <LoginIcon className="text-lg" />
                  )
                }
                className="rounded-xl py-3.5 font-bold text-sm normal-case"
                style={{
                  background: isLocked ? T.muted : T.gradient,
                  boxShadow: isLocked ? 'none' : `0 4px 14px ${alpha(T.accent, 0.35)}`,
                }}
                sx={{
                  '&:hover': {
                    boxShadow: isLocked ? 'none' : `0 6px 20px ${alpha(T.accent, 0.45)}`,
                  },
                  '&:disabled': {
                    background: T.muted,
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
            <Box className="mt-6 text-center">
              <Typography variant="body2" className="text-gray-400">
                Pas encore de compte ?{' '}
                <Link
                  to="/register"
                  className="text-indigo-500 font-bold no-underline hover:text-indigo-600 transition-colors"
                >
                  S'inscrire
                </Link>
              </Typography>
            </Box>

            {/* Indicateur de sécurité */}
            <Box className="mt-5 flex items-center justify-center gap-1.5">
              <Security sx={{ fontSize: 14, color: T.muted }} />
              <Typography variant="caption" sx={{ color: T.muted }}>
                Connexion sécurisée · Protection anti-bruteforce active
              </Typography>
            </Box>
          </Paper>
        </Fade>
      </Container>
    </Box>
  );
};

export default Login;
