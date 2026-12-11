// src/components/EleganceTimesOnline.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Button,
  Chip,
  Divider,
  IconButton,
  Avatar,
  Paper,
  Stack,
  Tabs,
  Tab,
  TextField,
  Fade,
  Grow,
  alpha,
  keyframes,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  Facebook,
  Twitter,
  Instagram,
  YouTube,
  Email,
  Share,
  Favorite,
  FavoriteBorder,
  Comment,
  Visibility,
  ArrowForward,
  ArrowBack,
  Bookmark,
  BookmarkBorder,
  AccessTime,
  AutoAwesome,
} from '@mui/icons-material';

// ═══════════════════════════════════════════════════════════
// 🎨 DESIGN TOKENS — PREMIUM (alignés Home / Boutique)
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
  fontSerif: '"Playfair Display", Georgia, serif',
  fontSans: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
};

const pulseSoft = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 rgba(184, 147, 90, 0.35); }
  50% { box-shadow: 0 0 0 8px rgba(184, 147, 90, 0); }
`;

// ─── Helpers ────────────────────────────────────────────────
const getInitials = (name = '') =>
  name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

const AVATAR_COLORS = [
  '#B8935A',
  '#0E0E0E',
  '#6D4C41',
  '#37474F',
  '#4A148C',
  '#004D40',
];

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80';

// ─── Données (Mock) ─────────────────────────────────────────
// ✅ Modification : 'image' devient 'image_url' pour correspondre à l'API Django
const ARTICLES = [
  {
    id: 1,
    title: 'Les Tendances Mode Automne/Hiver 2024',
    excerpt:
      'Découvrez les couleurs, matières et silhouettes qui feront la mode cette saison. Du cuir au velours en passant par les coupes oversized...',
    content:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua...',
    category: 'Mode',
    date: '15 Novembre 2024',
    author: 'Marie Dubois',
    readTime: 5,
    views: 1234,
    likes: 89,
    comments: 23,
    image_url:
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80',
    featured: true,
    tags: ['Mode', 'Tendances', 'Automne'],
  },
  {
    id: 2,
    title: 'Comment Choisir la Robe Parfaite pour un Mariage',
    excerpt:
      'Guide complet pour trouver la robe idéale en fonction de votre morphologie, du code vestimentaire et de la saison...',
    content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit...',
    category: 'Conseils',
    date: '10 Novembre 2024',
    author: 'Sophie Martin',
    readTime: 7,
    views: 856,
    likes: 67,
    comments: 15,
    image_url:
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80',
    featured: false,
    tags: ['Mariage', 'Robes', 'Conseils'],
  },
  {
    id: 3,
    title: 'Les Accessoires Indispensables de la Saison',
    excerpt:
      'Des bijoux aux sacs en passant par les chaussures, voici les accessoires qui sublimeront vos tenues...',
    content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit...',
    category: 'Accessoires',
    date: '5 Novembre 2024',
    author: 'Julie Petit',
    readTime: 4,
    views: 2341,
    likes: 156,
    comments: 42,
    image_url:
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=80',
    featured: false,
    tags: ['Accessoires', 'Tendances', 'Bijoux'],
  },
  {
    id: 4,
    title: "Les Couleurs de l'Élégance : Palette 2024",
    excerpt:
      "Explorez la palette de couleurs qui définit l'élégance moderne. Du beige au bordeaux en passant par le vert sauge...",
    content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit...',
    category: 'Tendances',
    date: '28 Octobre 2024',
    author: 'Emma Laurent',
    readTime: 6,
    views: 1678,
    likes: 112,
    comments: 31,
    image_url:
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=80',
    featured: false,
    tags: ['Couleurs', 'Palette', 'Élégance'],
  },
  {
    id: 5,
    title: "L'Art du Relooking : Transformer sa Garde-Robe",
    excerpt:
      'Apprenez à donner une seconde vie à vos vêtements et à créer des looks uniques avec votre garde-robe existante...',
    content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit...',
    category: 'Relooking',
    date: '20 Octobre 2024',
    author: 'Claire Moreau',
    readTime: 8,
    views: 945,
    likes: 78,
    comments: 19,
    image_url:
      'https://images.unsplash.com/photo-1566206091556-7f2bf6f0b9ae?auto=format&fit=crop&w=900&q=80',
    featured: true,
    tags: ['Relooking', 'Garde-robe', 'Style'],
  },
  {
    id: 6,
    title: 'Les Grands Créateurs à Découvrir',
    excerpt:
      'Portrait de jeunes créateurs talentueux qui réinventent la mode avec audace et créativité...',
    content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit...',
    category: 'Designers',
    date: '15 Octobre 2024',
    author: 'Pierre Dubois',
    readTime: 6,
    views: 734,
    likes: 56,
    comments: 14,
    image_url:
      'https://images.unsplash.com/photo-1509319117193-57bab727e09d?auto=format&fit=crop&w=900&q=80',
    featured: false,
    tags: ['Designers', 'Créateurs', 'Mode'],
  },
];

const ARTICLES_POPULAIRES = [...ARTICLES]
  .sort((a, b) => b.views - a.views)
  .slice(0, 4);

const CATEGORIES = [
  'Tous',
  'Mode',
  'Tendances',
  'Accessoires',
  'Conseils',
  'Relooking',
  'Designers',
];

// ─── Composant ──────────────────────────────────────────────
const EleganceTimesOnline = () => {
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [likedArticles, setLikedArticles] = useState({});
  const [bookmarkedArticles, setBookmarkedArticles] = useState({});
  const [currentPage, setCurrentPage] = useState(0);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });
  const [email, setEmail] = useState('');
  const articlesPerPage = 3;

  // Hydratation localStorage (safe)
  useEffect(() => {
    try {
      const savedLikes = localStorage.getItem('elegance_likes');
      if (savedLikes) {
        const parsed = JSON.parse(savedLikes);
        if (parsed && typeof parsed === 'object') setLikedArticles(parsed);
      }
      const savedBookmarks = localStorage.getItem('elegance_bookmarks');
      if (savedBookmarks) {
        const parsed = JSON.parse(savedBookmarks);
        if (parsed && typeof parsed === 'object') setBookmarkedArticles(parsed);
      }
    } catch {
      // ignore corrupt storage
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('elegance_likes', JSON.stringify(likedArticles));
      localStorage.setItem('elegance_bookmarks', JSON.stringify(bookmarkedArticles));
    } catch {
      // ignore quota / private mode
    }
  }, [likedArticles, bookmarkedArticles]);

  const handleLike = (articleId) => {
    setLikedArticles((prev) => {
      const next = { ...prev, [articleId]: !prev[articleId] };
      setSnack({
        open: true,
        message: next[articleId] ? 'Ajouté aux favoris' : 'Retiré des favoris',
        severity: 'success',
      });
      return next;
    });
  };

  const handleBookmark = (articleId) => {
    setBookmarkedArticles((prev) => {
      const next = { ...prev, [articleId]: !prev[articleId] };
      setSnack({
        open: true,
        message: next[articleId] ? 'Article sauvegardé' : 'Sauvegarde retirée',
        severity: 'success',
      });
      return next;
    });
  };

  const handleShare = async (article) => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: article.title,
          text: article.excerpt,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setSnack({ open: true, message: 'Lien copié', severity: 'success' });
      }
    } catch {
      setSnack({ open: true, message: 'Partage annulé', severity: 'info' });
    }
  };

  const handleCategoryChange = (_e, newValue) => {
    setSelectedCategory(newValue);
    setCurrentPage(0);
  };

  const handleNewsletter = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setSnack({ open: true, message: 'Email invalide', severity: 'warning' });
      return;
    }
    setSnack({ open: true, message: 'Inscription enregistrée', severity: 'success' });
    setEmail('');
  };

  const filteredArticles = useMemo(
    () =>
      selectedCategory === 'Tous'
        ? ARTICLES
        : ARTICLES.filter((a) => a.category === selectedCategory),
    [selectedCategory]
  );

  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / articlesPerPage));

  const displayedArticles = useMemo(
    () =>
      filteredArticles.slice(
        currentPage * articlesPerPage,
        (currentPage + 1) * articlesPerPage
      ),
    [filteredArticles, currentPage]
  );

  // Premier featured uniquement (évite doublon si plusieurs featured)
  const featuredArticle = useMemo(
    () => ARTICLES.find((a) => a.featured) || ARTICLES[0],
    []
  );

  const handleImageError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = FALLBACK_IMAGE;
  };

  return (
    <Box sx={{ bgcolor: T.ivory, minHeight: '100vh' }}>
      {/* ─── HERO ─────────────────────────────────────────────── */}
      <Box
        sx={{
          bgcolor: T.ink,
          color: '#fff',
          py: { xs: 7, md: 10 },
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 3,
            background: `linear-gradient(90deg, transparent, ${T.gold}, transparent)`,
            opacity: 0.75,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            top: -140,
            right: -90,
            width: 360,
            height: 360,
            borderRadius: '50%',
            bgcolor: alpha('#fff', 0.03),
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            bottom: -180,
            left: -110,
            width: 440,
            height: 440,
            borderRadius: '50%',
            bgcolor: alpha('#fff', 0.02),
          }}
        />

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Fade in timeout={800}>
            <Box>
              <Typography
                sx={{
                  color: alpha('#fff', 0.55),
                  letterSpacing: 5,
                  fontWeight: 500,
                  fontSize: { xs: '0.68rem', md: '0.75rem' },
                  textTransform: 'uppercase',
                  mb: 2.5,
                  fontFamily: T.fontSans,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <AutoAwesome sx={{ fontSize: 14, color: T.gold }} />
                Magazine
              </Typography>

              <Typography
                sx={{
                  fontFamily: T.fontSerif,
                  fontWeight: 400,
                  fontSize: { xs: '2.6rem', md: '4.2rem' },
                  letterSpacing: -1,
                  mb: 1.5,
                  lineHeight: 1.05,
                }}
              >
                Elegance Times
              </Typography>

              <Typography
                sx={{
                  fontWeight: 400,
                  letterSpacing: 5,
                  color: alpha('#fff', 0.5),
                  fontSize: { xs: '0.72rem', md: '0.85rem' },
                  textTransform: 'uppercase',
                  mb: 3.5,
                  fontFamily: T.fontSans,
                }}
              >
                L'excellence de la mode
              </Typography>

              <Box
                sx={{
                  width: 56,
                  height: 2,
                  bgcolor: T.gold,
                  mx: 'auto',
                  mb: 3.5,
                  opacity: 0.8,
                }}
              />

              <Typography
                sx={{
                  maxWidth: 520,
                  mx: 'auto',
                  color: alpha('#fff', 0.7),
                  fontSize: { xs: '0.95rem', md: '1.05rem' },
                  fontWeight: 300,
                  lineHeight: 1.75,
                  fontFamily: T.fontSans,
                }}
              >
                Découvrez l'actualité de la mode, les tendances, les conseils et
                l'élégance au quotidien
              </Typography>
            </Box>
          </Fade>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 } }}>
        <Grid container spacing={4.5}>
          {/* ─── CONTENU PRINCIPAL ───────────────────────────── */}
          <Grid size={{ xs: 12, md: 8 }}>
            {/* Article en vedette */}
            {featuredArticle && (
              <Grow in timeout={500}>
                <Card
                  elevation={0}
                  sx={{
                    mb: 5.5,
                    borderRadius: 2.5,
                    overflow: 'hidden',
                    border: `1px solid ${T.border}`,
                    bgcolor: T.surface,
                    transition: 'all 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
                    '&:hover': {
                      boxShadow: `0 32px 64px -18px ${alpha(T.ink, 0.14)}`,
                      borderColor: alpha(T.gold, 0.4),
                      '& .featured-img': { transform: 'scale(1.04)' },
                    },
                  }}
                >
                  <Box sx={{ position: 'relative', overflow: 'hidden' }}>
                    {/* ✅ Utilisation de image_url */}
                    <CardMedia
                      component="img"
                      className="featured-img"
                      image={featuredArticle.image_url}
                      alt={featuredArticle.title}
                      onError={handleImageError}
                      sx={{
                        height: { xs: 260, md: 420 },
                        objectFit: 'cover',
                        transition: 'transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                    />
                    <Chip
                      label="À la une"
                      sx={{
                        position: 'absolute',
                        top: 18,
                        left: 18,
                        bgcolor: T.gold,
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: '0.68rem',
                        letterSpacing: 1.2,
                        height: 28,
                        borderRadius: 1.5,
                        fontFamily: T.fontSans,
                        boxShadow: `0 4px 16px ${T.goldGlow}`,
                        animation: `${pulseSoft} 2.8s ease-in-out infinite`,
                      }}
                    />
                  </Box>

                  <CardContent sx={{ p: { xs: 3, md: 4.5 } }}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        mb: 2.2,
                        flexWrap: 'wrap',
                      }}
                    >
                      <Chip
                        label={featuredArticle.category}
                        size="small"
                        sx={{
                          bgcolor: T.ink,
                          color: '#fff',
                          fontWeight: 700,
                          fontSize: '0.66rem',
                          letterSpacing: 0.8,
                          height: 26,
                          borderRadius: 1.5,
                          fontFamily: T.fontSans,
                        }}
                      />
                      <Typography
                        sx={{
                          color: T.textMuted,
                          fontWeight: 500,
                          fontSize: '0.78rem',
                          fontFamily: T.fontSans,
                        }}
                      >
                        {featuredArticle.date}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Visibility sx={{ fontSize: 14, color: T.textMuted }} />
                        <Typography
                          sx={{
                            color: T.textMuted,
                            fontSize: '0.78rem',
                            fontFamily: T.fontSans,
                          }}
                        >
                          {featuredArticle.views.toLocaleString('fr-FR')}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <AccessTime sx={{ fontSize: 14, color: T.textMuted }} />
                        <Typography
                          sx={{
                            color: T.textMuted,
                            fontSize: '0.78rem',
                            fontFamily: T.fontSans,
                          }}
                        >
                          {featuredArticle.readTime} min
                        </Typography>
                      </Box>
                    </Box>

                    <Typography
                      sx={{
                        fontFamily: T.fontSerif,
                        fontWeight: 500,
                        color: T.textPrimary,
                        mb: 2,
                        fontSize: { xs: '1.55rem', md: '2.15rem' },
                        lineHeight: 1.22,
                        letterSpacing: -0.5,
                      }}
                    >
                      {featuredArticle.title}
                    </Typography>

                    <Typography
                      sx={{
                        color: T.textSecondary,
                        mb: 3.5,
                        lineHeight: 1.8,
                        fontSize: '1.02rem',
                        fontFamily: T.fontSans,
                        fontWeight: 300,
                      }}
                    >
                      {featuredArticle.excerpt}
                    </Typography>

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
                        <Avatar
                          sx={{
                            width: 40,
                            height: 40,
                            bgcolor: T.ink,
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            fontFamily: T.fontSans,
                          }}
                        >
                          {getInitials(featuredArticle.author)}
                        </Avatar>
                        <Box>
                          <Typography
                            sx={{
                              color: T.textPrimary,
                              fontWeight: 600,
                              fontSize: '0.9rem',
                              fontFamily: T.fontSans,
                            }}
                          >
                            {featuredArticle.author}
                          </Typography>
                          <Typography
                            sx={{
                              color: T.textMuted,
                              fontSize: '0.75rem',
                              fontFamily: T.fontSans,
                            }}
                          >
                            {featuredArticle.readTime} min de lecture
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <IconButton
                          size="small"
                          onClick={() => handleLike(featuredArticle.id)}
                          aria-label="J'aime"
                          sx={{
                            color: likedArticles[featuredArticle.id]
                              ? T.danger
                              : T.textMuted,
                            transition: 'all 0.25s ease',
                            '&:hover': { transform: 'scale(1.15)', color: T.danger },
                          }}
                        >
                          {likedArticles[featuredArticle.id] ? (
                            <Favorite fontSize="small" />
                          ) : (
                            <FavoriteBorder fontSize="small" />
                          )}
                        </IconButton>
                        <Typography
                          sx={{
                            color: T.textMuted,
                            fontSize: '0.78rem',
                            mr: 0.8,
                            fontFamily: T.fontSans,
                            minWidth: 18,
                          }}
                        >
                          {featuredArticle.likes +
                            (likedArticles[featuredArticle.id] ? 1 : 0)}
                        </Typography>

                        <IconButton
                          size="small"
                          aria-label="Commentaires"
                          sx={{ color: T.textMuted }}
                        >
                          <Comment fontSize="small" />
                        </IconButton>
                        <Typography
                          sx={{
                            color: T.textMuted,
                            fontSize: '0.78rem',
                            mr: 0.8,
                            fontFamily: T.fontSans,
                          }}
                        >
                          {featuredArticle.comments}
                        </Typography>

                        <IconButton
                          size="small"
                          onClick={() => handleBookmark(featuredArticle.id)}
                          aria-label="Sauvegarder"
                          sx={{
                            color: bookmarkedArticles[featuredArticle.id]
                              ? T.gold
                              : T.textMuted,
                            '&:hover': { color: T.gold },
                          }}
                        >
                          {bookmarkedArticles[featuredArticle.id] ? (
                            <Bookmark fontSize="small" />
                          ) : (
                            <BookmarkBorder fontSize="small" />
                          )}
                        </IconButton>

                        <IconButton
                          size="small"
                          onClick={() => handleShare(featuredArticle)}
                          aria-label="Partager"
                          sx={{
                            color: T.textMuted,
                            '&:hover': { color: T.gold },
                          }}
                        >
                          <Share fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grow>
            )}

            {/* Tabs catégories */}
            <Box
              sx={{
                mb: 4.5,
                borderBottom: `1px solid ${T.border}`,
              }}
            >
              <Tabs
                value={selectedCategory}
                onChange={handleCategoryChange}
                variant="scrollable"
                scrollButtons="auto"
                allowScrollButtonsMobile
                sx={{
                  minHeight: 48,
                  '& .MuiTab-root': {
                    textTransform: 'none',
                    fontWeight: 500,
                    fontSize: '0.9rem',
                    color: T.textMuted,
                    minHeight: 48,
                    fontFamily: T.fontSans,
                    px: 2.2,
                    '&.Mui-selected': {
                      color: T.textPrimary,
                      fontWeight: 700,
                    },
                  },
                  '& .MuiTabs-indicator': {
                    bgcolor: T.gold,
                    height: 2.5,
                    borderRadius: 2,
                  },
                  '& .MuiTabs-scrollButtons': {
                    color: T.textMuted,
                    '&.Mui-disabled': { opacity: 0.3 },
                  },
                }}
              >
                {CATEGORIES.map((category) => (
                  <Tab key={category} label={category} value={category} />
                ))}
              </Tabs>
            </Box>

            {/* Liste articles */}
            <Grid container spacing={3}>
              {displayedArticles.length === 0 ? (
                <Grid size={{ xs: 12 }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 7,
                      textAlign: 'center',
                      borderRadius: 2.5,
                      border: `1px dashed ${T.borderStrong}`,
                      bgcolor: T.surface,
                    }}
                  >
                    <Typography
                      sx={{
                        color: T.textMuted,
                        fontSize: '1rem',
                        fontFamily: T.fontSans,
                      }}
                    >
                      Aucun article dans cette catégorie pour le moment.
                    </Typography>
                  </Paper>
                </Grid>
              ) : (
                displayedArticles.map((article, index) => (
                  <Grid size={{ xs: 12 }} key={article.id}>
                    <Grow in timeout={350 + index * 90}>
                      <Card
                        elevation={0}
                        sx={{
                          display: 'flex',
                          flexDirection: { xs: 'column', sm: 'row' },
                          borderRadius: 2.5,
                          overflow: 'hidden',
                          border: `1px solid ${T.border}`,
                          bgcolor: T.surface,
                          transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                          '&:hover': {
                            transform: 'translateY(-6px)',
                            boxShadow: `0 24px 48px -14px ${alpha(T.ink, 0.12)}`,
                            borderColor: alpha(T.gold, 0.4),
                            '& .article-img': { transform: 'scale(1.05)' },
                          },
                        }}
                      >
                        <Box
                          sx={{
                            width: { xs: '100%', sm: 260 },
                            height: { xs: 200, sm: 220 },
                            flexShrink: 0,
                            overflow: 'hidden',
                            position: 'relative',
                            bgcolor: T.ivoryDeep,
                          }}
                        >
                          {/* ✅ Utilisation de article.image_url */}
                          <CardMedia
                            component="img"
                            className="article-img"
                            image={article.image_url}
                            alt={article.title}
                            onError={handleImageError}
                            sx={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              transition:
                                'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
                            }}
                          />
                        </Box>

                        <CardContent
                          sx={{
                            flex: 1,
                            p: 3.2,
                            display: 'flex',
                            flexDirection: 'column',
                          }}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1.25,
                              mb: 1.4,
                            }}
                          >
                            <Chip
                              label={article.category}
                              size="small"
                              sx={{
                                bgcolor: T.goldSoft,
                                color: T.goldDeep,
                                fontWeight: 700,
                                fontSize: '0.64rem',
                                letterSpacing: 0.6,
                                height: 24,
                                borderRadius: 1.5,
                                fontFamily: T.fontSans,
                              }}
                            />
                            <Typography
                              sx={{
                                color: T.textMuted,
                                fontWeight: 500,
                                fontSize: '0.76rem',
                                fontFamily: T.fontSans,
                              }}
                            >
                              {article.date}
                            </Typography>
                          </Box>

                          <Typography
                            sx={{
                              fontFamily: T.fontSerif,
                              fontWeight: 500,
                              color: T.textPrimary,
                              mb: 1.3,
                              fontSize: '1.18rem',
                              lineHeight: 1.32,
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {article.title}
                          </Typography>

                          <Typography
                            sx={{
                              color: T.textSecondary,
                              mb: 2.5,
                              flex: 1,
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              lineHeight: 1.65,
                              fontSize: '0.9rem',
                              fontFamily: T.fontSans,
                              fontWeight: 300,
                            }}
                          >
                            {article.excerpt}
                          </Typography>

                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              flexWrap: 'wrap',
                              gap: 1.5,
                            }}
                          >
                            <Box
                              sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                            >
                              <Avatar
                                sx={{
                                  width: 30,
                                  height: 30,
                                  bgcolor:
                                    AVATAR_COLORS[
                                      article.id % AVATAR_COLORS.length
                                    ],
                                  fontSize: '0.68rem',
                                  fontWeight: 600,
                                  fontFamily: T.fontSans,
                                }}
                              >
                                {getInitials(article.author)}
                              </Avatar>
                              <Typography
                                sx={{
                                  color: T.textSecondary,
                                  fontWeight: 500,
                                  fontSize: '0.8rem',
                                  fontFamily: T.fontSans,
                                }}
                              >
                                {article.author}
                              </Typography>
                            </Box>

                            <Box
                              sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}
                            >
                              <IconButton
                                size="small"
                                onClick={() => handleLike(article.id)}
                                aria-label="J'aime"
                                sx={{
                                  color: likedArticles[article.id]
                                    ? T.danger
                                    : T.textMuted,
                                  p: 0.6,
                                  '&:hover': { color: T.danger },
                                }}
                              >
                                {likedArticles[article.id] ? (
                                  <Favorite sx={{ fontSize: 17 }} />
                                ) : (
                                  <FavoriteBorder sx={{ fontSize: 17 }} />
                                )}
                              </IconButton>
                              <Typography
                                sx={{
                                  color: T.textMuted,
                                  fontSize: '0.76rem',
                                  mr: 0.8,
                                  fontFamily: T.fontSans,
                                  minWidth: 16,
                                }}
                              >
                                {article.likes +
                                  (likedArticles[article.id] ? 1 : 0)}
                              </Typography>

                              <IconButton
                                size="small"
                                onClick={() => handleBookmark(article.id)}
                                aria-label="Sauvegarder"
                                sx={{
                                  color: bookmarkedArticles[article.id]
                                    ? T.gold
                                    : T.textMuted,
                                  p: 0.6,
                                  '&:hover': { color: T.gold },
                                }}
                              >
                                {bookmarkedArticles[article.id] ? (
                                  <Bookmark sx={{ fontSize: 17 }} />
                                ) : (
                                  <BookmarkBorder sx={{ fontSize: 17 }} />
                                )}
                              </IconButton>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grow>
                  </Grid>
                ))
              )}
            </Grid>

            {/* Pagination */}
            {totalPages > 1 && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 2.5,
                  mt: 6,
                }}
              >
                <Button
                  variant="outlined"
                  onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                  disabled={currentPage === 0}
                  startIcon={<ArrowBack sx={{ fontSize: 16 }} />}
                  sx={{
                    borderRadius: 2,
                    borderColor: T.borderStrong,
                    color: T.textPrimary,
                    textTransform: 'uppercase',
                    fontWeight: 700,
                    fontSize: '0.72rem',
                    letterSpacing: 1.5,
                    px: 2.8,
                    py: 1.1,
                    fontFamily: T.fontSans,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      borderColor: T.gold,
                      color: T.gold,
                      bgcolor: T.goldSoft,
                    },
                    '&.Mui-disabled': {
                      borderColor: T.border,
                      color: T.textMuted,
                    },
                  }}
                >
                  Précédent
                </Button>

                <Typography
                  sx={{
                    color: T.textMuted,
                    fontWeight: 600,
                    minWidth: 56,
                    textAlign: 'center',
                    fontFamily: T.fontSans,
                    fontSize: '0.9rem',
                  }}
                >
                  {currentPage + 1} / {totalPages}
                </Typography>

                <Button
                  variant="outlined"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages - 1, p + 1))
                  }
                  disabled={currentPage >= totalPages - 1}
                  endIcon={<ArrowForward sx={{ fontSize: 16 }} />}
                  sx={{
                    borderRadius: 2,
                    borderColor: T.borderStrong,
                    color: T.textPrimary,
                    textTransform: 'uppercase',
                    fontWeight: 700,
                    fontSize: '0.72rem',
                    letterSpacing: 1.5,
                    px: 2.8,
                    py: 1.1,
                    fontFamily: T.fontSans,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      borderColor: T.gold,
                      color: T.gold,
                      bgcolor: T.goldSoft,
                    },
                    '&.Mui-disabled': {
                      borderColor: T.border,
                      color: T.textMuted,
                    },
                  }}
                >
                  Suivant
                </Button>
              </Box>
            )}
          </Grid>

          {/* ─── SIDEBAR ─────────────────────────────────────── */}
          <Grid size={{ xs: 12, md: 4 }}>
            {/* About */}
            <Paper
              elevation={0}
              sx={{
                p: 3.8,
                mb: 3.5,
                borderRadius: 2.5,
                textAlign: 'center',
                bgcolor: T.surface,
                border: `1px solid ${T.border}`,
              }}
            >
              <Avatar
                sx={{
                  width: 88,
                  height: 88,
                  mx: 'auto',
                  mb: 2.4,
                  bgcolor: T.ink,
                  border: `2px solid ${T.gold}`,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '2.2rem',
                    fontWeight: 300,
                    fontFamily: T.fontSerif,
                    color: T.gold,
                  }}
                >
                  E
                </Typography>
              </Avatar>
              <Typography
                sx={{
                  fontFamily: T.fontSerif,
                  fontSize: '1.35rem',
                  fontWeight: 500,
                  color: T.textPrimary,
                  mb: 1.3,
                }}
              >
                Elegance Times
              </Typography>
              <Typography
                sx={{
                  color: T.textSecondary,
                  lineHeight: 1.75,
                  mb: 2.8,
                  fontSize: '0.9rem',
                  fontFamily: T.fontSans,
                  fontWeight: 300,
                }}
              >
                Votre magazine de mode et d'élégance. Découvrez les tendances,
                les conseils et l'inspiration pour un style raffiné.
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 1.2,
                }}
              >
                {[Facebook, Twitter, Instagram, YouTube].map((Icon, i) => (
                  <IconButton
                    key={i}
                    size="small"
                    aria-label="Réseau social"
                    sx={{
                      color: T.ink,
                      border: `1px solid ${T.border}`,
                      borderRadius: 1.5,
                      width: 40,
                      height: 40,
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        borderColor: T.gold,
                        color: T.gold,
                        bgcolor: T.goldSoft,
                        transform: 'translateY(-2px)',
                      },
                    }}
                  >
                    <Icon fontSize="small" />
                  </IconButton>
                ))}
              </Box>
            </Paper>

            {/* Articles populaires */}
            <Paper
              elevation={0}
              sx={{
                p: 3.5,
                mb: 3.5,
                borderRadius: 2.5,
                bgcolor: T.surface,
                border: `1px solid ${T.border}`,
              }}
            >
              <Typography
                sx={{
                  fontFamily: T.fontSerif,
                  fontSize: '1.28rem',
                  fontWeight: 500,
                  color: T.textPrimary,
                  mb: 2.8,
                }}
              >
                Articles populaires
              </Typography>

              {ARTICLES_POPULAIRES.map((article, idx) => (
                <Box key={article.id}>
                  <Box
                    sx={{
                      display: 'flex',
                      gap: 2,
                      alignItems: 'flex-start',
                      cursor: 'pointer',
                      transition: 'all 0.25s ease',
                      borderRadius: 1.5,
                      p: 0.5,
                      mx: -0.5,
                      '&:hover': {
                        bgcolor: T.goldSoft,
                        '& img': { transform: 'scale(1.04)' },
                      },
                    }}
                  >
                    {/* ✅ Utilisation de article.image_url */}
                    <Box
                      component="img"
                      src={article.image_url}
                      alt={article.title}
                      onError={handleImageError}
                      sx={{
                        width: 76,
                        height: 76,
                        borderRadius: 1.5,
                        objectFit: 'cover',
                        flexShrink: 0,
                        bgcolor: T.ivoryDeep,
                        transition: 'transform 0.35s ease',
                      }}
                    />
                    <Box sx={{ flex: 1, minWidth: 0, pt: 0.3 }}>
                      <Typography
                        sx={{
                          fontWeight: 600,
                          color: T.textPrimary,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          fontSize: '0.88rem',
                          lineHeight: 1.4,
                          mb: 0.6,
                          fontFamily: T.fontSans,
                        }}
                      >
                        {article.title}
                      </Typography>
                      <Typography
                        sx={{
                          color: T.textMuted,
                          fontWeight: 500,
                          fontSize: '0.72rem',
                          fontFamily: T.fontSans,
                        }}
                      >
                        {article.date}
                      </Typography>
                    </Box>
                  </Box>
                  {idx < ARTICLES_POPULAIRES.length - 1 && (
                    <Divider sx={{ my: 2.2, borderColor: T.border }} />
                  )}
                </Box>
              ))}
            </Paper>

            {/* Newsletter */}
            <Paper
              elevation={0}
              component="form"
              onSubmit={handleNewsletter}
              sx={{
                p: 3.5,
                borderRadius: 2.5,
                bgcolor: T.ink,
                color: '#fff',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  top: -48,
                  right: -48,
                  width: 140,
                  height: 140,
                  borderRadius: '50%',
                  bgcolor: alpha(T.gold, 0.1),
                }}
              />
              <Typography
                sx={{
                  fontFamily: T.fontSerif,
                  fontSize: '1.35rem',
                  fontWeight: 500,
                  mb: 1.3,
                  position: 'relative',
                }}
              >
                Newsletter
              </Typography>
              <Typography
                sx={{
                  color: alpha('#fff', 0.68),
                  mb: 2.6,
                  lineHeight: 1.65,
                  fontSize: '0.9rem',
                  fontFamily: T.fontSans,
                  fontWeight: 300,
                  position: 'relative',
                }}
              >
                Recevez nos articles et actualités chaque semaine.
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  gap: 1.2,
                  position: 'relative',
                  flexDirection: { xs: 'column', sm: 'row' },
                }}
              >
                <TextField
                  placeholder="Votre email"
                  size="small"
                  fullWidth
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  inputProps={{ 'aria-label': 'Email newsletter' }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      bgcolor: alpha('#fff', 0.08),
                      borderRadius: 1.5,
                      '& input': {
                        color: '#fff',
                        fontSize: '0.9rem',
                        fontFamily: T.fontSans,
                      },
                      '& fieldset': {
                        borderColor: alpha('#fff', 0.15),
                      },
                      '&:hover fieldset': {
                        borderColor: alpha(T.gold, 0.5),
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: T.gold,
                      },
                    },
                  }}
                />
                <Button
                  type="submit"
                  variant="contained"
                  sx={{
                    bgcolor: T.gold,
                    color: T.ink,
                    borderRadius: 1.5,
                    textTransform: 'uppercase',
                    fontWeight: 700,
                    fontSize: '0.72rem',
                    letterSpacing: 1.5,
                    px: 2.8,
                    minWidth: { xs: '100%', sm: 72 },
                    fontFamily: T.fontSans,
                    boxShadow: 'none',
                    '&:hover': {
                      bgcolor: T.goldDeep,
                      boxShadow: 'none',
                    },
                  }}
                >
                  OK
                </Button>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* ─── FOOTER ───────────────────────────────────────────── */}
      <Box
        sx={{
          bgcolor: T.ink,
          color: alpha('#fff', 0.7),
          py: 6.5,
          mt: 6,
          borderTop: `1px solid ${alpha('#fff', 0.06)}`,
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Typography
                sx={{
                  fontFamily: T.fontSerif,
                  fontSize: '1.65rem',
                  color: '#fff',
                  fontWeight: 400,
                  mb: 1.6,
                }}
              >
                Elegance Times
              </Typography>
              <Typography
                sx={{
                  lineHeight: 1.8,
                  maxWidth: 280,
                  fontSize: '0.9rem',
                  fontFamily: T.fontSans,
                  fontWeight: 300,
                }}
              >
                L'excellence de la mode et de l'élégance au quotidien.
              </Typography>
            </Grid>

            <Grid size={{ xs: 6, md: 2 }}>
              <Typography
                sx={{
                  color: '#fff',
                  fontWeight: 700,
                  mb: 1.8,
                  letterSpacing: 0.8,
                  fontSize: '0.82rem',
                  textTransform: 'uppercase',
                  fontFamily: T.fontSans,
                }}
              >
                Catégories
              </Typography>
              <Stack spacing={1.1}>
                {['Mode', 'Tendances', 'Accessoires', 'Conseils'].map((c) => (
                  <Typography
                    key={c}
                    component="button"
                    onClick={() => {
                      setSelectedCategory(c);
                      setCurrentPage(0);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    sx={{
                      color: alpha('#fff', 0.55),
                      textDecoration: 'none',
                      transition: 'color 0.2s',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                      p: 0,
                      fontSize: '0.88rem',
                      fontFamily: T.fontSans,
                      '&:hover': { color: T.gold },
                    }}
                  >
                    {c}
                  </Typography>
                ))}
              </Stack>
            </Grid>

            <Grid size={{ xs: 6, md: 2 }}>
              <Typography
                sx={{
                  color: '#fff',
                  fontWeight: 700,
                  mb: 1.8,
                  letterSpacing: 0.8,
                  fontSize: '0.82rem',
                  textTransform: 'uppercase',
                  fontFamily: T.fontSans,
                }}
              >
                Liens
              </Typography>
              <Stack spacing={1.1}>
                {[
                  { label: 'À propos', to: '/about' },
                  { label: 'Contact', to: '/contact' },
                  { label: 'Mentions légales', to: '/mentions-legales' },
                  { label: 'Confidentialité', to: '/privacy' },
                ].map((l) => (
                  <Typography
                    key={l.label}
                    component={Link}
                    to={l.to}
                    sx={{
                      color: alpha('#fff', 0.55),
                      textDecoration: 'none',
                      transition: 'color 0.2s',
                      fontSize: '0.88rem',
                      fontFamily: T.fontSans,
                      '&:hover': { color: T.gold },
                    }}
                  >
                    {l.label}
                  </Typography>
                ))}
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Typography
                sx={{
                  color: '#fff',
                  fontWeight: 700,
                  mb: 1.8,
                  letterSpacing: 0.8,
                  fontSize: '0.82rem',
                  textTransform: 'uppercase',
                  fontFamily: T.fontSans,
                }}
              >
                Contact
              </Typography>
              <Typography
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.2,
                  mb: 1.1,
                  fontSize: '0.9rem',
                  fontFamily: T.fontSans,
                }}
              >
                <Email sx={{ fontSize: 17, color: T.gold }} />
                contact@elegancetimes.com
              </Typography>
              <Typography
                sx={{
                  fontSize: '0.9rem',
                  fontFamily: T.fontSans,
                }}
              >
                Abidjan, Côte d'Ivoire
              </Typography>
            </Grid>
          </Grid>

          <Divider sx={{ my: 4.5, borderColor: alpha('#fff', 0.08) }} />

          <Typography
            sx={{
              textAlign: 'center',
              color: alpha('#fff', 0.4),
              fontSize: '0.82rem',
              fontFamily: T.fontSans,
            }}
          >
            © 2024–2026 Elegance Times. Tous droits réservés.
          </Typography>
        </Container>
      </Box>

      {/* Snackbar feedback */}
      <Snackbar
        open={snack.open}
        autoHideDuration={2800}
        onClose={() => setSnack((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnack((s) => ({ ...s, open: false }))}
          severity={snack.severity}
          sx={{
            borderRadius: 2,
            fontFamily: T.fontSans,
            fontWeight: 500,
            boxShadow: '0 12px 32px rgba(0,0,0,0.14)',
          }}
        >
          {snack.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default EleganceTimesOnline;