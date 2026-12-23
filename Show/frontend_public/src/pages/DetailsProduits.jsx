// frontend_public/src/pages/DetailsProduits.jsx
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Button,
  IconButton,
  Alert,
  Snackbar,
  Divider,
  Breadcrumbs,
  Rating,
  Skeleton,
  alpha,
  Stack,
  Fade,
  Zoom,
  Grow,
  keyframes,
} from '@mui/material';
import {
  ArrowBack,
  Favorite,
  FavoriteBorder,
  Share,
  CheckCircle,
  Add,
  Remove,
  LocalShipping,
  Verified,
  Payment,
  Security,
  NavigateNext,
  ShoppingBag,
  AutoAwesome,
  LocalOffer,
  ZoomIn,
  Close,
} from '@mui/icons-material';
import { produitService } from '../services/produitService';
import { panierService } from '../services/panierService';
import { getMediaUrl } from '../utils/media';
import Seo from '../components/Seo';
import heroImage from '../assets/images/tibetia.jpeg';

// ═══════════════════════════════════════════
// 🎨 DESIGN TOKENS — PREMIUM
// ═══════════════════════════════════════════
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
  fontSans: '"Inter", -apple-system, sans-serif',
};

const shimmer = keyframes`
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
`;
const float = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
`;
const pulseSoft = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 rgba(184, 147, 90, 0.35); }
  50% { box-shadow: 0 0 0 8px rgba(184, 147, 90, 0); }
`;

const extractUrl = (img) => {
  if (!img) return null;
  if (typeof img === 'string') return img;
  return img.image_url || img.image || img.url || img.file || null;
};

const DetailsProduits = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const mainImgRef = useRef(null);

  const [produit, setProduit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantite, setQuantite] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [addedToCart, setAddedToCart] = useState(false);
  const [adding, setAdding] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    fetchProduit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchProduit = async () => {
    setLoading(true);
    setError(null);
    setImageLoaded(false);
    try {
      const data = await produitService.getProduitById(id);
      setProduit(data);
      setSelectedImage(getMediaUrl(data?.image_url || data?.image_principale) || heroImage);
      setQuantite(1);
    } catch (err) {
      console.error(err);
      setError('Impossible de charger le produit.');
    } finally {
      setLoading(false);
    }
  };

  const { mainImage, allImages } = useMemo(() => {
    if (!produit) {
      return { mainImage: heroImage, allImages: [heroImage] };
    }
    const main =
      getMediaUrl(produit.image_url || produit.image_principale) || heroImage;
    const secondary = Array.isArray(produit.images_secondaires)
      ? produit.images_secondaires
      : [];
    const secondaryUrls = secondary
      .map((img) => {
        const raw = extractUrl(img);
        return raw ? getMediaUrl(raw) : null;
      })
      .filter((u) => typeof u === 'string' && u.length > 0);
    const uniqueSecondaries = [...new Set(secondaryUrls)].filter((u) => u !== main);
    const all = [main, ...uniqueSecondaries].filter(Boolean);
    return { mainImage: main, allImages: all };
  }, [produit]);

  const activeImage = selectedImage || mainImage;

  const ajouterAuPanier = async () => {
    if (!produit) return;

    const storedClient = localStorage.getItem('client_data');
    if (!storedClient) {
      setSnack({ open: true, message: 'Connectez-vous pour ajouter au panier', severity: 'warning' });
      setTimeout(() => navigate('/login'), 1500);
      return;
    }

    let client;
    try {
      client = JSON.parse(storedClient);
    } catch {
      localStorage.removeItem('client_data');
      setSnack({ open: true, message: 'Session invalide, reconnectez-vous', severity: 'warning' });
      setTimeout(() => navigate('/login'), 1500);
      return;
    }

    setAdding(true);
    try {
      await panierService.ajouterProduit(client.id, produit.id, quantite);
      setAddedToCart(true);
      setSnack({ open: true, message: 'Ajouté au panier', severity: 'success' });
      setTimeout(() => setAddedToCart(false), 2800);
    } catch (err) {
      const status = err.response?.status;
      if (status === 401 || status === 403) {
        localStorage.removeItem('client_data');
        localStorage.removeItem('client_api_token');
        setSnack({ open: true, message: 'Session expirée, reconnectez-vous', severity: 'warning' });
        setTimeout(() => navigate('/login'), 1500);
      } else {
        setSnack({
          open: true,
          message: err.response?.data?.error || "Impossible d'ajouter au panier",
          severity: 'error',
        });
      }
    } finally {
      setAdding(false);
    }
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
    }).format(Number(price) || 0);

  // ─── LOADING ────────────────────────────────────
  if (loading) {
    return (
      <Box sx={{ bgcolor: T.ivory, minHeight: '100vh', py: { xs: 4, md: 8 } }}>
        <Container maxWidth="xl">
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: '1.2fr 1fr' },
              gap: { xs: 4, lg: 10 },
            }}
          >
            <Box>
              <Skeleton
                variant="rectangular"
                sx={{
                  aspectRatio: '4/5',
                  borderRadius: 2,
                  bgcolor: alpha(T.border, 0.6),
                  background: `linear-gradient(90deg, ${T.ivoryDeep} 25%, ${T.border} 50%, ${T.ivoryDeep} 75%)`,
                  backgroundSize: '200% 100%',
                  animation: `${shimmer} 1.6s ease-in-out infinite`,
                }}
              />
              <Box sx={{ display: 'flex', gap: 1.5, mt: 2.5 }}>
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton
                    key={i}
                    variant="rectangular"
                    width={80}
                    height={100}
                    sx={{ borderRadius: 1.5, bgcolor: alpha(T.border, 0.5) }}
                  />
                ))}
              </Box>
            </Box>
            <Box sx={{ pt: { lg: 2 } }}>
              <Skeleton width="28%" height={16} sx={{ mb: 2.5, borderRadius: 1 }} />
              <Skeleton width="85%" height={56} sx={{ mb: 2, borderRadius: 1 }} />
              <Skeleton width="45%" height={22} sx={{ mb: 3.5, borderRadius: 1 }} />
              <Skeleton width="55%" height={44} sx={{ mb: 4, borderRadius: 1 }} />
              <Skeleton width="100%" height={90} sx={{ mb: 4, borderRadius: 1.5 }} />
              <Skeleton width="100%" height={60} sx={{ borderRadius: 1.5 }} />
            </Box>
          </Box>
        </Container>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ bgcolor: T.ivory, minHeight: '100vh', display: 'flex', alignItems: 'center', py: 12 }}>
        <Container maxWidth="sm">
          <Alert
            severity="error"
            sx={{
              borderRadius: 2,
              border: `1px solid ${T.border}`,
              bgcolor: T.surface,
              '& .MuiAlert-message': { fontFamily: T.fontSans },
            }}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={fetchProduit}
                sx={{ fontWeight: 600, letterSpacing: 0.5 }}
              >
                Réessayer
              </Button>
            }
          >
            {error}
          </Alert>
        </Container>
      </Box>
    );
  }

  if (!produit) return null;

  const isInStock = produit.est_disponible !== false && Number(produit.quantite_stock) > 0;
  const hasPromo = Boolean(
    produit.est_en_promotion &&
      produit.prix_promotion &&
      produit.prix &&
      Number(produit.prix) > 0 &&
      Number(produit.prix_promotion) < Number(produit.prix)
  );
  const finalPrice = hasPromo ? Number(produit.prix_promotion) : Number(produit.prix);
  const discountPercent = hasPromo
    ? Math.round((1 - Number(produit.prix_promotion) / Number(produit.prix)) * 100)
    : 0;

  return (
    <>
      <Seo
        title={produit.nom}
        description={
          (produit.description || '').slice(0, 160) ||
          `Découvrez ${produit.nom} sur la boutique Madame Tibetia.`
        }
        image={getMediaUrl(produit.image_url || produit.image_principale)}
        path={`/produit/${produit.id}`}
        type="product"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: produit.nom,
          description: produit.description || '',
          image: getMediaUrl(produit.image_url || produit.image_principale),
          sku: produit.id ? String(produit.id) : undefined,
          brand: { '@type': 'Brand', name: 'Madame Tibetia' },
          offers: {
            '@type': 'Offer',
            price: finalPrice,
            priceCurrency: 'XOF',
            availability: isInStock
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          },
        }}
      />

      <Box sx={{ bgcolor: T.ivory, minHeight: '100vh', pb: { xs: 18, md: 12 } }}>
        <Box
          sx={{
            height: 4,
            background: `linear-gradient(90deg, transparent 0%, ${T.gold} 30%, ${T.goldDeep} 70%, transparent 100%)`,
            opacity: 0.7,
          }}
        />

        <Container maxWidth="xl" sx={{ pt: { xs: 3, md: 5 }, pb: 6 }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
              mb: 5,
            }}
          >
            <Breadcrumbs
              separator={<NavigateNext sx={{ fontSize: 13, color: T.textMuted }} />}
              sx={{ '& .MuiBreadcrumbs-ol': { flexWrap: 'nowrap' } }}
            >
              <Link
                to="/"
                style={{
                  textDecoration: 'none',
                  color: T.textMuted,
                  fontSize: '0.7rem',
                  letterSpacing: 1.4,
                  textTransform: 'uppercase',
                  fontFamily: T.fontSans,
                  fontWeight: 500,
                  transition: 'color 0.25s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = T.gold)}
                onMouseLeave={(e) => (e.currentTarget.style.color = T.textMuted)}
              >
                Accueil
              </Link>
              <Link
                to="/boutique"
                style={{
                  textDecoration: 'none',
                  color: T.textMuted,
                  fontSize: '0.7rem',
                  letterSpacing: 1.4,
                  textTransform: 'uppercase',
                  fontFamily: T.fontSans,
                  fontWeight: 500,
                  transition: 'color 0.25s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = T.gold)}
                onMouseLeave={(e) => (e.currentTarget.style.color = T.textMuted)}
              >
                Boutique
              </Link>
              <Typography
                sx={{
                  color: T.textPrimary,
                  fontSize: '0.7rem',
                  letterSpacing: 1.4,
                  textTransform: 'uppercase',
                  fontFamily: T.fontSans,
                  fontWeight: 600,
                  maxWidth: { xs: 140, sm: 220 },
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {produit.nom}
              </Typography>
            </Breadcrumbs>

            <Button
              startIcon={<ArrowBack sx={{ fontSize: 15 }} />}
              onClick={() => navigate(-1)}
              sx={{
                color: T.textSecondary,
                textTransform: 'none',
                fontWeight: 500,
                fontSize: '0.78rem',
                px: 0,
                minWidth: 'auto',
                letterSpacing: 0.4,
                fontFamily: T.fontSans,
                transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                alignSelf: { xs: 'flex-start', sm: 'center' },
                '&:hover': {
                  backgroundColor: 'transparent',
                  color: T.gold,
                  transform: 'translateX(-5px)',
                },
              }}
            >
              Retour à la boutique
            </Button>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: '1.15fr 1fr' },
              gap: { xs: 5, md: 7, lg: 12 },
              alignItems: 'flex-start',
            }}
          >
            {/* GALERIE */}
            <Box
              sx={{
                display: 'flex',
                gap: { xs: 1.5, md: 2.5 },
                alignItems: 'flex-start',
                position: 'relative',
              }}
            >
              {allImages.length > 1 && (
                <Stack
                  spacing={1.5}
                  sx={{
                    display: { xs: 'none', md: 'flex' },
                    position: 'sticky',
                    top: 110,
                    flexShrink: 0,
                    maxHeight: 'calc(100vh - 140px)',
                    overflowY: 'auto',
                    pr: 0.5,
                    '&::-webkit-scrollbar': { width: 3 },
                    '&::-webkit-scrollbar-thumb': { bgcolor: T.borderStrong, borderRadius: 2 },
                  }}
                >
                  {allImages.map((img, index) => {
                    const isActive = img === activeImage;
                    return (
                      <Box
                        key={`thumb-${index}`}
                        onClick={() => {
                          setSelectedImage(img);
                          setImageLoaded(false);
                        }}
                        sx={{
                          width: 76,
                          height: 96,
                          position: 'relative',
                          cursor: 'pointer',
                          overflow: 'hidden',
                          borderRadius: 1.5,
                          border: isActive ? `2px solid ${T.gold}` : `1px solid ${T.border}`,
                          opacity: isActive ? 1 : 0.6,
                          transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
                          boxShadow: isActive ? `0 4px 16px ${T.goldGlow}` : 'none',
                          flexShrink: 0,
                          '&:hover': {
                            opacity: 1,
                            borderColor: isActive ? T.gold : T.borderStrong,
                            transform: 'scale(1.04) translateY(-2px)',
                          },
                        }}
                      >
                        <Box
                          component="img"
                          src={img}
                          alt={`Vue ${index + 1}`}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = heroImage;
                          }}
                          sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        {isActive && (
                          <Box
                            sx={{
                              position: 'absolute',
                              bottom: 0,
                              left: 0,
                              right: 0,
                              height: 3,
                              bgcolor: T.gold,
                            }}
                          />
                        )}
                      </Box>
                    );
                  })}
                </Stack>
              )}

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box
                  ref={mainImgRef}
                  sx={{
                    position: 'relative',
                    aspectRatio: '4/5',
                    bgcolor: T.ivoryDeep,
                    overflow: 'hidden',
                    borderRadius: { xs: 2, md: 2.5 },
                    border: `1px solid ${T.border}`,
                    boxShadow: '0 20px 50px -20px rgba(0,0,0,0.12)',
                    cursor: 'zoom-in',
                    group: true,
                  }}
                  onClick={() => setLightboxOpen(true)}
                >
                  {hasPromo && (
                    <Zoom in timeout={700}>
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 20,
                          left: 20,
                          zIndex: 3,
                          bgcolor: T.gold,
                          color: '#fff',
                          px: 2,
                          py: 0.85,
                          fontSize: '0.68rem',
                          letterSpacing: 2.2,
                          textTransform: 'uppercase',
                          fontWeight: 700,
                          fontFamily: T.fontSans,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.9,
                          borderRadius: 1,
                          boxShadow: `0 6px 24px ${T.goldGlow}`,
                          animation: `${float} 3.5s ease-in-out infinite`,
                        }}
                      >
                        <LocalOffer sx={{ fontSize: 15 }} />
                        −{discountPercent}% · Édition limitée
                      </Box>
                    </Zoom>
                  )}

                  {!isInStock && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 20,
                        left: 20,
                        zIndex: 3,
                        bgcolor: T.ink,
                        color: '#fff',
                        px: 2,
                        py: 0.85,
                        fontSize: '0.68rem',
                        letterSpacing: 2.2,
                        textTransform: 'uppercase',
                        fontWeight: 700,
                        fontFamily: T.fontSans,
                        borderRadius: 1,
                      }}
                    >
                      Épuisé
                    </Box>
                  )}

                  <Fade in={imageLoaded} timeout={600}>
                    <Box
                      component="img"
                      src={activeImage}
                      alt={produit.nom}
                      onLoad={() => setImageLoaded(true)}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = heroImage;
                        setImageLoaded(true);
                      }}
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
                        opacity: imageLoaded ? 1 : 0,
                        '&:hover': { transform: 'scale(1.04)' },
                      }}
                    />
                  </Fade>

                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      bgcolor: 'transparent',
                      transition: 'background 0.35s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      pointerEvents: 'none',
                      '&:hover': { bgcolor: alpha(T.ink, 0.08) },
                      '.MuiBox-root:hover &': { bgcolor: alpha(T.ink, 0.08) },
                    }}
                  >
                    <Box
                      sx={{
                        opacity: 0,
                        transform: 'translateY(8px)',
                        transition: 'all 0.3s ease',
                        bgcolor: alpha('#fff', 0.95),
                        backdropFilter: 'blur(8px)',
                        borderRadius: '50%',
                        width: 48,
                        height: 48,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                        '.MuiBox-root:hover &': {
                          opacity: 1,
                          transform: 'translateY(0)',
                        },
                      }}
                    >
                      <ZoomIn sx={{ color: T.ink, fontSize: 22 }} />
                    </Box>
                  </Box>

                  <Stack
                    spacing={1.2}
                    sx={{ position: 'absolute', top: 18, right: 18, zIndex: 3 }}
                  >
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsFavorite(!isFavorite);
                      }}
                      sx={{
                        bgcolor: alpha('#FFFFFF', 0.94),
                        backdropFilter: 'blur(14px)',
                        width: 46,
                        height: 46,
                        borderRadius: 1.5,
                        border: `1px solid ${T.border}`,
                        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                        '&:hover': {
                          bgcolor: '#fff',
                          transform: 'scale(1.1)',
                          borderColor: T.gold,
                          boxShadow: `0 6px 20px ${T.goldGlow}`,
                        },
                      }}
                    >
                      {isFavorite ? (
                        <Favorite sx={{ color: T.gold, fontSize: 19 }} />
                      ) : (
                        <FavoriteBorder sx={{ color: T.inkSoft, fontSize: 19 }} />
                      )}
                    </IconButton>
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        navigator.clipboard?.writeText(window.location.href);
                        setSnack({ open: true, message: 'Lien copié', severity: 'success' });
                      }}
                      sx={{
                        bgcolor: alpha('#FFFFFF', 0.94),
                        backdropFilter: 'blur(14px)',
                        width: 46,
                        height: 46,
                        borderRadius: 1.5,
                        border: `1px solid ${T.border}`,
                        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                        '&:hover': {
                          bgcolor: '#fff',
                          transform: 'scale(1.1)',
                          borderColor: T.gold,
                          boxShadow: `0 6px 20px ${T.goldGlow}`,
                        },
                      }}
                    >
                      <Share sx={{ color: T.inkSoft, fontSize: 19 }} />
                    </IconButton>
                  </Stack>
                </Box>

                {allImages.length > 1 && (
                  <Box
                    sx={{
                      display: { xs: 'flex', md: 'none' },
                      gap: 1.5,
                      mt: 2.5,
                      overflowX: 'auto',
                      pb: 1,
                      mx: -0.5,
                      px: 0.5,
                      '&::-webkit-scrollbar': { height: 3 },
                      '&::-webkit-scrollbar-thumb': { bgcolor: T.borderStrong, borderRadius: 2 },
                    }}
                  >
                    {allImages.map((img, index) => {
                      const isActive = img === activeImage;
                      return (
                        <Box
                          key={`thumb-mobile-${index}`}
                          onClick={() => {
                            setSelectedImage(img);
                            setImageLoaded(false);
                          }}
                          sx={{
                            width: 72,
                            height: 90,
                            flexShrink: 0,
                            cursor: 'pointer',
                            overflow: 'hidden',
                            borderRadius: 1.5,
                            border: isActive ? `2px solid ${T.gold}` : `1px solid ${T.border}`,
                            opacity: isActive ? 1 : 0.55,
                            transition: 'all 0.3s ease',
                            boxShadow: isActive ? `0 4px 12px ${T.goldGlow}` : 'none',
                          }}
                        >
                          <Box
                            component="img"
                            src={img}
                            alt={`Vue ${index + 1}`}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = heroImage;
                            }}
                            sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        </Box>
                      );
                    })}
                  </Box>
                )}
              </Box>
            </Box>

            {/* DÉTAILS */}
            <Box sx={{ pt: { lg: 1 } }}>
              <Grow in timeout={500}>
                <Typography
                  sx={{
                    color: T.gold,
                    fontSize: '0.68rem',
                    letterSpacing: 3.4,
                    textTransform: 'uppercase',
                    fontWeight: 700,
                    fontFamily: T.fontSans,
                    mb: 2.2,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 1,
                    bgcolor: T.goldSoft,
                    px: 1.8,
                    py: 0.7,
                    borderRadius: 1,
                  }}
                >
                  <AutoAwesome sx={{ fontSize: 13 }} />
                  {produit.categorie}
                </Typography>
              </Grow>

              <Typography
                component="h1"
                sx={{
                  fontFamily: T.fontSerif,
                  fontWeight: 500,
                  fontSize: { xs: '2.05rem', sm: '2.45rem', md: '2.75rem' },
                  color: T.textPrimary,
                  lineHeight: 1.1,
                  letterSpacing: -0.9,
                  mb: 2.8,
                }}
              >
                {produit.nom}
              </Typography>

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 2.5,
                  mb: 3.5,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Rating
                    value={parseFloat(produit.note || 4.5)}
                    precision={0.5}
                    readOnly
                    size="small"
                    sx={{
                      color: T.gold,
                      '& .MuiRating-iconEmpty': { color: T.borderStrong },
                      '& .MuiRating-iconFilled': {
                        filter: 'drop-shadow(0 1px 2px rgba(184,147,90,0.3))',
                      },
                    }}
                  />
                  <Typography
                    sx={{
                      color: T.textMuted,
                      fontSize: '0.78rem',
                      fontFamily: T.fontSans,
                      fontWeight: 500,
                    }}
                  >
                    ({produit.nb_avis || 0} avis)
                  </Typography>
                </Box>

                <Box
                  sx={{
                    width: 1,
                    height: 16,
                    bgcolor: T.border,
                    display: { xs: 'none', sm: 'block' },
                  }}
                />

                {isInStock ? (
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.9,
                      bgcolor: alpha(T.success, 0.08),
                      px: 1.6,
                      py: 0.55,
                      borderRadius: 1,
                    }}
                  >
                    <Box
                      sx={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        bgcolor: T.success,
                        animation: `${pulseSoft} 2s ease-in-out infinite`,
                      }}
                    />
                    <Typography
                      sx={{
                        color: T.success,
                        fontSize: '0.7rem',
                        letterSpacing: 1.3,
                        textTransform: 'uppercase',
                        fontWeight: 700,
                        fontFamily: T.fontSans,
                      }}
                    >
                      En stock
                    </Typography>
                  </Box>
                ) : (
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.9,
                      bgcolor: alpha(T.danger, 0.08),
                      px: 1.6,
                      py: 0.55,
                      borderRadius: 1,
                    }}
                  >
                    <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: T.danger }} />
                    <Typography
                      sx={{
                        color: T.danger,
                        fontSize: '0.7rem',
                        letterSpacing: 1.3,
                        textTransform: 'uppercase',
                        fontWeight: 700,
                        fontFamily: T.fontSans,
                      }}
                    >
                      Épuisé
                    </Typography>
                  </Box>
                )}
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 2.2, mb: 4.5 }}>
                {hasPromo ? (
                  <>
                    <Typography
                      sx={{
                        fontFamily: T.fontSerif,
                        fontWeight: 600,
                        fontSize: { xs: '2rem', md: '2.25rem' },
                        color: T.textPrimary,
                        letterSpacing: -0.7,
                      }}
                    >
                      {formatPrice(produit.prix_promotion)}
                    </Typography>
                    <Typography
                      sx={{
                        color: T.textMuted,
                        textDecoration: 'line-through',
                        fontSize: '1.15rem',
                        fontFamily: T.fontSans,
                        fontWeight: 400,
                      }}
                    >
                      {formatPrice(produit.prix)}
                    </Typography>
                    <Box
                      sx={{
                        bgcolor: alpha(T.gold, 0.15),
                        color: T.goldDeep,
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        px: 1.2,
                        py: 0.4,
                        borderRadius: 1,
                        letterSpacing: 0.5,
                      }}
                    >
                      −{discountPercent}%
                    </Box>
                  </>
                ) : (
                  <Typography
                    sx={{
                      fontFamily: T.fontSerif,
                      fontWeight: 600,
                      fontSize: { xs: '2rem', md: '2.25rem' },
                      color: T.textPrimary,
                      letterSpacing: -0.7,
                    }}
                  >
                    {formatPrice(produit.prix)}
                  </Typography>
                )}
              </Box>

              <Divider
                sx={{
                  borderColor: T.border,
                  mb: 4.5,
                  '&::before, &::after': { borderColor: T.border },
                }}
              />

              <Typography
                sx={{
                  color: T.textSecondary,
                  lineHeight: 1.95,
                  fontSize: '0.95rem',
                  fontWeight: 350,
                  fontFamily: T.fontSans,
                  mb: 5,
                  maxWidth: 520,
                }}
              >
                {produit.description ||
                  'Une pièce soigneusement sélectionnée pour sublimer votre élégance au quotidien.'}
              </Typography>

              <Box sx={{ mb: 5 }}>
                <Typography
                  sx={{
                    color: T.textPrimary,
                    fontSize: '0.68rem',
                    letterSpacing: 2.4,
                    textTransform: 'uppercase',
                    fontWeight: 700,
                    fontFamily: T.fontSans,
                    mb: 2,
                  }}
                >
                  Quantité
                </Typography>
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    border: `1.5px solid ${T.borderStrong}`,
                    bgcolor: T.surface,
                    borderRadius: 1.5,
                    overflow: 'hidden',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      borderColor: T.gold,
                      boxShadow: `0 0 0 3px ${T.goldSoft}`,
                    },
                  }}
                >
                  <IconButton
                    size="small"
                    onClick={() => setQuantite(Math.max(1, quantite - 1))}
                    disabled={quantite <= 1}
                    sx={{
                      width: 52,
                      height: 52,
                      borderRadius: 0,
                      color: T.textPrimary,
                      transition: 'all 0.25s ease',
                      '&:hover': { bgcolor: T.goldSoft, color: T.gold },
                      '&:disabled': { color: T.textMuted },
                    }}
                  >
                    <Remove sx={{ fontSize: 17 }} />
                  </IconButton>
                  <Typography
                    sx={{
                      minWidth: 56,
                      textAlign: 'center',
                      fontWeight: 700,
                      fontSize: '1.05rem',
                      color: T.textPrimary,
                      fontFamily: T.fontSans,
                      userSelect: 'none',
                    }}
                  >
                    {quantite}
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() => setQuantite(quantite + 1)}
                    disabled={!isInStock || quantite >= Number(produit.quantite_stock)}
                    sx={{
                      width: 52,
                      height: 52,
                      borderRadius: 0,
                      color: T.textPrimary,
                      transition: 'all 0.25s ease',
                      '&:hover': { bgcolor: T.goldSoft, color: T.gold },
                      '&:disabled': { color: T.textMuted },
                    }}
                  >
                    <Add sx={{ fontSize: 17 }} />
                  </IconButton>
                </Box>
                {isInStock && Number(produit.quantite_stock) <= 5 && (
                  <Typography
                    sx={{
                      mt: 1.5,
                      color: T.goldDeep,
                      fontSize: '0.75rem',
                      fontFamily: T.fontSans,
                      fontWeight: 500,
                    }}
                  >
                    Plus que {produit.quantite_stock} en stock
                  </Typography>
                )}
              </Box>

              <Box sx={{ mb: 5.5 }}>
                <Button
                  fullWidth
                  onClick={ajouterAuPanier}
                  disabled={!isInStock || adding}
                  startIcon={
                    addedToCart ? (
                      <CheckCircle sx={{ fontSize: 19 }} />
                    ) : (
                      <ShoppingBag sx={{ fontSize: 19 }} />
                    )
                  }
                  sx={{
                    bgcolor: addedToCart ? T.success : T.ink,
                    color: '#fff',
                    borderRadius: 1.5,
                    py: 2.2,
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    letterSpacing: 2.6,
                    textTransform: 'uppercase',
                    fontFamily: T.fontSans,
                    boxShadow: addedToCart ? 'none' : `0 8px 28px rgba(14,14,14,0.18)`,
                    transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: '-100%',
                      width: '100%',
                      height: '100%',
                      background:
                        'linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)',
                      transition: 'left 0.6s ease',
                    },
                    '&:hover': {
                      bgcolor: addedToCart ? '#14532D' : T.gold,
                      color: '#fff',
                      boxShadow: addedToCart ? 'none' : `0 12px 36px ${T.goldGlow}`,
                      transform: 'translateY(-3px)',
                      '&::before': { left: '100%' },
                    },
                    '&:active': { transform: 'translateY(-1px)' },
                    '&.Mui-disabled': {
                      bgcolor: T.border,
                      color: T.textMuted,
                      boxShadow: 'none',
                    },
                  }}
                >
                  {adding
                    ? 'Ajout en cours...'
                    : addedToCart
                    ? 'Ajouté au panier'
                    : `Ajouter — ${formatPrice(finalPrice * quantite)}`}
                </Button>
              </Box>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' },
                  gap: { xs: 2, sm: 2.5 },
                  pt: 4.5,
                  borderTop: `1px solid ${T.border}`,
                }}
              >
                {[
                  {
                    icon: <LocalShipping sx={{ fontSize: 22 }} />,
                    title: 'Livraison',
                    subtitle: '48h – 72h',
                  },
                  {
                    icon: <Verified sx={{ fontSize: 22 }} />,
                    title: 'Authentique',
                    subtitle: 'Qualité garantie',
                  },
                  {
                    icon: <Payment sx={{ fontSize: 22 }} />,
                    title: 'Paiement',
                    subtitle: 'CinetPay sécurisé',
                  },
                  {
                    icon: <Security sx={{ fontSize: 22 }} />,
                    title: 'Retour',
                    subtitle: 'Sous 7 jours',
                  },
                ].map((item, index) => (
                  <Box
                    key={index}
                    sx={{
                      p: 1.5,
                      borderRadius: 1.5,
                      transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
                      '&:hover': {
                        bgcolor: T.goldSoft,
                        transform: 'translateY(-4px)',
                        '& .trust-icon': { color: T.goldDeep, transform: 'scale(1.1)' },
                      },
                    }}
                  >
                    <Box
                      className="trust-icon"
                      sx={{
                        color: T.gold,
                        mb: 1.2,
                        transition: 'all 0.3s ease',
                        display: 'inline-flex',
                      }}
                    >
                      {item.icon}
                    </Box>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        color: T.textPrimary,
                        fontSize: '0.7rem',
                        letterSpacing: 1.1,
                        textTransform: 'uppercase',
                        fontFamily: T.fontSans,
                        mb: 0.35,
                      }}
                    >
                      {item.title}
                    </Typography>
                    <Typography
                      sx={{
                        color: T.textMuted,
                        fontSize: '0.72rem',
                        fontFamily: T.fontSans,
                        lineHeight: 1.3,
                      }}
                    >
                      {item.subtitle}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </Container>

        {/* BARRE STICKY MOBILE */}
        <Box
          sx={{
            display: { xs: 'block', md: 'none' },
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            bgcolor: alpha(T.ivory, 0.92),
            backdropFilter: 'blur(20px) saturate(1.4)',
            borderTop: `1px solid ${T.border}`,
            p: 2,
            zIndex: 1100,
            boxShadow: '0 -12px 40px rgba(0,0,0,0.06)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                sx={{
                  fontFamily: T.fontSerif,
                  fontWeight: 600,
                  fontSize: '1.25rem',
                  color: T.textPrimary,
                  letterSpacing: -0.4,
                  lineHeight: 1.2,
                }}
              >
                {formatPrice(finalPrice * quantite)}
              </Typography>
              {hasPromo && (
                <Typography
                  sx={{
                    color: T.textMuted,
                    textDecoration: 'line-through',
                    fontSize: '0.75rem',
                    mt: 0.2,
                  }}
                >
                  {formatPrice(Number(produit.prix) * quantite)}
                </Typography>
              )}
            </Box>
            <Button
              onClick={ajouterAuPanier}
              disabled={!isInStock || adding}
              startIcon={<ShoppingBag sx={{ fontSize: 17 }} />}
              sx={{
                bgcolor: addedToCart ? T.success : T.ink,
                color: '#fff',
                borderRadius: 1.5,
                px: 3.4,
                py: 1.55,
                fontWeight: 700,
                fontSize: '0.72rem',
                letterSpacing: 2,
                textTransform: 'uppercase',
                fontFamily: T.fontSans,
                boxShadow: addedToCart ? 'none' : '0 6px 20px rgba(14,14,14,0.2)',
                transition: 'all 0.3s ease',
                flexShrink: 0,
                '&:hover': {
                  bgcolor: addedToCart ? '#14532D' : T.gold,
                  boxShadow: 'none',
                },
                '&.Mui-disabled': { bgcolor: T.border, color: T.textMuted },
              }}
            >
              {adding ? '...' : addedToCart ? 'Ajouté' : 'Ajouter'}
            </Button>
          </Box>
        </Box>

        {/* LIGHTBOX */}
        {lightboxOpen && (
          <Fade in={lightboxOpen}>
            <Box
              onClick={() => setLightboxOpen(false)}
              sx={{
                position: 'fixed',
                inset: 0,
                bgcolor: alpha(T.ink, 0.92),
                zIndex: 1400,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 2,
                cursor: 'zoom-out',
              }}
            >
              <IconButton
                onClick={() => setLightboxOpen(false)}
                sx={{
                  position: 'absolute',
                  top: 20,
                  right: 20,
                  color: '#fff',
                  bgcolor: alpha('#fff', 0.1),
                  '&:hover': { bgcolor: alpha('#fff', 0.2) },
                }}
              >
                <Close />
              </IconButton>
              <Box
                component="img"
                src={activeImage}
                alt={produit.nom}
                onClick={(e) => e.stopPropagation()}
                sx={{
                  maxWidth: '95vw',
                  maxHeight: '90vh',
                  objectFit: 'contain',
                  borderRadius: 1,
                  boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
                  cursor: 'default',
                }}
              />
            </Box>
          </Fade>
        )}

        <Snackbar
          open={snack.open}
          autoHideDuration={3800}
          onClose={() => setSnack({ ...snack, open: false })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          sx={{ mb: { xs: 10, md: 2 } }}
        >
          <Alert
            onClose={() => setSnack({ ...snack, open: false })}
            severity={snack.severity}
            sx={{
              borderRadius: 2,
              boxShadow: '0 12px 32px rgba(0,0,0,0.14)',
              fontFamily: T.fontSans,
              fontWeight: 500,
            }}
          >
            {snack.message}
          </Alert>
        </Snackbar>
      </Box>
    </>
  );
};

export default DetailsProduits;