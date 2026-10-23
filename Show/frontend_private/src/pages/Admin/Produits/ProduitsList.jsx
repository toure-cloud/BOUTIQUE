import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  CircularProgress,
  Alert,
  TextField,
  InputAdornment,
  Avatar,
  Tooltip,
  Pagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
  Paper,
  Card,
  CardContent,
  Grid,
  MenuItem,
  alpha,
  keyframes,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Badge,
  Divider,
  Stack,
} from "@mui/material";
import {
  Add,
  Search,
  Edit,
  Delete,
  Visibility,
  Refresh,
  ShoppingBag,
  CheckCircle,
  Cancel,
  Clear,
  LocalOffer,
  Image,
  AccessTime,
  Menu as MenuIcon,
  ChevronLeft,
  Notifications,
  ExitToApp,
  Spa,
  ReceiptLong,
  Storefront,
  Event,
  VideoLibrary,
  Dashboard as DashboardIcon,
  Warning,
  ErrorOutlined,
  Inventory,
  Close,
  InfoOutlined,
  AttachMoney,
  Category,
  Numbers,
  Palette,
} from "@mui/icons-material";
import { adminService } from "../../../services/adminService";

/* ═══════════════════════════════════════════════════════════════
   PALETTE
═══════════════════════════════════════════════════════════════ */
const C = {
  sideBg: "#0F172A",
  sideText: "#94A3B8",
  sideActive: "#818CF8",
  sideHover: "rgba(129, 140, 248, 0.08)",
  bg: "#F8FAFC",
  surface: "#FFFFFF",
  surfaceAlt: "#F1F5F9",
  text: "#0F172A",
  textSec: "#475569",
  muted: "#64748B",
  subtle: "#94A3B8",
  border: "#E2E8F0",
  borderLight: "#F1F5F9",
  shadow: "0 1px 3px rgba(15,23,42,0.05), 0 1px 2px rgba(15,23,42,0.04)",
  shadowMd: "0 4px 12px rgba(15,23,42,0.07)",
  shadowLg: "0 12px 28px rgba(15,23,42,0.1)",
  indigo: "#6366F1",
  indigoSoft: "#EEF2FF",
  pink: "#EC4899",
  amber: "#F59E0B",
  violet: "#8B5CF6",
  blue: "#3B82F6",
  emerald: "#10B981",
  rose: "#F43F5E",
  success: "#059669",
  warning: "#D97706",
  danger: "#DC2626",
  orange: "#EA580C",
};

const SIDEBAR_W = 260;
const SIDEBAR_COLLAPSED = 72;

const fadeSlideUp = keyframes`
  from { opacity: 0; transform: translateY(18px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const fadeSlideRight = keyframes`
  from { opacity: 0; transform: translateX(-12px); }
  to   { opacity: 1; transform: translateX(0); }
`;

const pulseGlow = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.3); }
  50%      { box-shadow: 0 0 0 6px rgba(99, 102, 241, 0); }
`;

const NAV = [
  { label: "Dashboard", icon: <DashboardIcon />, path: "/admin", exact: true },
  {
    label: "Relooking",
    icon: <Spa />,
    path: "/admin/inscriptions-relooking",
    color: C.pink,
  },
  {
    label: "Commandes",
    icon: <ReceiptLong />,
    path: "/admin/commandes",
    color: C.amber,
  },
  {
    label: "Produits",
    icon: <Storefront />,
    path: "/admin/produits",
    color: C.violet,
  },
  {
    label: "Événements",
    icon: <Event />,
    path: "/admin/evenements",
    color: C.blue,
  },
  {
    label: "Formations",
    icon: <VideoLibrary />,
    path: "/admin/formations",
    color: C.emerald,
  },
];

const categories = [
  "robes",
  "accessoires",
  "chaussures",
  "bijoux",
  "sacs",
  "AUTRE",
];

const getCategorieLabel = (categorie) => {
  const labels = {
    robes: "Robes",
    accessoires: "Accessoires",
    chaussures: "Chaussures",
    bijoux: "Bijoux",
    sacs: "Sacs",
    AUTRE: "Autre",
  };
  return labels[categorie] || categorie;
};

const getCategorieColor = (categorie) => {
  const colors = {
    robes: C.pink,
    accessoires: C.violet,
    chaussures: C.amber,
    bijoux: "#06B6D4",
    sacs: C.emerald,
    AUTRE: C.muted,
  };
  return colors[categorie] || C.muted;
};

/* ═══════════════════════════════════════════════════════════════
   SIDEBAR
═══════════════════════════════════════════════════════════════ */
const Sidebar = ({ open, navigate, location, user, onLogout }) => {
  const isActive = (item) => {
    if (item.exact)
      return location.pathname === item.path || location.pathname === "/admin/";
    return location.pathname.startsWith(item.path);
  };

  return (
    <Box
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        bottom: 0,
        width: open ? SIDEBAR_W : SIDEBAR_COLLAPSED,
        bgcolor: C.sideBg,
        display: "flex",
        flexDirection: "column",
        zIndex: 1200,
        transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        overflow: "hidden",
        borderRight: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      <Box
        sx={{
          height: 64,
          display: "flex",
          alignItems: "center",
          px: open ? 2.5 : 0,
          justifyContent: open ? "flex-start" : "center",
          gap: 1.5,
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 2,
            background: `linear-gradient(135deg, ${C.indigo}, ${C.violet})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            animation: `${pulseGlow} 3s ease-in-out infinite`,
          }}
        >
          <Spa sx={{ fontSize: 18, color: "#fff" }} />
        </Box>
        {open && (
          <Typography
            sx={{
              color: "#fff",
              fontWeight: 700,
              fontSize: "1.05rem",
              letterSpacing: "-0.02em",
              whiteSpace: "nowrap",
              animation: `${fadeSlideRight} 0.3s ease`,
            }}
          >
            Admin Panel
          </Typography>
        )}
      </Box>

      <Box sx={{ flex: 1, py: 2, overflowY: "auto", overflowX: "hidden" }}>
        {open && (
          <Typography
            sx={{
              px: 2.5,
              mb: 1,
              fontSize: "0.65rem",
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "rgba(148,163,184,0.5)",
            }}
          >
            Navigation
          </Typography>
        )}
        <List disablePadding sx={{ px: 1.25 }}>
          {NAV.map((item, i) => {
            const active = isActive(item);
            return (
              <ListItemButton
                key={item.path}
                onClick={() => navigate(item.path)}
                sx={{
                  borderRadius: 2,
                  mb: 0.4,
                  py: 1.15,
                  px: open ? 1.5 : 1.25,
                  justifyContent: open ? "flex-start" : "center",
                  minHeight: 44,
                  bgcolor: active ? "rgba(129,140,248,0.12)" : "transparent",
                  color: active ? C.sideActive : C.sideText,
                  transition: "all 0.2s ease",
                  animation: `${fadeSlideRight} 0.35s ease ${i * 0.04}s both`,
                  "&:hover": {
                    bgcolor: active ? "rgba(129,140,248,0.16)" : C.sideHover,
                    color: active ? C.sideActive : "#E2E8F0",
                  },
                  position: "relative",
                  ...(active && {
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      left: 0,
                      top: "20%",
                      bottom: "20%",
                      width: 3,
                      borderRadius: "0 4px 4px 0",
                      bgcolor: C.sideActive,
                    },
                  }),
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: open ? 36 : 0,
                    color: "inherit",
                    justifyContent: "center",
                  }}
                >
                  {React.cloneElement(item.icon, { sx: { fontSize: 20 } })}
                </ListItemIcon>
                {open && (
                  <ListItemText
                    primary={item.label}
                    slotProps={{
                      primary: {
                        sx: {
                          fontSize: "0.875rem",
                          fontWeight: active ? 600 : 500,
                          letterSpacing: "-0.01em",
                        },
                      },
                    }}
                  />
                )}
              </ListItemButton>
            );
          })}
        </List>
      </Box>

      <Box
        sx={{
          borderTop: "1px solid rgba(255,255,255,0.06)",
          p: open ? 2 : 1.5,
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          justifyContent: open ? "flex-start" : "center",
          flexShrink: 0,
        }}
      >
        <Avatar
          sx={{
            width: 34,
            height: 34,
            bgcolor: C.indigo,
            fontSize: "0.8rem",
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          {(user?.first_name?.[0] || user?.username?.[0] || "A").toUpperCase()}
        </Avatar>
        {open && (
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              animation: `${fadeSlideRight} 0.3s ease`,
            }}
          >
            <Typography
              sx={{
                color: "#E2E8F0",
                fontSize: "0.8rem",
                fontWeight: 600,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {user?.first_name || user?.username || "Admin"}
            </Typography>
            <Typography sx={{ color: C.sideText, fontSize: "0.7rem" }}>
              Administrateur
            </Typography>
          </Box>
        )}
        {open && (
          <Tooltip title="Déconnexion" arrow>
            <IconButton
              size="small"
              onClick={onLogout}
              sx={{
                color: C.sideText,
                "&:hover": { color: C.rose, bgcolor: "rgba(244,63,94,0.1)" },
              }}
            >
              <ExitToApp sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    </Box>
  );
};

/* ═══════════════════════════════════════════════════════════════
   TOPBAR
═══════════════════════════════════════════════════════════════ */
const TopBar = ({ open, onToggle, currentTime, onRefresh, title }) => {
  const greeting = () => {
    const h = currentTime.getHours();
    if (h < 12) return "Bonjour";
    if (h < 18) return "Bon après-midi";
    return "Bonsoir";
  };

  return (
    <Box
      sx={{
        height: 64,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        px: { xs: 2, md: 3.5 },
        bgcolor: C.surface,
        borderBottom: `1px solid ${C.border}`,
        position: "sticky",
        top: 0,
        zIndex: 100,
        boxShadow: "0 1px 3px rgba(15,23,42,0.03)",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <IconButton
          onClick={onToggle}
          size="small"
          sx={{
            color: C.textSec,
            bgcolor: C.surfaceAlt,
            borderRadius: 2,
            width: 36,
            height: 36,
            "&:hover": { bgcolor: C.border },
          }}
        >
          {open ? (
            <ChevronLeft sx={{ fontSize: 20 }} />
          ) : (
            <MenuIcon sx={{ fontSize: 20 }} />
          )}
        </IconButton>
        <Box>
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: "1.05rem",
              color: C.text,
              letterSpacing: "-0.02em",
              lineHeight: 1.2,
            }}
          >
            {title || `${greeting()} 👋`}
          </Typography>
          <Typography
            sx={{
              color: C.muted,
              fontSize: "0.75rem",
              textTransform: "capitalize",
              display: { xs: "none", sm: "block" },
            }}
          >
            {currentTime.toLocaleDateString("fr-FR", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Box
          sx={{
            display: { xs: "none", md: "flex" },
            alignItems: "center",
            gap: 0.5,
            color: C.subtle,
            bgcolor: C.surfaceAlt,
            borderRadius: 2,
            px: 1.5,
            py: 0.6,
            mr: 0.5,
          }}
        >
          <AccessTime sx={{ fontSize: 14 }} />
          <Typography sx={{ fontSize: "0.8rem", fontWeight: 500 }}>
            {currentTime.toLocaleTimeString("fr-FR", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Typography>
        </Box>

        <Tooltip title="Actualiser" arrow>
          <IconButton
            onClick={onRefresh}
            size="small"
            sx={{
              color: C.textSec,
              bgcolor: C.surfaceAlt,
              borderRadius: 2,
              width: 36,
              height: 36,
              transition: "all 0.2s",
              "&:hover": {
                bgcolor: alpha(C.violet, 0.12),
                color: C.violet,
                transform: "rotate(90deg)",
              },
            }}
          >
            <Refresh sx={{ fontSize: 18 }} />
          </IconButton>
        </Tooltip>

        <Tooltip title="Notifications" arrow>
          <IconButton
            size="small"
            sx={{
              color: C.textSec,
              bgcolor: C.surfaceAlt,
              borderRadius: 2,
              width: 36,
              height: 36,
              "&:hover": { bgcolor: alpha(C.violet, 0.12), color: C.violet },
            }}
          >
            <Badge
              variant="dot"
              sx={{
                "& .MuiBadge-badge": { bgcolor: C.rose, top: 2, right: 2 },
              }}
            >
              <Notifications sx={{ fontSize: 18 }} />
            </Badge>
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
};

/* ═══════════════════════════════════════════════════════════════
   MODAL DÉTAILS PRODUIT — vue complète, grand format
═══════════════════════════════════════════════════════════════ */
const ProduitDetailsDialog = ({ open, produit, onClose }) => {
  if (!produit) return null;

  const formatPrice = (price) =>
    new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XOF",
      minimumFractionDigits: 0,
    }).format(price || 0);

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const imageUrl =
    produit.image_url ||
    (produit.image_principale
      ? `${import.meta.env.VITE_MEDIA_URL}${produit.image_principale}`
      : null);

  const statutDisponibilite = produit.est_disponible
    ? produit.quantite_stock > 0
      ? { label: "En vente", color: C.success, bg: alpha(C.success, 0.1) }
      : { label: "Rupture de stock", color: C.danger, bg: alpha(C.danger, 0.1) }
    : { label: "Désactivé", color: C.muted, bg: alpha(C.muted, 0.1) };

  const infoRows = [
    {
      icon: <Numbers sx={{ fontSize: 18 }} />,
      label: "ID produit",
      value: `#${produit.id}`,
      mono: true,
    },
    {
      icon: <Category sx={{ fontSize: 18 }} />,
      label: "Catégorie",
      value: getCategorieLabel(produit.categorie),
      chipColor: getCategorieColor(produit.categorie),
    },
    {
      icon: <AttachMoney sx={{ fontSize: 18 }} />,
      label: "Prix normal",
      value: formatPrice(produit.prix),
    },
    {
      icon: <LocalOffer sx={{ fontSize: 18 }} />,
      label: "Prix promotionnel",
      value:
        produit.est_en_promotion && produit.prix_promotion
          ? formatPrice(produit.prix_promotion)
          : "Aucune promotion",
      color: produit.est_en_promotion ? C.danger : C.muted,
    },
    {
      icon: <Inventory sx={{ fontSize: 18 }} />,
      label: "Quantité en stock",
      value: `${produit.quantite_stock} unité${produit.quantite_stock > 1 ? "s" : ""}`,
      color:
        produit.quantite_stock <= 0
          ? C.danger
          : produit.quantite_stock <= 10
            ? C.warning
            : C.success,
    },
    {
      icon: <Palette sx={{ fontSize: 18 }} />,
      label: "Taille",
      value: produit.taille || "Non spécifiée",
    },
    {
      icon: <CheckCircle sx={{ fontSize: 18 }} />,
      label: "Note moyenne",
      value: `${produit.note || 0}/5${
        produit.nb_avis ? ` (${produit.nb_avis} avis)` : ""
      }`,
    },
    {
      icon: <InfoOutlined sx={{ fontSize: 18 }} />,
      label: "Modèle 3D",
      value: produit.model_3d_url ? "Disponible" : "Non disponible",
      color: produit.model_3d_url ? C.indigo : C.muted,
    },
  ];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 4,
          overflow: "hidden",
          maxHeight: "92vh",
        },
      }}
    >
      {/* Header gradient */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${C.violet}, ${C.indigo})`,
          px: 3.5,
          py: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 2, minWidth: 0 }}
        >
          <Avatar
            variant="rounded"
            src={imageUrl || undefined}
            sx={{
              width: 64,
              height: 64,
              borderRadius: 2.5,
              bgcolor: "rgba(255,255,255,0.2)",
              color: "#fff",
              fontSize: "1.5rem",
              fontWeight: 700,
              border: "2px solid rgba(255,255,255,0.3)",
            }}
          >
            {!imageUrl && <Image sx={{ fontSize: 28 }} />}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                color: "#fff",
                fontWeight: 700,
                fontSize: "1.35rem",
                letterSpacing: "-0.02em",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {produit.nom}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 0.75 }}>
              <Chip
                label={getCategorieLabel(produit.categorie)}
                size="small"
                sx={{
                  bgcolor: "rgba(255,255,255,0.18)",
                  color: "#fff",
                  fontWeight: 600,
                  fontSize: "0.72rem",
                  height: 24,
                  borderRadius: 1.5,
                }}
              />
              <Chip
                label={statutDisponibilite.label}
                size="small"
                sx={{
                  bgcolor: "rgba(255,255,255,0.18)",
                  color: "#fff",
                  fontWeight: 600,
                  fontSize: "0.72rem",
                  height: 24,
                  borderRadius: 1.5,
                }}
              />
              {produit.est_en_promotion && (
                <Chip
                  icon={
                    <LocalOffer
                      sx={{ fontSize: 12, color: "#fff !important" }}
                    />
                  }
                  label="Promo"
                  size="small"
                  sx={{
                    bgcolor: C.danger,
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: "0.72rem",
                    height: 24,
                    borderRadius: 1.5,
                  }}
                />
              )}
            </Stack>
          </Box>
        </Box>
        <IconButton
          onClick={onClose}
          sx={{
            color: "#fff",
            bgcolor: "rgba(255,255,255,0.15)",
            "&:hover": { bgcolor: "rgba(255,255,255,0.28)" },
          }}
        >
          <Close sx={{ fontSize: 20 }} />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: { xs: 2.5, md: 4 }, bgcolor: C.bg }}>
        <Grid container spacing={3}>
          {/* Image + galerie */}
          <Grid item xs={12} md={5}>
            <Paper
              elevation={0}
              sx={{
                borderRadius: 3,
                overflow: "hidden",
                border: `1px solid ${C.border}`,
                bgcolor: C.surface,
              }}
            >
              <Box
                sx={{
                  width: "100%",
                  aspectRatio: "1/1",
                  bgcolor: C.surfaceAlt,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                {imageUrl ? (
                  <Box
                    component="img"
                    src={imageUrl}
                    alt={produit.nom}
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      transition: "transform 0.4s",
                      "&:hover": { transform: "scale(1.05)" },
                    }}
                  />
                ) : (
                  <Image sx={{ fontSize: 64, color: C.subtle }} />
                )}
              </Box>
            </Paper>

            {produit.images_secondaires &&
              produit.images_secondaires.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography
                    sx={{
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      color: C.subtle,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      mb: 1,
                    }}
                  >
                    Galerie ({produit.images_secondaires.length})
                  </Typography>
                  <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                    {produit.images_secondaires.map((img) => {
                      const url =
                        img.image_url ||
                        (img.image
                          ? `${import.meta.env.VITE_MEDIA_URL}${img.image}`
                          : null);
                      return (
                        <Box
                          key={img.id}
                          component="img"
                          src={url || ""}
                          alt=""
                          sx={{
                            width: 64,
                            height: 64,
                            borderRadius: 2,
                            objectFit: "cover",
                            border: `2px solid ${C.border}`,
                            cursor: "pointer",
                            transition: "border-color 0.2s",
                            "&:hover": { borderColor: C.violet },
                          }}
                        />
                      );
                    })}
                  </Box>
                </Box>
              )}
          </Grid>

          {/* Informations */}
          <Grid item xs={12} md={7}>
            <Stack spacing={2.5}>
              {/* Prix mis en avant */}
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  border: `1px solid ${C.border}`,
                  bgcolor: C.surface,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Box>
                  <Typography
                    sx={{
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      color: C.subtle,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    Prix de vente
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "2rem",
                      fontWeight: 800,
                      color: produit.est_en_promotion ? C.danger : C.text,
                      letterSpacing: "-0.03em",
                      lineHeight: 1.1,
                      mt: 0.5,
                    }}
                  >
                    {formatPrice(produit.prix_actuel || produit.prix)}
                  </Typography>
                  {produit.est_en_promotion && produit.prix_promotion && (
                    <Typography
                      sx={{
                        fontSize: "0.85rem",
                        color: C.subtle,
                        textDecoration: "line-through",
                        mt: 0.25,
                      }}
                    >
                      {formatPrice(produit.prix)}
                    </Typography>
                  )}
                </Box>
                <Box sx={{ textAlign: "right" }}>
                  <Typography
                    sx={{
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      color: C.subtle,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}
                  >
                    Stock
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "1.5rem",
                      fontWeight: 700,
                      color:
                        produit.quantite_stock <= 0
                          ? C.danger
                          : produit.quantite_stock <= 10
                            ? C.warning
                            : C.success,
                      mt: 0.5,
                    }}
                  >
                    {produit.quantite_stock}
                  </Typography>
                </Box>
              </Paper>

              {/* Description */}
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  border: `1px solid ${C.border}`,
                  bgcolor: C.surface,
                }}
              >
                <Typography
                  sx={{
                    fontSize: "0.72rem",
                    fontWeight: 600,
                    color: C.subtle,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    mb: 1,
                  }}
                >
                  Description
                </Typography>
                <Typography
                  sx={{
                    fontSize: "0.9rem",
                    color: C.textSec,
                    lineHeight: 1.65,
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {produit.description || "Aucune description fournie."}
                </Typography>
              </Paper>

              {/* Fiche technique */}
              <Paper
                elevation={0}
                sx={{
                  borderRadius: 3,
                  border: `1px solid ${C.border}`,
                  bgcolor: C.surface,
                  overflow: "hidden",
                }}
              >
                <Box
                  sx={{
                    px: 2.5,
                    py: 1.75,
                    borderBottom: `1px solid ${C.borderLight}`,
                    bgcolor: C.surfaceAlt,
                  }}
                >
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.9rem",
                      color: C.text,
                      letterSpacing: "-0.01em",
                    }}
                  >
                    Fiche technique
                  </Typography>
                </Box>
                <Table size="small">
                  <TableBody>
                    {infoRows.map((row, i) => (
                      <TableRow
                        key={row.label}
                        sx={{
                          "&:last-child td": { borderBottom: 0 },
                          "&:hover": { bgcolor: alpha(C.violet, 0.03) },
                        }}
                      >
                        <TableCell
                          sx={{
                            width: "45%",
                            py: 1.4,
                            px: 2.5,
                            color: C.textSec,
                            fontSize: "0.85rem",
                            fontWeight: 500,
                            borderBottom:
                              i === infoRows.length - 1
                                ? "none"
                                : `1px solid ${C.borderLight}`,
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <Box sx={{ color: C.subtle, display: "flex" }}>
                              {row.icon}
                            </Box>
                            {row.label}
                          </Box>
                        </TableCell>
                        <TableCell
                          sx={{
                            py: 1.4,
                            px: 2.5,
                            textAlign: "right",
                            borderBottom:
                              i === infoRows.length - 1
                                ? "none"
                                : `1px solid ${C.borderLight}`,
                          }}
                        >
                          {row.chipColor ? (
                            <Chip
                              label={row.value}
                              size="small"
                              sx={{
                                bgcolor: alpha(row.chipColor, 0.12),
                                color: row.chipColor,
                                fontWeight: 600,
                                fontSize: "0.72rem",
                                height: 24,
                                borderRadius: 1.5,
                              }}
                            />
                          ) : (
                            <Typography
                              sx={{
                                fontSize: "0.85rem",
                                fontWeight: 600,
                                color: row.color || C.text,
                                fontFamily: row.mono ? "monospace" : "inherit",
                              }}
                            >
                              {row.value}
                            </Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>

              {/* Métadonnées */}
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 3,
                  border: `1px solid ${C.border}`,
                  bgcolor: C.surface,
                }}
              >
                <Typography
                  sx={{
                    fontSize: "0.72rem",
                    fontWeight: 600,
                    color: C.subtle,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    mb: 1.5,
                  }}
                >
                  Traçabilité
                </Typography>
                <Stack spacing={1}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      py: 0.75,
                      borderBottom: `1px dashed ${C.borderLight}`,
                    }}
                  >
                    <Typography sx={{ fontSize: "0.82rem", color: C.textSec }}>
                      Créé le
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "0.82rem",
                        fontWeight: 600,
                        color: C.text,
                      }}
                    >
                      {formatDate(produit.created_at)}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      py: 0.75,
                    }}
                  >
                    <Typography sx={{ fontSize: "0.82rem", color: C.textSec }}>
                      Dernière modification
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "0.82rem",
                        fontWeight: 600,
                        color: C.text,
                      }}
                    >
                      {formatDate(produit.updated_at)}
                    </Typography>
                  </Box>
                </Stack>
              </Paper>
            </Stack>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions
        sx={{
          px: { xs: 2.5, md: 4 },
          py: 2,
          borderTop: `1px solid ${C.border}`,
          bgcolor: C.surface,
          gap: 1,
        }}
      >
        <Button
          onClick={onClose}
          sx={{
            textTransform: "none",
            color: C.muted,
            fontWeight: 600,
            borderRadius: 2,
          }}
        >
          Fermer
        </Button>
      </DialogActions>
    </Dialog>
  );
};

/* ═══════════════════════════════════════════════════════════════
   MAIN — ProduitsList
═══════════════════════════════════════════════════════════════ */
const ProduitsList = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, logout, loading: authLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [produits, setProduits] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategorie, setFilterCategorie] = useState("all");
  const [filterStock, setFilterStock] = useState("all");
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(10);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Nouveau : modal de détails
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [productToView, setProductToView] = useState(null);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const getStockStatus = (quantiteStock, estDisponible) => {
    if (!estDisponible) {
      return {
        label: "Désactivé",
        color: C.muted,
        bgcolor: alpha(C.muted, 0.12),
        icon: <Cancel sx={{ fontSize: 14 }} />,
      };
    }
    if (quantiteStock <= 0) {
      return {
        label: "Rupture de stock",
        color: C.danger,
        bgcolor: alpha(C.danger, 0.12),
        icon: <ErrorOutlined sx={{ fontSize: 14 }} />,
      };
    }
    if (quantiteStock <= 3) {
      return {
        label: "Dernières pièces",
        color: C.orange,
        bgcolor: alpha(C.orange, 0.12),
        icon: <Warning sx={{ fontSize: 14 }} />,
      };
    }
    if (quantiteStock <= 10) {
      return {
        label: "Stock faible",
        color: C.warning,
        bgcolor: alpha(C.warning, 0.12),
        icon: <Warning sx={{ fontSize: 14 }} />,
      };
    }
    return {
      label: "En stock",
      color: C.success,
      bgcolor: alpha(C.success, 0.12),
      icon: <CheckCircle sx={{ fontSize: 14 }} />,
    };
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!authLoading && !isAdmin) navigate("/", { replace: true });
  }, [authLoading, isAdmin, navigate]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 900) setSidebarOpen(false);
      else setSidebarOpen(true);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (isAdmin) fetchProduits();
  }, [isAdmin]);

  const fetchProduits = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getProduits();
      const list = Array.isArray(data) ? data : data.results || [];
      setProduits(list);
      setFilteredProducts(list);
    } catch {
      setError("Impossible de charger les produits");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = produits;

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      result = result.filter(
        (p) =>
          p.nom?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q),
      );
    }

    if (filterCategorie !== "all") {
      result = result.filter((p) => p.categorie === filterCategorie);
    }

    if (filterStock !== "all") {
      result = result.filter((p) => {
        const stock = p.quantite_stock || 0;
        if (filterStock === "out") return stock <= 0;
        if (filterStock === "low") return stock > 0 && stock <= 10;
        if (filterStock === "ok") return stock > 10;
        return true;
      });
    }

    setFilteredProducts(result);
    setPage(1);
  }, [searchTerm, filterCategorie, filterStock, produits]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleDeleteClick = (produit) => {
    setProductToDelete(produit);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;
    setDeleting(true);
    try {
      await adminService.deleteProduit(productToDelete.id);
      setSnackbar({
        open: true,
        message: `Produit "${productToDelete.nom}" supprimé`,
        severity: "success",
      });
      fetchProduits();
    } catch {
      setSnackbar({
        open: true,
        message: "Erreur lors de la suppression",
        severity: "error",
      });
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
      setProductToDelete(null);
    }
  };

  // Vue : ouvre le modal au lieu de naviguer
  const handleViewClick = (produit) => {
    setProductToView(produit);
    setDetailDialogOpen(true);
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "XOF",
      minimumFractionDigits: 0,
    }).format(price || 0);

  const paginated = filteredProducts.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage,
  );
  const totalPages = Math.ceil(filteredProducts.length / rowsPerPage);

  const stats = {
    total: produits.length,
    outOfStock: produits.filter((p) => p.quantite_stock <= 0).length,
    lowStock: produits.filter(
      (p) => p.quantite_stock > 0 && p.quantite_stock <= 10,
    ).length,
    inStock: produits.filter((p) => p.quantite_stock > 10).length,
  };

  if (authLoading) return null;
  if (!isAdmin) return null;

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: C.bg }}>
      <Sidebar
        open={sidebarOpen}
        navigate={navigate}
        location={location}
        user={user}
        onLogout={handleLogout}
      />

      <Box
        sx={{
          flex: 1,
          ml: {
            xs: `${SIDEBAR_COLLAPSED}px`,
            md: sidebarOpen ? `${SIDEBAR_W}px` : `${SIDEBAR_COLLAPSED}px`,
          },
          transition: "margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
        }}
      >
        <TopBar
          open={sidebarOpen}
          onToggle={() => setSidebarOpen((v) => !v)}
          currentTime={currentTime}
          onRefresh={fetchProduits}
          title="Produits"
        />

        <Box
          sx={{
            flex: 1,
            px: { xs: 2, sm: 3, md: 4 },
            py: { xs: 2.5, md: 3.5 },
            maxWidth: 1280,
            width: "100%",
            mx: "auto",
          }}
        >
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
              mb: 3,
              animation: `${fadeSlideUp} 0.4s ease both`,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2.5,
                  background: `linear-gradient(135deg, ${C.violet}, ${C.indigo})`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: `0 4px 12px ${alpha(C.violet, 0.3)}`,
                }}
              >
                <Storefront sx={{ color: "#fff", fontSize: 22 }} />
              </Box>
              <Box>
                <Typography
                  sx={{
                    fontWeight: 700,
                    color: C.text,
                    fontSize: "1.25rem",
                    letterSpacing: "-0.03em",
                    lineHeight: 1.2,
                  }}
                >
                  Produits
                </Typography>
                <Typography
                  sx={{ color: C.muted, fontSize: "0.8rem", mt: 0.25 }}
                >
                  {produits.length} produit{produits.length > 1 ? "s" : ""}
                </Typography>
              </Box>
            </Box>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => navigate("/admin/produits/nouveau")}
              sx={{
                bgcolor: C.violet,
                borderRadius: 2.5,
                textTransform: "none",
                fontWeight: 600,
                px: 2.5,
                py: 1.1,
                boxShadow: `0 4px 12px ${alpha(C.violet, 0.3)}`,
                "&:hover": {
                  bgcolor: "#7C3AED",
                  boxShadow: `0 6px 16px ${alpha(C.violet, 0.4)}`,
                },
              }}
            >
              Ajouter un produit
            </Button>
          </Box>

          {/* Stats */}
          <Grid
            container
            spacing={2}
            sx={{ mb: 3, animation: `${fadeSlideUp} 0.4s ease 0.05s both` }}
          >
            {[
              {
                label: "Total",
                value: stats.total,
                color: C.indigo,
                icon: <Inventory />,
              },
              {
                label: "En stock",
                value: stats.inStock,
                color: C.success,
                icon: <CheckCircle />,
              },
              {
                label: "Stock faible",
                value: stats.lowStock,
                color: C.warning,
                icon: <Warning />,
              },
              {
                label: "Rupture",
                value: stats.outOfStock,
                color: C.danger,
                icon: <ErrorOutlined />,
              },
            ].map((stat) => (
              <Grid item xs={6} sm={3} key={stat.label}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3.5,
                    border: `1px solid ${C.border}`,
                    boxShadow: C.shadow,
                    transition: "all 0.25s",
                    "&:hover": {
                      transform: "translateY(-3px)",
                      boxShadow: C.shadowMd,
                    },
                  }}
                >
                  <CardContent sx={{ py: 2, "&:last-child": { pb: 2 } }}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Box>
                        <Typography
                          sx={{
                            color: C.subtle,
                            fontSize: "0.72rem",
                            fontWeight: 600,
                            textTransform: "uppercase",
                            letterSpacing: "0.04em",
                          }}
                        >
                          {stat.label}
                        </Typography>
                        <Typography
                          sx={{
                            fontWeight: 700,
                            color: C.text,
                            fontSize: "1.4rem",
                            mt: 0.3,
                          }}
                        >
                          {stat.value}
                        </Typography>
                      </Box>
                      <Avatar
                        sx={{
                          bgcolor: alpha(stat.color, 0.1),
                          color: stat.color,
                          width: 40,
                          height: 40,
                        }}
                      >
                        {stat.icon}
                      </Avatar>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Filters */}
          <Paper
            elevation={0}
            sx={{
              p: 2,
              mb: 2.5,
              borderRadius: 3.5,
              border: `1px solid ${C.border}`,
              display: "flex",
              gap: 1.5,
              alignItems: "center",
              flexWrap: "wrap",
              boxShadow: C.shadow,
              animation: `${fadeSlideUp} 0.4s ease 0.1s both`,
            }}
          >
            <TextField
              size="small"
              placeholder="Rechercher un produit..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{
                flex: 1,
                minWidth: 220,
                maxWidth: 360,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2.5,
                  bgcolor: C.surfaceAlt,
                  "& fieldset": { borderColor: C.border },
                  "&:hover fieldset": { borderColor: C.violet },
                  "&.Mui-focused fieldset": { borderColor: C.violet },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: C.subtle, fontSize: 20 }} />
                  </InputAdornment>
                ),
                endAdornment: searchTerm ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchTerm("")}>
                      <Clear sx={{ fontSize: 18, color: C.subtle }} />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
            />
            <TextField
              select
              size="small"
              label="Catégorie"
              value={filterCategorie}
              onChange={(e) => setFilterCategorie(e.target.value)}
              sx={{
                minWidth: 150,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2.5,
                  bgcolor: C.surfaceAlt,
                },
              }}
            >
              <MenuItem value="all">Toutes</MenuItem>
              {categories.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {getCategorieLabel(cat)}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              size="small"
              label="Statut du stock"
              value={filterStock}
              onChange={(e) => setFilterStock(e.target.value)}
              sx={{
                minWidth: 160,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2.5,
                  bgcolor: C.surfaceAlt,
                },
              }}
            >
              <MenuItem value="all">Tous</MenuItem>
              <MenuItem value="ok">En stock</MenuItem>
              <MenuItem value="low">Stock faible</MenuItem>
              <MenuItem value="out">Rupture</MenuItem>
            </TextField>
            <Tooltip title="Actualiser" arrow>
              <IconButton
                onClick={fetchProduits}
                sx={{
                  color: C.muted,
                  bgcolor: C.surfaceAlt,
                  borderRadius: 2,
                  width: 40,
                  height: 40,
                  "&:hover": {
                    bgcolor: alpha(C.violet, 0.12),
                    color: C.violet,
                  },
                }}
              >
                <Refresh sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
            <Box sx={{ flex: 1 }} />
            <Typography sx={{ color: C.subtle, fontSize: "0.8rem" }}>
              {filteredProducts.length} résultat
              {filteredProducts.length > 1 ? "s" : ""}
            </Typography>
          </Paper>

          {/* Content */}
          {loading ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: 320,
                animation: `${fadeSlideUp} 0.4s ease both`,
              }}
            >
              <CircularProgress sx={{ color: C.violet }} />
            </Box>
          ) : error ? (
            <Alert
              severity="error"
              sx={{
                borderRadius: 3,
                animation: `${fadeSlideUp} 0.4s ease both`,
              }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={fetchProduits}
                  startIcon={<Refresh />}
                >
                  Réessayer
                </Button>
              }
            >
              {error}
            </Alert>
          ) : (
            <Paper
              elevation={0}
              sx={{
                borderRadius: 3.5,
                border: `1px solid ${C.border}`,
                overflow: "hidden",
                boxShadow: C.shadow,
                animation: `${fadeSlideUp} 0.4s ease 0.15s both`,
              }}
            >
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: C.surfaceAlt }}>
                      {[
                        "Produit",
                        "Catégorie",
                        "Prix",
                        "Stock",
                        "Statut",
                        "Actions",
                      ].map((h, i) => (
                        <TableCell
                          key={h}
                          align={
                            i === 2 || i === 3 || i === 4
                              ? "center"
                              : i === 5
                                ? "right"
                                : "left"
                          }
                          sx={{
                            fontWeight: 650,
                            color: C.textSec,
                            fontSize: "0.78rem",
                            py: 1.5,
                          }}
                        >
                          {h}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginated.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                          <Box
                            sx={{
                              width: 56,
                              height: 56,
                              borderRadius: "50%",
                              bgcolor: C.surfaceAlt,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              mx: "auto",
                              mb: 1.75,
                            }}
                          >
                            <ShoppingBag
                              sx={{ fontSize: 24, color: C.subtle }}
                            />
                          </Box>
                          <Typography
                            sx={{ color: C.textSec, fontWeight: 600, mb: 0.5 }}
                          >
                            Aucun produit trouvé
                          </Typography>
                          <Typography
                            sx={{ color: C.subtle, fontSize: "0.85rem" }}
                          >
                            {searchTerm ||
                            filterCategorie !== "all" ||
                            filterStock !== "all"
                              ? "Aucun résultat pour ces critères"
                              : "Ajoutez votre premier produit"}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginated.map((produit, idx) => {
                        const stockStatus = getStockStatus(
                          produit.quantite_stock,
                          produit.est_disponible,
                        );
                        const imageUrl =
                          produit.image_url ||
                          (produit.image_principale
                            ? `${import.meta.env.VITE_MEDIA_URL}${produit.image_principale}`
                            : null);

                        return (
                          <TableRow
                            key={produit.id}
                            sx={{
                              animation: `${fadeSlideUp} 0.35s ease ${idx * 40}ms both`,
                              transition: "background 0.15s",
                              "&:hover": { bgcolor: alpha(C.violet, 0.025) },
                            }}
                          >
                            <TableCell>
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1.5,
                                }}
                              >
                                <Avatar
                                  variant="rounded"
                                  sx={{
                                    width: 48,
                                    height: 48,
                                    bgcolor: C.surfaceAlt,
                                    borderRadius: 2,
                                  }}
                                  src={imageUrl || undefined}
                                >
                                  {!imageUrl && (
                                    <Image sx={{ color: C.subtle }} />
                                  )}
                                </Avatar>
                                <Box sx={{ minWidth: 0 }}>
                                  <Box
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 0.8,
                                    }}
                                  >
                                    <Typography
                                      sx={{
                                        fontWeight: 600,
                                        color: C.text,
                                        fontSize: "0.9rem",
                                      }}
                                    >
                                      {produit.nom}
                                    </Typography>
                                    {produit.est_en_promotion && (
                                      <Chip
                                        icon={
                                          <LocalOffer
                                            sx={{
                                              fontSize: 12,
                                              color: "#fff !important",
                                            }}
                                          />
                                        }
                                        label="Promo"
                                        size="small"
                                        sx={{
                                          height: 20,
                                          fontSize: "0.65rem",
                                          fontWeight: 700,
                                          bgcolor: C.danger,
                                          color: "#fff",
                                          borderRadius: 1,
                                        }}
                                      />
                                    )}
                                  </Box>
                                  <Typography
                                    sx={{
                                      color: C.subtle,
                                      fontSize: "0.75rem",
                                      mt: 0.2,
                                    }}
                                  >
                                    {produit.description?.substring(0, 45)}
                                    {produit.description?.length > 45
                                      ? "…"
                                      : ""}
                                  </Typography>
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={getCategorieLabel(produit.categorie)}
                                size="small"
                                sx={{
                                  height: 24,
                                  fontWeight: 600,
                                  fontSize: "0.72rem",
                                  borderRadius: 1.5,
                                  bgcolor: alpha(
                                    getCategorieColor(produit.categorie),
                                    0.12,
                                  ),
                                  color: getCategorieColor(produit.categorie),
                                }}
                              />
                            </TableCell>
                            <TableCell align="center">
                              <Typography
                                sx={{
                                  fontWeight: 700,
                                  fontSize: "0.9rem",
                                  color: produit.est_en_promotion
                                    ? C.danger
                                    : C.text,
                                }}
                              >
                                {formatPrice(
                                  produit.prix_actuel || produit.prix,
                                )}
                              </Typography>
                              {produit.est_en_promotion && (
                                <Typography
                                  sx={{
                                    color: C.subtle,
                                    fontSize: "0.75rem",
                                    textDecoration: "line-through",
                                  }}
                                >
                                  {formatPrice(produit.prix)}
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                label={produit.quantite_stock}
                                size="small"
                                sx={{
                                  height: 26,
                                  fontWeight: 700,
                                  minWidth: 40,
                                  fontSize: "0.8rem",
                                  borderRadius: 1.5,
                                  bgcolor: stockStatus.bgcolor,
                                  color: stockStatus.color,
                                }}
                              />
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                label={stockStatus.label}
                                size="small"
                                icon={stockStatus.icon}
                                sx={{
                                  height: 26,
                                  fontWeight: 600,
                                  fontSize: "0.72rem",
                                  borderRadius: 1.5,
                                  bgcolor: stockStatus.bgcolor,
                                  color: stockStatus.color,
                                  "& .MuiChip-icon": {
                                    color: stockStatus.color,
                                  },
                                }}
                              />
                            </TableCell>
                            <TableCell align="right">
                              <Tooltip title="Voir détails" arrow>
                                <IconButton
                                  size="small"
                                  onClick={() => handleViewClick(produit)}
                                  sx={{
                                    color: C.muted,
                                    "&:hover": {
                                      color: C.indigo,
                                      bgcolor: alpha(C.indigo, 0.08),
                                    },
                                  }}
                                >
                                  <Visibility fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Modifier" arrow>
                                <IconButton
                                  size="small"
                                  onClick={() =>
                                    navigate(
                                      `/admin/produits/${produit.id}/edit`,
                                    )
                                  }
                                  sx={{
                                    color: C.muted,
                                    "&:hover": {
                                      color: C.violet,
                                      bgcolor: alpha(C.violet, 0.08),
                                    },
                                  }}
                                >
                                  <Edit fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Supprimer" arrow>
                                <IconButton
                                  size="small"
                                  onClick={() => handleDeleteClick(produit)}
                                  sx={{
                                    color: C.danger,
                                    "&:hover": {
                                      bgcolor: alpha(C.danger, 0.08),
                                    },
                                  }}
                                >
                                  <Delete fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {filteredProducts.length > 0 && (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    p: 2,
                    borderTop: `1px solid ${C.borderLight}`,
                    flexWrap: "wrap",
                    gap: 2,
                  }}
                >
                  <Typography sx={{ color: C.subtle, fontSize: "0.8rem" }}>
                    {(page - 1) * rowsPerPage + 1}–
                    {Math.min(page * rowsPerPage, filteredProducts.length)} sur{" "}
                    {filteredProducts.length}
                  </Typography>
                  <Pagination
                    count={totalPages}
                    page={page}
                    onChange={(e, v) => setPage(v)}
                    size="small"
                    sx={{
                      "& .MuiPaginationItem-root": {
                        borderRadius: 1.5,
                        fontWeight: 500,
                        "&.Mui-selected": {
                          bgcolor: C.violet,
                          color: "#fff",
                          "&:hover": { bgcolor: "#7C3AED" },
                        },
                      },
                    }}
                  />
                </Box>
              )}
            </Paper>
          )}
        </Box>
      </Box>

      {/* Modal détails produit */}
      <ProduitDetailsDialog
        open={detailDialogOpen}
        produit={productToView}
        onClose={() => {
          setDetailDialogOpen(false);
          setProductToView(null);
        }}
      />

      {/* Delete dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        PaperProps={{ sx: { borderRadius: 3.5, p: 0.5 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: C.text }}>
          Confirmer la suppression
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: C.textSec }}>
            Supprimer le produit <strong>"{productToDelete?.nom}"</strong> ?
            <br />
            Cette action est irréversible.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            sx={{ textTransform: "none", color: C.muted }}
          >
            Annuler
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            variant="contained"
            disabled={deleting}
            sx={{
              bgcolor: C.danger,
              textTransform: "none",
              borderRadius: 2,
              boxShadow: "none",
              "&:hover": { bgcolor: "#B91C1C", boxShadow: "none" },
            }}
          >
            {deleting ? (
              <CircularProgress size={18} color="inherit" />
            ) : (
              "Supprimer"
            )}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={snackbar.severity}
          sx={{ borderRadius: 2.5 }}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ProduitsList;
