// frontend_public/src/pages/FormationLive.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Button,
  Chip,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  ArrowBack,
  Mic,
  MicOff,
  Videocam,
  VideocamOff,
  ScreenShare,
  StopScreenShare,
  Chat,
  People,
  Fullscreen,
  ExitToApp,
  Cancel,
} from '@mui/icons-material';
import { getMediaUrl } from '../utils/media';

const DEFAULT_LIVE_IMAGE =
  'https://images.unsplash.com/photo-1571781926291-c77df8097c1f?w=1200&q=80';

const FormationLive = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [formation, setFormation] = useState(null);
  const [error, setError] = useState(null);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [participants, setParticipants] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);
  const [exitDialogOpen, setExitDialogOpen] = useState(false);

  const [adminControls, setAdminControls] = useState({
    micAllowed: true,
    cameraAllowed: true,
    canShareScreen: true,
    isMutedByAdmin: false,
    isCameraBlockedByAdmin: false,
  });

  useEffect(() => {
    const accessData = sessionStorage.getItem('formation_access');
    if (!accessData) {
      navigate('/verifier-code');
      return;
    }

    try {
      const data = JSON.parse(accessData);
      if (Date.now() - data.timestamp > 30 * 60 * 1000) {
        sessionStorage.removeItem('formation_access');
        navigate('/verifier-code');
        return;
      }
      setFormation(data.formation);
      setParticipants(Math.floor(Math.random() * 20) + 5);
    } catch (e) {
      navigate('/verifier-code');
    } finally {
      setLoading(false);
    }
  }, [navigate, id]);

  // Écoute plein écran (pour synchroniser l'état si l'utilisateur appuie sur Échap)
  useEffect(() => {
    const handler = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  const toggleMic = () => {
    if (!adminControls.micAllowed || adminControls.isMutedByAdmin) return;
    setIsMicOn((v) => !v);
  };

  const toggleCamera = () => {
    if (!adminControls.cameraAllowed || adminControls.isCameraBlockedByAdmin) return;
    setIsCameraOn((v) => !v);
  };

  const toggleScreenShare = () => {
    if (!adminControls.canShareScreen) return;
    setIsScreenSharing((v) => !v);
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.warn('Plein écran refusé:', err);
    }
  };

  const handleExit = () => setExitDialogOpen(true);

  const confirmExit = () => {
    sessionStorage.removeItem('formation_access');
    navigate('/');
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '70vh',
        }}
      >
        <CircularProgress sx={{ color: '#2E7D32' }} />
      </Box>
    );
  }

  if (error || !formation) {
    return (
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Alert severity="error" sx={{ borderRadius: '12px' }}>
          {error || 'Formation non disponible'}
        </Alert>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/')} sx={{ mt: 3 }}>
          Retour à l'accueil
        </Button>
      </Container>
    );
  }

  // ✅ CORRECTION : utiliser image_url
  const liveImage = getMediaUrl(formation.image_url) || DEFAULT_LIVE_IMAGE;

  return (
    <Box sx={{ bgcolor: '#0A0A0A', minHeight: '100vh', color: '#FFFFFF' }}>
      {/* Barre supérieure */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          p: 2,
          bgcolor: '#1A1A1A',
          borderBottom: '1px solid #2A2A2A',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton onClick={() => navigate('/')} sx={{ color: '#FFFFFF' }}>
            <ArrowBack />
          </IconButton>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {formation.titre}
          </Typography>
          <Chip
            label="🔴 EN DIRECT"
            size="small"
            sx={{ bgcolor: '#E53935', color: '#FFFFFF', fontWeight: 700 }}
          />
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Chip
            icon={<People sx={{ fontSize: 16 }} />}
            label={`${participants} participants`}
            size="small"
            sx={{ bgcolor: '#2A2A2A', color: '#FFFFFF' }}
          />
          <Tooltip title="Participants">
            <IconButton sx={{ color: '#FFFFFF' }}>
              <People />
            </IconButton>
          </Tooltip>
          <Tooltip title="Chat">
            <IconButton sx={{ color: '#FFFFFF' }} onClick={() => setChatOpen((v) => !v)}>
              <Chat />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Zone vidéo */}
      <Box
        sx={{
          position: 'relative',
          height: 'calc(100vh - 160px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: '#0A0A0A',
        }}
      >
        <Box
          sx={{
            width: '90%',
            maxWidth: '1200px',
            height: '80%',
            bgcolor: '#1A1A1A',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <Box
            component="img"
            src={liveImage}
            alt={formation.titre}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = DEFAULT_LIVE_IMAGE;
            }}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.3,
            }}
          />

          {(!adminControls.micAllowed || !adminControls.cameraAllowed) && (
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                bgcolor: 'rgba(0,0,0,0.8)',
                p: 4,
                borderRadius: '16px',
                textAlign: 'center',
                maxWidth: 400,
              }}
            >
              {!adminControls.micAllowed && !adminControls.cameraAllowed && (
                <>
                  <Cancel sx={{ fontSize: 48, color: '#EF4444', mb: 2 }} />
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    🚫 Micro et caméra désactivés
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                    L'administrateur a désactivé votre micro et votre caméra.
                    Veuillez attendre la réactivation.
                  </Typography>
                </>
              )}
              {!adminControls.micAllowed && adminControls.cameraAllowed && (
                <>
                  <MicOff sx={{ fontSize: 48, color: '#EF4444', mb: 2 }} />
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    🔇 Micro désactivé
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                    L'administrateur a désactivé votre microphone.
                  </Typography>
                </>
              )}
              {adminControls.micAllowed && !adminControls.cameraAllowed && (
                <>
                  <VideocamOff sx={{ fontSize: 48, color: '#EF4444', mb: 2 }} />
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    📹 Caméra désactivée
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                    L'administrateur a désactivé votre caméra.
                  </Typography>
                </>
              )}
            </Box>
          )}

          <Box
            sx={{
              position: 'absolute',
              bottom: 20,
              left: 20,
              display: 'flex',
              gap: 1,
            }}
          >
            {isMicOn && adminControls.micAllowed ? (
              <Chip
                icon={<Mic sx={{ fontSize: 16 }} />}
                label="Micro actif"
                size="small"
                sx={{ bgcolor: '#2E7D32', color: '#FFFFFF' }}
              />
            ) : (
              <Chip
                icon={<MicOff sx={{ fontSize: 16 }} />}
                label="Micro désactivé"
                size="small"
                sx={{ bgcolor: '#C62828', color: '#FFFFFF' }}
              />
            )}
            {isCameraOn && adminControls.cameraAllowed ? (
              <Chip
                icon={<Videocam sx={{ fontSize: 16 }} />}
                label="Caméra active"
                size="small"
                sx={{ bgcolor: '#2E7D32', color: '#FFFFFF' }}
              />
            ) : (
              <Chip
                icon={<VideocamOff sx={{ fontSize: 16 }} />}
                label="Caméra désactivée"
                size="small"
                sx={{ bgcolor: '#C62828', color: '#FFFFFF' }}
              />
            )}
          </Box>
        </Box>
      </Box>

      {/* Barre inférieure */}
      <Box
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 3,
          p: 2.5,
          bgcolor: '#1A1A1A',
          borderTop: '1px solid #2A2A2A',
        }}
      >
        {/* ✅ CORRECTION : disabled en prop, plus dans sx */}
        <Tooltip title={isMicOn ? 'Désactiver le micro' : 'Activer le micro'}>
          <span>
            <IconButton
              onClick={toggleMic}
              disabled={!adminControls.micAllowed || adminControls.isMutedByAdmin}
              sx={{
                color: isMicOn ? '#FFFFFF' : '#EF4444',
                bgcolor: isMicOn ? 'transparent' : 'rgba(239, 68, 68, 0.2)',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
                '&.Mui-disabled': { color: '#555', opacity: 0.5 },
              }}
            >
              {isMicOn ? <Mic fontSize="large" /> : <MicOff fontSize="large" />}
            </IconButton>
          </span>
        </Tooltip>

        <Tooltip title={isCameraOn ? 'Désactiver la caméra' : 'Activer la caméra'}>
          <span>
            <IconButton
              onClick={toggleCamera}
              disabled={
                !adminControls.cameraAllowed || adminControls.isCameraBlockedByAdmin
              }
              sx={{
                color: isCameraOn ? '#FFFFFF' : '#EF4444',
                bgcolor: isCameraOn ? 'transparent' : 'rgba(239, 68, 68, 0.2)',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
                '&.Mui-disabled': { color: '#555', opacity: 0.5 },
              }}
            >
              {isCameraOn ? (
                <Videocam fontSize="large" />
              ) : (
                <VideocamOff fontSize="large" />
              )}
            </IconButton>
          </span>
        </Tooltip>

        <Tooltip title={isScreenSharing ? 'Arrêter le partage' : "Partager l'écran"}>
          <span>
            <IconButton
              onClick={toggleScreenShare}
              disabled={!adminControls.canShareScreen}
              sx={{
                color: isScreenSharing ? '#4CAF50' : '#FFFFFF',
                bgcolor: isScreenSharing ? 'rgba(76, 175, 80, 0.2)' : 'transparent',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
                '&.Mui-disabled': { color: '#555', opacity: 0.5 },
              }}
            >
              {isScreenSharing ? (
                <StopScreenShare fontSize="large" />
              ) : (
                <ScreenShare fontSize="large" />
              )}
            </IconButton>
          </span>
        </Tooltip>

        <Tooltip title={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}>
          <IconButton
            onClick={toggleFullscreen}
            sx={{ color: '#FFFFFF', '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' } }}
          >
            <Fullscreen fontSize="large" />
          </IconButton>
        </Tooltip>

        <Tooltip title="Quitter la formation">
          <IconButton
            onClick={handleExit}
            sx={{ color: '#EF4444', '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.2)' } }}
          >
            <ExitToApp fontSize="large" />
          </IconButton>
        </Tooltip>
      </Box>

      <Dialog open={exitDialogOpen} onClose={() => setExitDialogOpen(false)}>
        <DialogTitle sx={{ fontWeight: 700 }}>Quitter la formation</DialogTitle>
        <DialogContent>
          <Typography>
            Êtes-vous sûr de vouloir quitter la formation ? Vous pourrez y revenir avec
            votre code d'accès.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExitDialogOpen(false)}>Annuler</Button>
          <Button onClick={confirmExit} variant="contained" sx={{ bgcolor: '#EF4444' }}>
            Quitter
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default FormationLive;