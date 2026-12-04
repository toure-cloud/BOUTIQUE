// src/pages/Profile.jsx
import React, { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Container, Paper, Typography, Box, Avatar, Grid, Divider, Chip, Button,
  TextField, Alert, CircularProgress, alpha, Dialog, DialogTitle,
  DialogContent, DialogActions, IconButton,
} from '@mui/material';
import {
  Person, Email, Phone, Badge, Edit, Save, Close, Security,
  CalendarToday, VerifiedUser, Lock,
} from '@mui/icons-material';

// ═══════════════════════════════════════════════════════════════════════════════
// PALETTE COHÉRENTE AVEC LOGIN / DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════
const T = {
  bg:        '#F8FAFC',
  surface:   '#FFFFFF',
  primary:   '#0F172A',
  secondary: '#334155',
  accent:    '#6366F1',
  accentH:   '#4F46E5',
  success:   '#10B981',
  warning:   '#F59E0B',
  danger:    '#EF4444',
  border:    '#E2E8F0',
  muted:     '#94A3B8',
  textSec:   '#64748B',
  gradient:  'linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #A855F7 100%)',
};

// ═══════════════════════════════════════════════════════════════════════════════
// UTILITAIRES SÉCURITÉ
// ═══════════════════════════════════════════════════════════════════════════════
const sanitize = (value, max = 100) => {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>"'`\\]/g, '')
    .trim()
    .slice(0, max);
};

const isValidPhone = (phone) => {
  if (!phone) return true; // optionnel
  // Format international simple
  return /^\+?[\d\s\-()]{8,20}$/.test(phone);
};

const isValidEmail = (email) => {
  if (!email) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 150;
};

const Profile = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [confirmLogout, setConfirmLogout] = useState(false);

  // Formulaire d'édition (copie locale)
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    phone: '',
  });

  // Initialisation sécurisée des données affichées
  const safeUser = useMemo(() => {
    if (!user) return null;
    return {
      first_name: sanitize(user.first_name || '', 50),
      last_name: sanitize(user.last_name || '', 50),
      username: sanitize(user.username || '', 50),
      email: sanitize(user.email || '', 150),
      phone: sanitize(user.phone || '', 20),
      date_joined: user.date_joined,
      is_staff: Boolean(user.is_staff),
      is_superuser: Boolean(user.is_superuser),
    };
  }, [user]);

  const roleLabel = useMemo(() => {
    if (!safeUser) return 'Utilisateur';
    if (safeUser.is_superuser) return 'Super Administrateur';
    if (safeUser.is_staff) return 'Administrateur';
    return 'Utilisateur';
  }, [safeUser]);

  const roleColor = useMemo(() => {
    if (!safeUser) return T.muted;
    if (safeUser.is_superuser) return '#8B5CF6';
    if (safeUser.is_staff) return T.accent;
    return T.muted;
  }, [safeUser]);

  const openEdit = useCallback(() => {
    if (!safeUser) return;
    setForm({
      first_name: safeUser.first_name,
      last_name: safeUser.last_name,
      phone: safeUser.phone,
    });
    setError(null);
    setSuccess(null);
    setEditMode(true);
  }, [safeUser]);

  const closeEdit = useCallback(() => {
    setEditMode(false);
    setError(null);
    setForm({ first_name: '', last_name: '', phone: '' });
  }, []);

  const handleChange = useCallback((field) => (e) => {
    const value = field === 'phone'
      ? e.target.value.slice(0, 20)
      : sanitize(e.target.value, field === 'email' ? 150 : 50);
    setForm((prev) => ({ ...prev, [field]: value }));
    setError(null);
  }, []);

  const handleSave = async () => {
    if (loading) return;
    setLoading(true);
    setError(null);
    setSuccess(null);

    const payload = {
      first_name: sanitize(form.first_name, 50),
      last_name: sanitize(form.last_name, 50),
      phone: sanitize(form.phone, 20),
    };

    // Validations
    if (!payload.first_name || payload.first_name.length < 2) {
      setError('Le prénom doit contenir au moins 2 caractères.');
      setLoading(false);
      return;
    }
    if (!payload.last_name || payload.last_name.length < 2) {
      setError('Le nom doit contenir au moins 2 caractères.');
      setLoading(false);
      return;
    }
    if (payload.phone && !isValidPhone(payload.phone)) {
      setError('Numéro de téléphone invalide.');
      setLoading(false);
      return;
    }

    try {
      // updateProfile doit exister dans AuthContext (à implémenter côté backend)
      if (typeof updateProfile === 'function') {
        const result = await updateProfile(payload);
        if (result?.success) {
          setSuccess('Profil mis à jour avec succès.');
          setEditMode(false);
        } else {
          setError(result?.error || 'Échec de la mise à jour.');
        }
      } else {
        // Fallback si la fonction n'existe pas encore
        setError('Fonction de mise à jour non disponible pour le moment.');
      }
    } catch (err) {
      setError('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setConfirmLogout(false);
    logout();
    navigate('/login', { replace: true });
  };

  if (!safeUser) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="warning">Session invalide. Veuillez vous reconnecter.</Alert>
      </Container>
    );
  }

  const memberSince = safeUser.date_joined
    ? new Date(safeUser.date_joined).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '—';

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: T.bg, py: 4 }}>
      <Container maxWidth="md">
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, color: T.primary }}>
            Mon profil
          </Typography>
          <Chip
            icon={<VerifiedUser sx={{ fontSize: 16 }} />}
            label={roleLabel}
            size="small"
            sx={{
              bgcolor: alpha(roleColor, 0.12),
              color: roleColor,
              fontWeight: 600,
              border: `1px solid ${alpha(roleColor, 0.25)}`,
            }}
          />
        </Box>

        {error && (
          <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" onClose={() => setSuccess(null)} sx={{ mb: 3, borderRadius: 2 }}>
            {success}
          </Alert>
        )}

        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 3,
            border: `1px solid ${T.border}`,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Bandeau gradient */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 4,
              background: T.gradient,
            }}
          />

          {/* En-tête profil */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 4, flexWrap: 'wrap' }}>
            <Avatar
              sx={{
                width: 96,
                height: 96,
                bgcolor: alpha(T.accent, 0.12),
                color: T.accent,
                fontSize: 36,
                fontWeight: 700,
                border: `3px solid ${alpha(T.accent, 0.2)}`,
              }}
            >
              {(safeUser.first_name?.[0] || safeUser.username?.[0] || 'A').toUpperCase()}
            </Avatar>

            <Box sx={{ flex: 1, minWidth: 200 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, color: T.primary }}>
                {safeUser.first_name} {safeUser.last_name}
              </Typography>
              <Typography variant="body2" sx={{ color: T.textSec, mt: 0.5 }}>
                {safeUser.email}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1.5 }}>
                <CalendarToday sx={{ fontSize: 14, color: T.muted }} />
                <Typography variant="caption" sx={{ color: T.muted }}>
                  Membre depuis le {memberSince}
                </Typography>
              </Box>
            </Box>

            {!editMode && (
              <Button
                variant="outlined"
                startIcon={<Edit />}
                onClick={openEdit}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 600,
                  borderColor: T.border,
                  color: T.primary,
                  '&:hover': {
                    borderColor: T.accent,
                    bgcolor: alpha(T.accent, 0.04),
                  },
                }}
              >
                Modifier
              </Button>
            )}
          </Box>

          <Divider sx={{ mb: 3 }} />

          {/* Mode lecture */}
          {!editMode && (
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <InfoRow icon={<Person />} label="Nom d'utilisateur" value={safeUser.username} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoRow icon={<Email />} label="Email" value={safeUser.email} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoRow
                  icon={<Phone />}
                  label="Téléphone"
                  value={safeUser.phone || 'Non renseigné'}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <InfoRow icon={<Badge />} label="Rôle" value={roleLabel} accent={roleColor} />
              </Grid>
            </Grid>
          )}

          {/* Mode édition */}
          {editMode && (
            <Box>
              <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }} icon={<Lock />}>
                Seuls les champs non sensibles peuvent être modifiés ici. L'email et le rôle
                sont gérés par l'administrateur.
              </Alert>

              <Grid container spacing={2.5}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Prénom"
                    value={form.first_name}
                    onChange={handleChange('first_name')}
                    disabled={loading}
                    inputProps={{ maxLength: 50 }}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Nom"
                    value={form.last_name}
                    onChange={handleChange('last_name')}
                    disabled={loading}
                    inputProps={{ maxLength: 50 }}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Téléphone"
                    value={form.phone}
                    onChange={handleChange('phone')}
                    disabled={loading}
                    placeholder="+225 XX XX XX XX XX"
                    inputProps={{ maxLength: 20 }}
                    sx={fieldSx}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    value={safeUser.email}
                    disabled
                    helperText="Non modifiable depuis cette page"
                    sx={fieldSx}
                  />
                </Grid>
              </Grid>

              <Box sx={{ display: 'flex', gap: 2, mt: 4, justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  startIcon={<Close />}
                  onClick={closeEdit}
                  disabled={loading}
                  sx={{ borderRadius: 2, textTransform: 'none' }}
                >
                  Annuler
                </Button>
                <Button
                  variant="contained"
                  startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <Save />}
                  onClick={handleSave}
                  disabled={loading}
                  sx={{
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 600,
                    background: T.gradient,
                    boxShadow: `0 4px 14px ${alpha(T.accent, 0.35)}`,
                    '&:hover': {
                      boxShadow: `0 6px 20px ${alpha(T.accent, 0.45)}`,
                    },
                  }}
                >
                  {loading ? 'Enregistrement…' : 'Enregistrer'}
                </Button>
              </Box>
            </Box>
          )}

          {/* Zone sécurité */}
          <Divider sx={{ my: 4 }} />
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 2,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Security sx={{ color: T.muted, fontSize: 20 }} />
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, color: T.primary }}>
                  Sécurité du compte
                </Typography>
                <Typography variant="caption" sx={{ color: T.muted }}>
                  Déconnexion sécurisée recommandée sur les appareils partagés
                </Typography>
              </Box>
            </Box>
            <Button
              variant="outlined"
              color="error"
              size="small"
              onClick={() => setConfirmLogout(true)}
              sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
            >
              Se déconnecter
            </Button>
          </Box>
        </Paper>
      </Container>

      {/* Dialog de confirmation de déconnexion */}
      <Dialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        PaperProps={{ sx: { borderRadius: 3, minWidth: 320 } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>Confirmer la déconnexion</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Vous allez être déconnecté de votre session. Toutes les données non sauvegardées
            seront perdues.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setConfirmLogout(false)} sx={{ textTransform: 'none' }}>
            Annuler
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleLogout}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2 }}
          >
            Se déconnecter
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// ─────────────────────────────────────────────────────────────
// Composants internes
// ─────────────────────────────────────────────────────────────
const InfoRow = ({ icon, label, value, accent }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
    <Box
      sx={{
        width: 40,
        height: 40,
        borderRadius: 2,
        bgcolor: alpha(accent || '#94A3B8', 0.1),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: accent || '#94A3B8',
        flexShrink: 0,
      }}
    >
      {React.cloneElement(icon, { sx: { fontSize: 20 } })}
    </Box>
    <Box>
      <Typography variant="caption" sx={{ color: '#999999', display: 'block' }}>
        {label}
      </Typography>
      <Typography
        variant="body1"
        sx={{
          fontWeight: 600,
          color: accent || '#2C2C2C',
          wordBreak: 'break-word',
        }}
      >
        {value}
      </Typography>
    </Box>
  </Box>
);

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    '&.Mui-focused fieldset': { borderColor: '#6366F1' },
    '& fieldset': { borderColor: '#E2E8F0' },
  },
};

export default Profile;
