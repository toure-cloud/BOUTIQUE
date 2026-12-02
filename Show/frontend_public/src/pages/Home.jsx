// src/pages/Home.jsx
import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  alpha,
  Fade,
  Grow,
  keyframes,
} from '@mui/material';
import {
  ArrowForward,
  ArrowBack,
  Person,
  People,
  Group,
  PlayArrow,
  Check,
  Star,
  AutoAwesome,
  LocalOffer,
} from '@mui/icons-material';
import { forfaitService } from '../services/forfaitService';
import { evenementService } from '../services/evenementService';
import { formationService } from '../services/formationService';
import { produitService } from '../services/produitService';
import { getMediaUrl } from '../utils/media';
import heroImage from '../assets/images/tibetia.jpeg?url';

// ═══════════════════════════════════════════════════════════
// 🎨 DESIGN TOKENS — PREMIUM LUXURY (alignés produit)
// ═══════════════════════════════════════════════════════════
const T = {
  ivory: '#FBF9F6',
  ivoryDeep: '#F5F1EA',
  surface: '#FFFFFF',
  ink: '#0E0E0E',
  inkSoft: '#1F1F1F',
  textPrimary: '#0E0E0E',
  textSecondary: '#5A5A5A',
  textMuted: '#9A9A9A',
  border: '#EAE6DE',
  borderStrong: '#D9D3C7',
  gold: '#B8935A',
  goldSoft: 'rgba(184, 147, 90, 0.12)',
  goldDeep: '#8B6F3F',
  goldGlow: 'rgba(184, 147, 90, 0.25)',
  danger: '#B91C1C',
  success: '#166534',
  fontSerif: '"Playfair Display", Georgia, serif',
  fontSans: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
};

const float = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
`;

const pulseSoft = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 rgba(185, 28, 28, 0.4); }
  50% { box-shadow: 0 0 0 10px rgba(185, 28, 28, 0); }
`;

const shimmer = keyframes`
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
`;

const Home = () => {
  const [forfaits, setForfaits] = useState([]);
  const [evenements, setEvenements] = useState([]);
  const [formations, setFormations] = useState([]);
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selfStudyTab, setSelfStudyTab] = useState('elegance');
  const [cookieAccepted, setCookieAccepted] = useState(false);

  const selfStudyScrollRef = useRef(null);
  const boutiqueScrollRef = useRef(null);

  useEffect(() => {
    const accepted = localStorage.getItem('tibetia_cookies');
    if (accepted) setCookieAccepted(true);

    const fetchData = async () => {
      try {
        const [forfaitsData, evenementsData, formationsData, produitsData] =
          await Promise.all([
            forfaitService.getForfaits(),
            evenementService.getEvenements({ statut: 'A_VENIR' }),
            formationService.getFormations(),
            produitService.getProduits(),
          ]);

        const toList = (d) => (Array.isArray(d) ? d : d?.results || []);

        setForfaits(toList(forfaitsData).slice(0, 4));
        setEvenements(toList(evenementsData).slice(0, 3));
        setFormations(toList(formationsData));
        setProduits(toList(produitsData).slice(0, 5));
      } catch (error) {
        console.error('Erreur chargement Home:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const acceptCookies = () => {
    localStorage.setItem('tibetia_cookies', 'true');
    setCookieAccepted(true);
  };

  const relookingData = [
    {
      id: 1,
      title: 'Relooking Homme',
      description: 'Révélez votre style avec élégance et confiance',
      icon: <Person sx={{ fontSize: 44, color: T.gold }} />,
      path: '/relooking/homme',
      items: [
        'Coaching relooking personnalisé',
        "Bilan d'image complet",
        'Conseil en style vestimentaire',
        'Shopping accompagné',
        'Transformation de votre image',
      ],
    },
    {
      id: 2,
      title: 'Relooking Femme',
      description: 'Révélez votre élégance et votre beauté naturelle',
      icon: <People sx={{ fontSize: 44, color: T.gold }} />,
      path: '/relooking/femme',
      items: [
        'Relooking complet',
        'Soin du visage personnalisé',
        'Conseil vestimentaire',
        'Coiffure et style',
        'Maquillage professionnel',
        'Personnel shopping',
        'Analyse colorimétrie',
      ],
    },
    {
      id: 3,
      title: 'Relooking Atelier',
      description: 'Apprenez et transformez-vous en groupe (2 à 6 personnes)',
      icon: <Group sx={{ fontSize: 44, color: T.gold }} />,
      path: '/relooking/atelier',
      items: [
        'Atelier Style et Élégance',
        'Atelier Relooking de Groupe',
        'Masterclass Image et Confiance',
        'Apprentissage collectif',
        'Transformation en groupe',
      ],
    },
  ];

  const getEleganceData = () => {
    if (formations.length > 0) {
      return formations.map((formation) => ({
        id: formation.id,
        title: formation.titre,
        badge: formation.est_live
          ? 'LIVE'
          : formation.est_replay
          ? 'REPLAY'
          : 'PROGRAMMÉ',
        items: formation.description
          ? formation.description
              .split('. ')
              .filter((s) => s.length > 0)
              .slice(0, 4)
          : [],
        path: `/formations/${formation.id}`,
        est_live: formation.est_live,
        est_replay: formation.est_replay,
        prix: formation.prix_formate || `${formation.prix} CFA`,
        duree: formation.duree,
        date_live: formation.date_live,
        image: formation.image,
        isFormation: true,
      }));
    }
    return [
      {
        id: 1,
        title: 'Le protocole gracieux',
        badge: 'Nouveau',
        items: [
          'Langage du corps élégant',
          'Comment rayonner de confiance',
          'Comment entrer dans une pièce',
          'Comment entrer dans une voiture',
        ],
        isFormation: false,
      },
      {
        id: 2,
        title: 'Étiquette essentielle',
        items: [
          'Mœurs de table formelles',
          'Arriver avec le poise',
          'Étiquette de sièges gracieux',
          'Utilisation élégante de serviette',
        ],
        isFormation: false,
      },
      {
        id: 3,
        title: 'Élégance Essentielles',
        items: [
          'Comprendre le style élégant',
          'Construire 12 pièces clés',
          'Garde-robe alignée Lifestyle',
          "Comprendre l'ajustement et la forme",
        ],
        isFormation: false,
      },
      {
        id: 4,
        title: 'Confiance Gala',
        items: [
          "Construire un état d'esprit confiant",
          'Où trouver des galas',
          'Codes vestimentaires et quoi porter',
          'Premières impressions élégantes',
        ],
        isFormation: false,
      },
    ];
  };

  const getSelfStudyData = () => {
    return selfStudyTab === 'elegance' ? getEleganceData() : relookingData;
  };

  const scrollLeft = (ref) => {
    if (ref.current) ref.current.scrollBy({ left: -360, behavior: 'smooth' });
  };

  const scrollRight = (ref) => {
    if (ref.current) ref.current.scrollBy({ left: 360, behavior: 'smooth' });
  };

  // ─── CARTE SELF-STUDY ───────────────────────────────────────
  const renderSelfStudyCard = (item) => (
    <Card
      key={item.id}
      elevation={0}
      sx={{
        minWidth: { xs: 270, sm: 290, md: 310 },
        maxWidth: { xs: 270, sm: 290, md: 310 },
        borderRadius: 2.5,
        border: `1px solid ${T.border}`,
        overflow: 'hidden',
        bgcolor: T.surface,
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        position: 'relative',
        transition: 'all 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
        '&:hover': {
          transform: 'translateY(-10px)',
          boxShadow: `0 32px 64px -16px ${alpha(T.ink, 0.14)}`,
          borderColor: alpha(T.gold, 0.45),
          '& .card-img': { transform: 'scale(1.07)' },
          '& .card-cta': {
            bgcolor: item.est_live ? '#991B1B' : T.gold,
            boxShadow: item.est_live
              ? '0 10px 28px rgba(185,28,28,0.3)'
              : `0 10px 28px ${T.goldGlow}`,
          },
        },
      }}
    >
      {item.badge && (
        <Chip
          label={item.badge}
          size="small"
          sx={{
            position: 'absolute',
            top: 14,
            right: 14,
            zIndex: 2,
            bgcolor: item.est_live ? T.danger : T.ink,
            color: '#fff',
            fontWeight: 700,
            fontSize: '0.62rem',
            letterSpacing: 1.4,
            height: 26,
            borderRadius: 1.5,
            fontFamily: T.fontSans,
            boxShadow: item.est_live
              ? '0 4px 14px rgba(185,28,28,0.35)'
              : '0 4px 12px rgba(0,0,0,0.15)',
            ...(item.est_live && {
              animation: `${pulseSoft} 2.2s ease-in-out infinite`,
            }),
          }}
        />
      )}

      <Box
        sx={{
          height: 180,
          bgcolor: T.ivoryDeep,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {selfStudyTab === 'elegance' ? (
          item.image ? (
            <CardMedia
              component="img"
              className="card-img"
              image={getMediaUrl(item.image)}
              alt={item.title}
              onError={(e) => {
                e.target.style.display = 'none';
              }}
              sx={{
                height: '100%',
                width: '100%',
                objectFit: 'cover',
                transition: 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />
          ) : (
            <Typography sx={{ fontSize: '3rem', opacity: 0.12 }}>🎓</Typography>
          )
        ) : (
          <Box
            sx={{
              width: 88,
              height: 88,
              borderRadius: '50%',
              bgcolor: T.goldSoft,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'transform 0.4s ease',
              '.MuiCard-root:hover &': { transform: 'scale(1.08)' },
            }}
          >
            {item.icon}
          </Box>
        )}

        {selfStudyTab === 'elegance' && item.est_live && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              bgcolor: 'rgba(185,28,28,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Chip
              icon={<PlayArrow sx={{ color: '#fff !important', fontSize: 17 }} />}
              label="EN DIRECT"
              sx={{
                bgcolor: T.danger,
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.7rem',
                letterSpacing: 1.2,
                height: 32,
                borderRadius: 1.5,
                fontFamily: T.fontSans,
                boxShadow: '0 6px 20px rgba(185,28,28,0.4)',
              }}
            />
          </Box>
        )}
      </Box>

      <CardContent
        sx={{
          flexGrow: 1,
          p: 3.2,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Typography
          sx={{
            fontWeight: 500,
            color: T.textPrimary,
            mb: 1.3,
            fontSize: '1.2rem',
            fontFamily: T.fontSerif,
            lineHeight: 1.28,
            minHeight: 54,
          }}
        >
          {item.title}
        </Typography>

        {selfStudyTab === 'relooking' && item.description && (
          <Typography
            sx={{
              color: T.textSecondary,
              fontSize: '0.86rem',
              mb: 2.2,
              lineHeight: 1.6,
              fontFamily: T.fontSans,
            }}
          >
            {item.description}
          </Typography>
        )}

        {selfStudyTab === 'elegance' && item.isFormation && (
          <Box
            sx={{
              mb: 2.4,
              p: 1.8,
              bgcolor: T.ivoryDeep,
              borderRadius: 1.5,
              border: `1px solid ${T.border}`,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.8 }}>
              <Typography
                sx={{
                  color: T.textMuted,
                  fontSize: '0.68rem',
                  letterSpacing: 1.2,
                  textTransform: 'uppercase',
                  fontFamily: T.fontSans,
                  fontWeight: 600,
                }}
              >
                Prix
              </Typography>
              <Typography
                sx={{
                  color: T.textPrimary,
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  fontFamily: T.fontSans,
                }}
              >
                {item.prix}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography
                sx={{
                  color: T.textMuted,
                  fontSize: '0.68rem',
                  letterSpacing: 1.2,
                  textTransform: 'uppercase',
                  fontFamily: T.fontSans,
                  fontWeight: 600,
                }}
              >
                Durée
              </Typography>
              <Typography
                sx={{
                  color: T.textSecondary,
                  fontSize: '0.86rem',
                  fontFamily: T.fontSans,
                }}
              >
                {item.duree}
              </Typography>
            </Box>
          </Box>
        )}

        <Typography
          sx={{
            color: T.gold,
            fontWeight: 700,
            fontSize: '0.65rem',
            letterSpacing: 2,
            mb: 1.3,
            textTransform: 'uppercase',
            fontFamily: T.fontSans,
          }}
        >
          {selfStudyTab === 'elegance' ? 'Vous apprendrez' : 'Prestations'}
        </Typography>

        <List dense disablePadding sx={{ mb: 2.8, flexGrow: 1 }}>
          {item.items.slice(0, 4).map((point, idx) => (
            <ListItem key={idx} disablePadding sx={{ py: 0.35 }}>
              <ListItemIcon sx={{ minWidth: 24 }}>
                <Check sx={{ fontSize: 15, color: T.gold }} />
              </ListItemIcon>
              <ListItemText
                primary={point}
                slotProps={{
                  primary: {
                    sx: {
                      color: T.textSecondary,
                      fontSize: '0.82rem',
                      lineHeight: 1.45,
                      fontFamily: T.fontSans,
                    },
                  },
                }}
              />
            </ListItem>
          ))}
        </List>

        {(selfStudyTab === 'relooking' && item.path) ||
        (selfStudyTab === 'elegance' && item.isFormation) ? (
          <Button
            component={Link}
            to={item.path}
            fullWidth
            className="card-cta"
            sx={{
              mt: 'auto',
              bgcolor: item.est_live ? T.danger : T.ink,
              color: '#fff',
              borderRadius: 1.5,
              py: 1.4,
              textTransform: 'uppercase',
              fontSize: '0.72rem',
              letterSpacing: 2.2,
              fontWeight: 700,
              fontFamily: T.fontSans,
              transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
              boxShadow: '0 6px 20px rgba(14,14,14,0.12)',
            }}
            endIcon={
              item.est_live ? (
                <PlayArrow sx={{ fontSize: 16 }} />
              ) : (
                <ArrowForward sx={{ fontSize: 16 }} />
              )
            }
          >
            {item.est_live
              ? 'Rejoindre'
              : selfStudyTab === 'relooking'
              ? 'Découvrir'
              : 'Détails'}
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );

  // ─── CARTE BOUTIQUE ─────────────────────────────────────────
  const renderBoutiqueCard = (product) => {
    const prixAffiche =
      product.prix_formate ||
      (product.prix_actuel != null
        ? `${Number(product.prix_actuel).toLocaleString('fr-FR')} CFA`
        : product.prix != null
        ? `${Number(product.prix).toLocaleString('fr-FR')} CFA`
        : '—');

    const enPromo = Boolean(product.est_en_promotion && product.prix_promotion);
    const enRupture = product.est_disponible === false || product.quantite_stock === 0;
    const rating = product.note != null ? Number(product.note).toFixed(1) : null;

    return (
      <Card
        key={product.id}
        elevation={0}
        sx={{
          minWidth: { xs: 250, sm: 270, md: 290 },
          maxWidth: { xs: 250, sm: 270, md: 290 },
          borderRadius: 2.5,
          border: `1px solid ${T.border}`,
          overflow: 'hidden',
          bgcolor: T.surface,
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          position: 'relative',
          transition: 'all 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
          '&:hover': {
            transform: 'translateY(-10px)',
            boxShadow: `0 32px 64px -16px ${alpha(T.ink, 0.14)}`,
            borderColor: alpha(T.gold, 0.45),
            '& .product-img': { transform: 'scale(1.07)' },
            '& .voir-btn': {
              bgcolor: T.ink,
              color: '#fff',
              borderColor: T.ink,
            },
          },
        }}
      >
        {enPromo && (
          <Chip
            icon={<LocalOffer sx={{ fontSize: 13, color: '#fff !important' }} />}
            label="PROMO"
            size="small"
            sx={{
              position: 'absolute',
              top: 14,
              left: 14,
              zIndex: 2,
              bgcolor: T.gold,
              color: '#fff',
              fontWeight: 700,
              fontSize: '0.62rem',
              letterSpacing: 1.3,
              height: 26,
              borderRadius: 1.5,
              fontFamily: T.fontSans,
              boxShadow: `0 4px 14px ${T.goldGlow}`,
            }}
          />
        )}

        <Box
          sx={{
            height: 220,
            overflow: 'hidden',
            position: 'relative',
            bgcolor: T.ivoryDeep,
          }}
        >
          {product.image_url || product.image_principale ? (
            <Box
              component="img"
              className="product-img"
              src={getMediaUrl(product.image_url || product.image_principale)}
              alt={product.nom}
              onError={(e) => {
                e.target.style.display = 'none';
              }}
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transition: 'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />
          ) : (
            <Box
              sx={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: T.textMuted,
                fontSize: '2.4rem',
                opacity: 0.35,
              }}
            >
              🛍️
            </Box>
          )}

          {rating && (
            <Chip
              icon={<Star sx={{ fontSize: 13, color: `${T.gold} !important` }} />}
              label={rating}
              size="small"
              sx={{
                position: 'absolute',
                bottom: 14,
                right: 14,
                bgcolor: alpha('#fff', 0.96),
                backdropFilter: 'blur(10px)',
                fontWeight: 700,
                fontSize: '0.72rem',
                height: 28,
                borderRadius: 1.5,
                fontFamily: T.fontSans,
                border: `1px solid ${T.border}`,
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              }}
            />
          )}
        </Box>

        <CardContent
          sx={{
            flexGrow: 1,
            p: 3.2,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Typography
            sx={{
              fontWeight: 500,
              color: T.textPrimary,
              mb: 0.9,
              fontFamily: T.fontSerif,
              fontSize: '1.15rem',
              lineHeight: 1.3,
              minHeight: 50,
            }}
          >
            {product.nom}
          </Typography>
          <Typography
            sx={{
              color: T.textSecondary,
              fontSize: '0.86rem',
              mb: 2.6,
              lineHeight: 1.55,
              flexGrow: 1,
              fontFamily: T.fontSans,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {product.description}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 1.5,
            }}
          >
            <Box>
              {enPromo && (
                <Typography
                  sx={{
                    color: T.textMuted,
                    fontSize: '0.76rem',
                    textDecoration: 'line-through',
                    fontFamily: T.fontSans,
                  }}
                >
                  {Number(product.prix).toLocaleString('fr-FR')} CFA
                </Typography>
              )}
              <Typography
                sx={{
                  fontWeight: 600,
                  color: enPromo ? T.goldDeep : T.textPrimary,
                  fontSize: '1.1rem',
                  fontFamily: T.fontSerif,
                  letterSpacing: -0.3,
                }}
              >
                {prixAffiche}
              </Typography>
            </Box>
            <Button
              component={Link}
              to={`/boutique/produit/${product.id}`}
              size="small"
              disabled={enRupture}
              className="voir-btn"
              sx={{
                color: T.textPrimary,
                textTransform: 'uppercase',
                fontWeight: 700,
                fontSize: '0.68rem',
                letterSpacing: 1.6,
                borderRadius: 1.5,
                px: 2.4,
                py: 0.9,
                border: `1.5px solid ${T.borderStrong}`,
                fontFamily: T.fontSans,
                transition: 'all 0.3s ease',
                flexShrink: 0,
                '&.Mui-disabled': {
                  opacity: 0.45,
                  borderColor: T.border,
                },
              }}
            >
              {enRupture ? 'Épuisé' : 'Voir'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    );
  };

  return (
    <Box sx={{ bgcolor: T.ivory }}>
      {/* ─── HERO ─────────────────────────────────────────────── */}
      <Box
        sx={{
          minHeight: { xs: '92vh', md: '100vh' },
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <Box
          component="img"
          src={heroImage}
          alt="Madame Tibetia"
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 20%',
            transform: 'scale(1.03)',
            transition: 'transform 12s ease-out',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(to bottom, rgba(14,14,14,0.25) 0%, rgba(14,14,14,0.48) 40%, rgba(14,14,14,0.88) 100%)',
          }}
        />

        {/* Accent line top */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 3,
            background: `linear-gradient(90deg, transparent, ${T.gold}, transparent)`,
            opacity: 0.7,
            zIndex: 2,
          }}
        />

        <Container
          maxWidth="lg"
          sx={{
            position: 'relative',
            zIndex: 1,
            textAlign: 'center',
            py: { xs: 8, md: 12 },
          }}
        >
          <Fade in timeout={1000}>
            <Box>
              <Typography
                sx={{
                  color: alpha('#fff', 0.8),
                  letterSpacing: 7,
                  fontWeight: 500,
                  fontSize: { xs: '0.68rem', md: '0.78rem' },
                  textTransform: 'uppercase',
                  mb: 3.5,
                  fontFamily: T.fontSans,
                }}
              >
                Madame Tibetia
              </Typography>

              <Typography
                sx={{
                  color: '#fff',
                  fontFamily: T.fontSerif,
                  fontWeight: 400,
                  fontSize: { xs: '2.7rem', sm: '3.5rem', md: '4.7rem' },
                  lineHeight: 1.06,
                  letterSpacing: -1.4,
                  mb: 2.8,
                  maxWidth: 860,
                  mx: 'auto',
                }}
              >
                L’élégance est un art
                <br />
                <Box
                  component="span"
                  sx={{
                    fontStyle: 'italic',
                    color: alpha('#fff', 0.9),
                  }}
                >
                  et une bonne qualité de vie
                </Box>
              </Typography>

              <Typography
                sx={{
                  color: alpha('#fff', 0.65),
                  mb: 6.5,
                  fontWeight: 300,
                  fontSize: { xs: '0.9rem', md: '1.05rem' },
                  letterSpacing: 3,
                  textTransform: 'uppercase',
                  fontFamily: T.fontSans,
                }}
              >
                Soyez la bienvenue
              </Typography>

              <Button
                component={Link}
                to="/formations"
                variant="contained"
                size="large"
                sx={{
                  bgcolor: '#fff',
                  color: T.ink,
                  px: { xs: 4.5, md: 6.5 },
                  py: 1.9,
                  borderRadius: 2,
                  textTransform: 'uppercase',
                  fontSize: { xs: '0.76rem', md: '0.84rem' },
                  letterSpacing: 2.8,
                  fontWeight: 700,
                  fontFamily: T.fontSans,
                  boxShadow: '0 16px 48px rgba(0,0,0,0.28)',
                  transition: 'all 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
                  '&:hover': {
                    bgcolor: T.gold,
                    color: '#fff',
                    boxShadow: `0 20px 56px ${T.goldGlow}`,
                    transform: 'translateY(-4px)',
                  },
                }}
                endIcon={<ArrowForward sx={{ fontSize: 18 }} />}
              >
                Commencer à apprendre
              </Button>
            </Box>
          </Fade>
        </Container>
      </Box>

      {/* ─── SELF-STUDY ───────────────────────────────────────── */}
      <Box sx={{ py: { xs: 9, md: 13 }, bgcolor: T.ivory }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 6.5 }}>
            <Typography
              sx={{
                color: T.gold,
                fontSize: '0.68rem',
                letterSpacing: 3.8,
                textTransform: 'uppercase',
                fontWeight: 700,
                fontFamily: T.fontSans,
                mb: 1.8,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
                bgcolor: T.goldSoft,
                px: 2,
                py: 0.7,
                borderRadius: 1,
              }}
            >
              <AutoAwesome sx={{ fontSize: 14 }} />
              Apprentissage
            </Typography>
            <Typography
              sx={{
                fontWeight: 400,
                color: T.textPrimary,
                mb: 1.8,
                fontFamily: T.fontSerif,
                fontSize: { xs: '2.3rem', md: '3.1rem' },
                letterSpacing: -0.7,
              }}
            >
              Self-Study
            </Typography>
            <Typography
              sx={{
                color: T.textSecondary,
                maxWidth: 480,
                mx: 'auto',
                fontSize: '1.02rem',
                fontFamily: T.fontSans,
                fontWeight: 300,
                lineHeight: 1.6,
              }}
            >
              Formations en ligne et programmes de relooking
            </Typography>
          </Box>

          {/* Tabs */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: 1.2,
              mb: 6.5,
              p: 0.6,
              bgcolor: T.ivoryDeep,
              borderRadius: 2,
              width: 'fit-content',
              mx: 'auto',
              border: `1px solid ${T.border}`,
            }}
          >
            {['elegance', 'relooking'].map((tab) => (
              <Button
                key={tab}
                onClick={() => setSelfStudyTab(tab)}
                sx={{
                  px: 3.8,
                  py: 1.25,
                  borderRadius: 1.5,
                  textTransform: 'uppercase',
                  fontWeight: 700,
                  fontSize: '0.7rem',
                  letterSpacing: 2.2,
                  fontFamily: T.fontSans,
                  bgcolor: selfStudyTab === tab ? T.ink : 'transparent',
                  color: selfStudyTab === tab ? '#fff' : T.textSecondary,
                  minWidth: 140,
                  transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                  boxShadow:
                    selfStudyTab === tab
                      ? '0 4px 16px rgba(14,14,14,0.15)'
                      : 'none',
                  '&:hover': {
                    bgcolor: selfStudyTab === tab ? T.inkSoft : alpha(T.gold, 0.08),
                    color: selfStudyTab === tab ? '#fff' : T.gold,
                  },
                }}
              >
                {tab === 'elegance' ? 'Elegance Times' : 'Relooking'}
              </Button>
            ))}
          </Box>

          <Box sx={{ position: 'relative' }}>
            <IconButton
              onClick={() => scrollLeft(selfStudyScrollRef)}
              sx={{
                position: 'absolute',
                left: { xs: -8, md: -22 },
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 2,
                bgcolor: T.surface,
                border: `1px solid ${T.border}`,
                width: 48,
                height: 48,
                borderRadius: 1.5,
                display: { xs: 'none', sm: 'flex' },
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
                '&:hover': {
                  bgcolor: T.ink,
                  color: '#fff',
                  borderColor: T.ink,
                  transform: 'translateY(-50%) scale(1.06)',
                },
              }}
            >
              <ArrowBack sx={{ fontSize: 18 }} />
            </IconButton>

            <Box
              ref={selfStudyScrollRef}
              sx={{
                display: 'flex',
                gap: 3.2,
                overflowX: 'auto',
                py: 2,
                px: 0.5,
                scrollBehavior: 'smooth',
                '&::-webkit-scrollbar': { height: 4 },
                '&::-webkit-scrollbar-track': { bgcolor: T.ivoryDeep, borderRadius: 2 },
                '&::-webkit-scrollbar-thumb': {
                  bgcolor: T.borderStrong,
                  borderRadius: 2,
                },
              }}
            >
              {getSelfStudyData().map((item) => renderSelfStudyCard(item))}
            </Box>

            <IconButton
              onClick={() => scrollRight(selfStudyScrollRef)}
              sx={{
                position: 'absolute',
                right: { xs: -8, md: -22 },
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 2,
                bgcolor: T.surface,
                border: `1px solid ${T.border}`,
                width: 48,
                height: 48,
                borderRadius: 1.5,
                display: { xs: 'none', sm: 'flex' },
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
                '&:hover': {
                  bgcolor: T.ink,
                  color: '#fff',
                  borderColor: T.ink,
                  transform: 'translateY(-50%) scale(1.06)',
                },
              }}
            >
              <ArrowForward sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>

          <Box sx={{ textAlign: 'center', mt: 6.5 }}>
            <Button
              component={Link}
              to={selfStudyTab === 'elegance' ? '/formations' : '/relooking/femme'}
              sx={{
                color: T.textPrimary,
                fontSize: '0.76rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: 2.2,
                borderBottom: `1.5px solid ${T.borderStrong}`,
                borderRadius: 0,
                pb: 0.7,
                fontFamily: T.fontSans,
                transition: 'all 0.3s ease',
                '&:hover': {
                  borderColor: T.gold,
                  color: T.gold,
                  bgcolor: 'transparent',
                },
              }}
            >
              Voir tous les programmes →
            </Button>
          </Box>
        </Container>
      </Box>

      {/* ─── BOUTIQUE ─────────────────────────────────────────── */}
      <Box sx={{ py: { xs: 9, md: 13 }, bgcolor: T.surface }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 6.5 }}>
            <Typography
              sx={{
                color: T.gold,
                fontSize: '0.68rem',
                letterSpacing: 3.8,
                textTransform: 'uppercase',
                fontWeight: 700,
                fontFamily: T.fontSans,
                mb: 1.8,
              }}
            >
              Sélection
            </Typography>
            <Typography
              sx={{
                fontWeight: 400,
                color: T.textPrimary,
                mb: 1.8,
                fontFamily: T.fontSerif,
                fontSize: { xs: '2.3rem', md: '3.1rem' },
                letterSpacing: -0.7,
              }}
            >
              Boutique élégante
            </Typography>
            <Typography
              sx={{
                color: T.textSecondary,
                maxWidth: 500,
                mx: 'auto',
                fontSize: '1.02rem',
                fontFamily: T.fontSans,
                fontWeight: 300,
                lineHeight: 1.6,
              }}
            >
              Des produits sélectionnés avec soin pour votre bien-être et votre
              élégance
            </Typography>
          </Box>

          {produits.length === 0 && !loading ? (
            <Box sx={{ textAlign: 'center', py: 7, color: T.textMuted }}>
              <Typography sx={{ fontFamily: T.fontSans }}>
                Aucun produit disponible pour le moment.
              </Typography>
            </Box>
          ) : (
            <Box sx={{ position: 'relative' }}>
              <IconButton
                onClick={() => scrollLeft(boutiqueScrollRef)}
                sx={{
                  position: 'absolute',
                  left: { xs: -8, md: -22 },
                  top: '50%',
                  transform: 'translateY(-50%)',
                  zIndex: 2,
                  bgcolor: T.surface,
                  border: `1px solid ${T.border}`,
                  width: 48,
                  height: 48,
                  borderRadius: 1.5,
                  display: { xs: 'none', sm: 'flex' },
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
                  '&:hover': {
                    bgcolor: T.ink,
                    color: '#fff',
                    borderColor: T.ink,
                    transform: 'translateY(-50%) scale(1.06)',
                  },
                }}
              >
                <ArrowBack sx={{ fontSize: 18 }} />
              </IconButton>

              <Box
                ref={boutiqueScrollRef}
                sx={{
                  display: 'flex',
                  gap: 3.2,
                  overflowX: 'auto',
                  py: 2,
                  px: 0.5,
                  scrollBehavior: 'smooth',
                  '&::-webkit-scrollbar': { height: 4 },
                  '&::-webkit-scrollbar-track': {
                    bgcolor: T.ivoryDeep,
                    borderRadius: 2,
                  },
                  '&::-webkit-scrollbar-thumb': {
                    bgcolor: T.borderStrong,
                    borderRadius: 2,
                  },
                }}
              >
                {produits.map((product) => renderBoutiqueCard(product))}
              </Box>

              <IconButton
                onClick={() => scrollRight(boutiqueScrollRef)}
                sx={{
                  position: 'absolute',
                  right: { xs: -8, md: -22 },
                  top: '50%',
                  transform: 'translateY(-50%)',
                  zIndex: 2,
                  bgcolor: T.surface,
                  border: `1px solid ${T.border}`,
                  width: 48,
                  height: 48,
                  borderRadius: 1.5,
                  display: { xs: 'none', sm: 'flex' },
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
                  '&:hover': {
                    bgcolor: T.ink,
                    color: '#fff',
                    borderColor: T.ink,
                    transform: 'translateY(-50%) scale(1.06)',
                  },
                }}
              >
                <ArrowForward sx={{ fontSize: 18 }} />
              </IconButton>
            </Box>
          )}

          <Box sx={{ textAlign: 'center', mt: 6.5 }}>
            <Button
              component={Link}
              to="/boutique"
              variant="contained"
              sx={{
                bgcolor: T.ink,
                color: '#fff',
                px: 5.5,
                py: 1.7,
                borderRadius: 2,
                textTransform: 'uppercase',
                fontSize: '0.74rem',
                letterSpacing: 2.6,
                fontWeight: 700,
                fontFamily: T.fontSans,
                boxShadow: '0 8px 28px rgba(14,14,14,0.15)',
                transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                '&:hover': {
                  bgcolor: T.gold,
                  boxShadow: `0 14px 36px ${T.goldGlow}`,
                  transform: 'translateY(-3px)',
                },
              }}
              endIcon={<ArrowForward sx={{ fontSize: 17 }} />}
            >
              Voir toute la boutique
            </Button>
          </Box>
        </Container>
      </Box>

      {/* ─── ÉVÉNEMENTS ───────────────────────────────────────── */}
      <Box sx={{ py: { xs: 9, md: 13 }, bgcolor: T.ivory }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 6.5 }}>
            <Typography
              sx={{
                color: T.gold,
                fontSize: '0.68rem',
                letterSpacing: 3.8,
                textTransform: 'uppercase',
                fontWeight: 700,
                fontFamily: T.fontSans,
                mb: 1.8,
              }}
            >
              Agenda
            </Typography>
            <Typography
              sx={{
                fontWeight: 400,
                color: T.textPrimary,
                mb: 1.8,
                fontFamily: T.fontSerif,
                fontSize: { xs: '2.3rem', md: '3.1rem' },
                letterSpacing: -0.7,
              }}
            >
              Événements à venir
            </Typography>
            <Typography
              sx={{
                color: T.textSecondary,
                maxWidth: 480,
                mx: 'auto',
                fontSize: '1.02rem',
                fontFamily: T.fontSans,
                fontWeight: 300,
                lineHeight: 1.6,
              }}
            >
              Participez à nos prochains événements pour vivre une expérience unique
            </Typography>
          </Box>

          <Grid container spacing={3.5}>
            {evenements.map((evenement, idx) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={evenement.id}>
                <Grow in timeout={400 + idx * 120}>
                  <Card
                    elevation={0}
                    sx={{
                      borderRadius: 2.5,
                      border: `1px solid ${T.border}`,
                      overflow: 'hidden',
                      height: '100%',
                      bgcolor: T.surface,
                      transition: 'all 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
                      '&:hover': {
                        transform: 'translateY(-10px)',
                        boxShadow: `0 32px 64px -16px ${alpha(T.ink, 0.14)}`,
                        borderColor: alpha(T.gold, 0.45),
                        '& .event-img': { transform: 'scale(1.06)' },
                        '& .event-btn': {
                          bgcolor: T.ink,
                          color: '#fff',
                          borderColor: T.ink,
                        },
                      },
                    }}
                  >
                    {evenement.image && (
                      <Box sx={{ height: 210, overflow: 'hidden' }}>
                        <CardMedia
                          component="img"
                          className="event-img"
                          height="210"
                          image={getMediaUrl(evenement.image)}
                          alt={evenement.titre}
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                          sx={{
                            objectFit: 'cover',
                            transition:
                              'transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
                          }}
                        />
                      </Box>
                    )}
                    <CardContent sx={{ p: 3.5 }}>
                      <Typography
                        sx={{
                          color: T.gold,
                          fontWeight: 700,
                          fontSize: '0.68rem',
                          letterSpacing: 1.6,
                          textTransform: 'uppercase',
                          fontFamily: T.fontSans,
                          mb: 1.4,
                        }}
                      >
                        {new Date(evenement.date_debut).toLocaleDateString(
                          'fr-FR',
                          {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          }
                        )}
                      </Typography>
                      <Typography
                        sx={{
                          fontWeight: 500,
                          color: T.textPrimary,
                          mb: 1.1,
                          fontFamily: T.fontSerif,
                          fontSize: '1.3rem',
                          lineHeight: 1.25,
                        }}
                      >
                        {evenement.titre}
                      </Typography>
                      <Typography
                        sx={{
                          color: T.textSecondary,
                          fontSize: '0.9rem',
                          mb: 0.6,
                          fontFamily: T.fontSans,
                        }}
                      >
                        {evenement.theme}
                      </Typography>
                      <Typography
                        sx={{
                          color: T.textMuted,
                          fontSize: '0.86rem',
                          mb: 3.2,
                          fontFamily: T.fontSans,
                        }}
                      >
                        📍 {evenement.lieu}
                      </Typography>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 1.5,
                        }}
                      >
                        <Typography
                          sx={{
                            color: T.textMuted,
                            fontSize: '0.78rem',
                            fontFamily: T.fontSans,
                          }}
                        >
                          Places : {evenement.places_restantes}/
                          {evenement.places_total}
                        </Typography>
                        <Button
                          component={Link}
                          to={`/evenements/${evenement.id}`}
                          size="small"
                          className="event-btn"
                          sx={{
                            borderRadius: 1.5,
                            border: `1.5px solid ${T.borderStrong}`,
                            color: T.textPrimary,
                            textTransform: 'uppercase',
                            fontWeight: 700,
                            fontSize: '0.68rem',
                            letterSpacing: 1.5,
                            px: 2.6,
                            py: 0.95,
                            fontFamily: T.fontSans,
                            transition: 'all 0.3s ease',
                            flexShrink: 0,
                          }}
                        >
                          Participer
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grow>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ textAlign: 'center', mt: 6.5 }}>
            <Button
              component={Link}
              to="/evenements"
              sx={{
                border: `1.5px solid ${T.borderStrong}`,
                color: T.textPrimary,
                borderRadius: 2,
                px: 5.5,
                py: 1.6,
                textTransform: 'uppercase',
                fontWeight: 700,
                fontSize: '0.72rem',
                letterSpacing: 2.2,
                fontFamily: T.fontSans,
                transition: 'all 0.35s ease',
                '&:hover': {
                  borderColor: T.ink,
                  bgcolor: T.ink,
                  color: '#fff',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              Voir tous les événements
            </Button>
          </Box>
        </Container>
      </Box>

      {/* ─── COOKIE BANNER ────────────────────────────────────── */}
      {!cookieAccepted && (
        <Box
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            bgcolor: alpha(T.ink, 0.96),
            backdropFilter: 'blur(16px) saturate(1.3)',
            color: '#fff',
            py: 2.2,
            px: { xs: 2.5, md: 5 },
            zIndex: 1200,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2,
            borderTop: `1px solid rgba(255,255,255,0.08)`,
          }}
        >
          <Typography
            sx={{
              color: 'rgba(255,255,255,0.82)',
              fontSize: '0.84rem',
              fontFamily: T.fontSans,
              fontWeight: 300,
              maxWidth: 640,
            }}
          >
            Ce site utilise des cookies pour vous offrir la meilleure expérience.{' '}
            <Link
              to="/privacy"
              style={{ color: T.gold, textDecoration: 'underline' }}
            >
              En savoir plus
            </Link>
          </Typography>
          <Button
            onClick={acceptCookies}
            variant="contained"
            sx={{
              bgcolor: '#fff',
              color: T.ink,
              borderRadius: 1.5,
              px: 3.8,
              py: 1.1,
              textTransform: 'uppercase',
              fontSize: '0.7rem',
              letterSpacing: 2,
              fontWeight: 700,
              fontFamily: T.fontSans,
              transition: 'all 0.3s ease',
              '&:hover': {
                bgcolor: T.gold,
                color: '#fff',
              },
            }}
          >
            Accepter
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default Home;