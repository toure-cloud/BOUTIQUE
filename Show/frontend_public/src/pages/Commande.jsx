// frontend_public/src/pages/Commande.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Container, Typography, Box, Button, Paper, Alert,
  CircularProgress, Radio, RadioGroup, FormControlLabel,
} from '@mui/material';
import { ArrowBack, Payment } from '@mui/icons-material';
import { panierService } from '../services/panierService';
import { paiementService } from '../services/paiementService';
import Seo from '../components/Seo';

const Commande = () => {
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [panier, setPanier] = useState(null);
  const [moyensPaiement, setMoyensPaiement] = useState([]);
  const [moyenSelected, setMoyenSelected] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const storedClient = localStorage.getItem('client_data');
    if (storedClient) setClient(JSON.parse(storedClient));
  }, []);

  useEffect(() => {
    if (client) {
      fetchPanier();
      fetchMoyens();
    }
  }, [client]);

  const fetchPanier = async () => {
    try {
      const data = await panierService.getPanier(client.id);
      setPanier(data);
    } catch (err) {
      console.error(err);
      setError('Impossible de récupérer votre panier.');
    }
  };

  const fetchMoyens = async () => {
    try {
      const moyens = await paiementService.getMoyensPaiement();
      setMoyensPaiement(moyens || []);
      if (moyens && moyens.length > 0) setMoyenSelected(moyens[0].id.toString());
    } catch (err) {
      console.error('Erreur moyens paiement:', err);
    }
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
    }).format(price || 0);

  const handlePayer = async () => {
    if (!panier || !panier.total) {
      setError('Panier vide.');
      return;
    }
    if (!moyenSelected) {
      setError('Veuillez sélectionner un moyen de paiement.');
      return;
    }
    try {
      setLoading(true);
      setError(null);

      const data = await paiementService.initierPaiement({
        montant: Number(panier.total),
        description: `Commande boutique — ${client.prenom} ${client.nom}`,
        objet_type: 'COMMANDE',
        objet_id: panier.id || client.id,
        moyen_paiement: parseInt(moyenSelected),
        client: {
          nom: client.nom || '',
          prenom: client.prenom || '',
          email: client.email || '',
          telephone: client.telephone || '',
        },
      });

      if (data?.payment_url) {
        window.location.href = data.payment_url;
      } else {
        throw new Error('URL de paiement indisponible.');
      }
    } catch (err) {
      console.error('Erreur paiement commande:', err);
      setError(
        err.response?.data?.error || 'Erreur lors de la préparation du paiement.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!client) {
    return (
      <>
        <Seo title="Passer commande" path="/commande" noindex />
        <Container maxWidth="lg" sx={{ py: 10, textAlign: 'center' }}>
          <Alert severity="warning">
            Veuillez vous connecter pour passer une commande.
          </Alert>
          <Button component={Link} to="/login" variant="contained" sx={{ mt: 3 }}>
            Se connecter
          </Button>
        </Container>
      </>
    );
  }

  return (
    <>
      <Seo title="Passer commande" path="/commande" noindex />

      <Container maxWidth="md" sx={{ py: 4 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/panier')}
          sx={{ mb: 3, textTransform: 'none' }}
        >
          Retour au panier
        </Button>

        <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
          Passer commande
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        <Paper sx={{ p: { xs: 3, md: 4 }, borderRadius: 2, mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
            Récapitulatif
          </Typography>
          <Typography variant="body1" sx={{ mb: 1 }}>
            <strong>Client :</strong> {client.prenom} {client.nom}
          </Typography>
          <Typography variant="body1" sx={{ mb: 1 }}>
            <strong>Email :</strong> {client.email}
          </Typography>
          <Typography variant="body1" sx={{ mb: 1 }}>
            <strong>Total à payer :</strong>{' '}
            <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>
              {formatPrice(panier?.total || 0)}
            </span>
          </Typography>
        </Paper>

        <Paper sx={{ p: { xs: 3, md: 4 }, borderRadius: 2, mb: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
            Moyen de paiement
          </Typography>

          {moyensPaiement.length === 0 ? (
            <Alert severity="warning">
              Aucun moyen de paiement disponible pour le moment.
            </Alert>
          ) : (
            <RadioGroup
              value={moyenSelected}
              onChange={(e) => setMoyenSelected(e.target.value)}
            >
              {moyensPaiement.map((m) => (
                <FormControlLabel
                  key={m.id}
                  value={m.id.toString()}
                  control={<Radio />}
                  label={
                    <Box>
                      <Typography sx={{ fontWeight: 600 }}>{m.nom}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {m.type}
                      </Typography>
                    </Box>
                  }
                  sx={{
                    mb: 1,
                    p: 1.5,
                    border: '1px solid #E2E8F0',
                    borderRadius: 2,
                    '&:hover': { bgcolor: '#F8FAFC' },
                  }}
                />
              ))}
            </RadioGroup>
          )}
        </Paper>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
          <Button
            component={Link}
            to="/panier"
            variant="outlined"
            sx={{ textTransform: 'none', borderRadius: 2, px: 3 }}
          >
            Annuler
          </Button>
          <Button
            variant="contained"
            onClick={handlePayer}
            disabled={loading || !moyenSelected || !panier?.total}
            startIcon={
              loading ? (
                <CircularProgress size={18} sx={{ color: '#fff' }} />
              ) : (
                <Payment />
              )
            }
            sx={{
              bgcolor: '#0F172A',
              borderRadius: 2,
              px: 4,
              py: 1.4,
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': { bgcolor: '#1E293B' },
              '&.Mui-disabled': { bgcolor: '#E2E8F0', color: '#94A3B8' },
            }}
          >
            {loading ? 'Redirection...' : `Payer ${formatPrice(panier?.total || 0)}`}
          </Button>
        </Box>
      </Container>
    </>
  );
};

export default Commande;