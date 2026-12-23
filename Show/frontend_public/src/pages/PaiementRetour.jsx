// frontend_public/src/pages/PaiementRetour.jsx
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  CircularProgress,
  Button,
  Alert,
} from '@mui/material';
import { CheckCircle, Cancel, HourglassEmpty } from '@mui/icons-material';
import { paiementService } from '../services/paiementService';
import Seo from '../components/Seo';

const PaiementRetour = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [status, setStatus] = useState('EN_ATTENTE');
  const [transaction, setTransaction] = useState(null);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);

  const params = new URLSearchParams(location.search);
  const reference = params.get('ref');

  useEffect(() => {
    if (!reference) {
      setError("Référence de paiement manquante.");
      return;
    }

    let attempts = 0;
    const MAX_ATTEMPTS = 30; // ~60s max

    const check = async () => {
      try {
        const data = await paiementService.verifierStatut(reference);
        setTransaction(data);
        setStatus(data.statut);

        if (
          data.statut === 'PAYE' ||
          data.statut === 'ECHOUE' ||
          data.statut === 'ANNULE'
        ) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        } else {
          attempts += 1;
          if (attempts >= MAX_ATTEMPTS) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
            setStatus('ECHOUE');
            setError('Le paiement n’a pas été confirmé à temps.');
          }
        }
      } catch (err) {
        console.error('Erreur statut paiement:', err);
      }
    };

    check();
    intervalRef.current = setInterval(check, 2000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [reference]);

  // Redirection automatique quand c'est payé
  useEffect(() => {
    if (status === 'PAYE') {
      const t = setTimeout(() => {
        if (transaction?.objet_type === 'FORMATION' && transaction?.objet_id) {
          navigate(`/formations/${transaction.objet_id}`);
        } else if (transaction?.objet_type === 'COMMANDE') {
          navigate('/commande/success');
        } else if (transaction?.objet_type === 'EVENEMENT' && transaction?.objet_id) {
          navigate(`/evenements/${transaction.objet_id}`);
        } else {
          navigate('/');
        }
      }, 4000);
      return () => clearTimeout(t);
    }
  }, [status, transaction, navigate]);

  if (error) {
    return (
      <>
        <Seo title="Paiement" path="/paiement/retour" noindex />
        <Container maxWidth="sm" sx={{ py: 10 }}>
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            {error}
          </Alert>
          <Box sx={{ textAlign: 'center', mt: 3 }}>
            <Button component={Link} to="/" variant="outlined">
              Retour à l'accueil
            </Button>
          </Box>
        </Container>
      </>
    );
  }

  return (
    <>
      <Seo title="Paiement" path="/paiement/retour" noindex />

      <Container maxWidth="sm" sx={{ py: 10 }}>
        <Paper
          elevation={0}
          sx={{
            p: 5,
            textAlign: 'center',
            borderRadius: 3,
            border: '1px solid #E2E8F0',
          }}
        >
          {status === 'EN_ATTENTE' && (
            <>
              <CircularProgress sx={{ color: '#0F172A', mb: 3 }} />
              <Typography variant="h5" fontWeight={600} mb={1}>
                Vérification du paiement…
              </Typography>
              <Typography color="text.secondary" mb={2}>
                Merci de patienter, nous confirmons votre paiement auprès de notre
                partenaire.
              </Typography>
              <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                Référence : {reference}
              </Typography>
            </>
          )}

          {status === 'PAYE' && (
            <>
              <CheckCircle sx={{ fontSize: 72, color: '#059669', mb: 2 }} />
              <Typography variant="h4" fontWeight={700} color="#059669" mb={1}>
                Paiement confirmé
              </Typography>
              <Typography color="text.secondary" mb={2}>
                Merci ! Votre paiement a été reçu et validé.
              </Typography>
              <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                Référence : {reference}
              </Typography>
            </>
          )}

          {status === 'ECHOUE' && (
            <>
              <Cancel sx={{ fontSize: 72, color: '#DC2626', mb: 2 }} />
              <Typography variant="h4" fontWeight={700} color="#DC2626" mb={1}>
                Paiement échoué
              </Typography>
              <Typography color="text.secondary" mb={3}>
                Votre paiement n'a pas abouti. Vous pouvez réessayer.
              </Typography>
              <Button component={Link} to="/" variant="contained">
                Retour
              </Button>
            </>
          )}

          {status === 'ANNULE' && (
            <>
              <HourglassEmpty sx={{ fontSize: 72, color: '#D97706', mb: 2 }} />
              <Typography variant="h4" fontWeight={700} color="#D97706" mb={1}>
                Paiement annulé
              </Typography>
              <Typography color="text.secondary" mb={3}>
                Vous avez annulé le paiement. Vous pouvez réessayer à tout moment.
              </Typography>
              <Button component={Link} to="/" variant="contained">
                Retour
              </Button>
            </>
          )}
        </Paper>
      </Container>
    </>
  );
};

export default PaiementRetour;