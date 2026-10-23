import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import {
  Box, Typography, Grid, TextField, Button, MenuItem, Alert,
  CircularProgress, Divider, IconButton, InputAdornment,
  FormControlLabel, Switch, LinearProgress, Stack, Avatar,
  Paper, alpha, keyframes, List, ListItemButton, ListItemIcon,
  ListItemText, Badge, Tooltip,
} from "@mui/material";
import {
  CloudUpload, Delete, Save, Cancel, CheckCircle, VideoLibrary,
  AttachMoney, CalendarToday, Link as LinkIcon, PlayArrow, Replay,
  Schedule, AccessTime, Menu as MenuIcon, ChevronLeft, Notifications,
  ExitToApp, Spa, ReceiptLong, Storefront, Event, Dashboard as DashboardIcon,
} from "@mui/icons-material";
import { adminService } from "../../../services/adminService";

/* ═══════════════════════════════════════════════════════════════
   PALETTE — élégante & sophistiquée (identique au Dashboard)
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
  { label: "Relooking", icon: <Spa />, path: "/admin/inscriptions-relooking", color: C.pink },
  { label: "Commandes", icon: <ReceiptLong />, path: "/admin/commandes", color: C.amber },
  { label: "Produits", icon: <Storefront />, path: "/admin/produits", color: C.violet },
  { label: "Événements", icon: <Event />, path: "/admin/evenements", color: C.blue },
  { label: "Formations", icon: <VideoLibrary />, path: "/admin/formations", color: C.emerald },
];

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 2.5,
    bgcolor: C.surface,
    "& fieldset": { borderColor: C.border },
    "&:hover fieldset": { borderColor: C.emerald },
    "&.Mui-focused fieldset": { borderColor: C.emerald },
  },
};

const statuts = [
  { value: "PROGRAMME", label: "Programmé", icon: <Schedule sx={{ color: C.blue, fontSize: 18 }} /> },
  { value: "LIVE", label: "En direct", icon: <PlayArrow sx={{ color: "#EF4444", fontSize: 18 }} /> },
  { value: "REPLAY", label: "Replay disponible", icon: <Replay sx={{ color: C.amber, fontSize: 18 }} /> },
  { value: "TERMINE", label: "Terminé", icon: <CheckCircle sx={{ color: C.emerald, fontSize: 18 }} /> },
];

/* ── Sidebar ── */
const Sidebar = ({ open, navigate, location, user, onLogout }) => {
  const isActive = (item) => {
    if (item.exact) return location.pathname === item.path || location.pathname === "/admin/";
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
                    primaryTypographyProps={{
                      fontSize: "0.875rem",
                      fontWeight: active ? 600 : 500,
                      letterSpacing: "-0.01em",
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
          <Box sx={{ flex: 1, minWidth: 0, animation: `${fadeSlideRight} 0.3s ease` }}>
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

/* ── TopBar ── */
const TopBar = ({ open, onToggle, currentTime, title }) => {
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
          {open ? <ChevronLeft sx={{ fontSize: 20 }} /> : <MenuIcon sx={{ fontSize: 20 }} />}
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
            {currentTime.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
          </Typography>
        </Box>

        <Tooltip title="Notifications" arrow>
          <IconButton
            size="small"
            sx={{
              color: C.textSec,
              bgcolor: C.surfaceAlt,
              borderRadius: 2,
              width: 36,
              height: 36,
              "&:hover": { bgcolor: alpha(C.emerald, 0.12), color: C.emerald },
            }}
          >
            <Badge
              variant="dot"
              sx={{ "& .MuiBadge-badge": { bgcolor: C.rose, top: 2, right: 2 } }}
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
   MAIN — NouvelleFormation
═══════════════════════════════════════════════════════════════ */
const NouvelleFormation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, logout, loading: authLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [formData, setFormData] = useState({
    titre: "",
    description: "",
    description_detail: "",
    prix: "",
    duree: "",
    statut: "PROGRAMME",
    date_live: "",
    video_url: "",
    replay_url: "",
    est_actif: true,
    ordre: 0,
  });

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

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setError(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError({ general: "Le fichier doit être une image" });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError({ general: "L'image ne doit pas dépasser 5 Mo" });
      return;
    }
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
    setError(null);
  };

  const removeImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImage(null);
    setImagePreview(null);
    const input = document.getElementById("image-formation");
    if (input) input.value = "";
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.titre.trim()) errors.titre = "Le titre est requis";
    if (!formData.description.trim())
      errors.description = "La description est requise";
    if (!formData.prix || parseFloat(formData.prix) <= 0)
      errors.prix = "Le prix doit être supérieur à 0";
    if (!formData.duree.trim()) errors.duree = "La durée est requise";
    if (!image) errors.image = "L'image est obligatoire";
    if (
      (formData.statut === "LIVE" || formData.statut === "PROGRAMME") &&
      !formData.date_live
    ) {
      errors.date_live = "La date du live est requise";
    }
    if (formData.statut === "REPLAY" && !formData.replay_url) {
      errors.replay_url = "L'URL du replay est requise";
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setError(errors);
      return;
    }

    setSubmitting(true);
    setError(null);
    setUploadProgress(0);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("titre", formData.titre);
      formDataToSend.append("description", formData.description);
      if (formData.description_detail) {
        formDataToSend.append("description_detail", formData.description_detail);
      }
      formDataToSend.append("prix", formData.prix);
      formDataToSend.append("duree", formData.duree);
      formDataToSend.append("statut", formData.statut);
      if (formData.date_live) formDataToSend.append("date_live", formData.date_live);
      if (formData.video_url) formDataToSend.append("video_url", formData.video_url);
      if (formData.replay_url)
        formDataToSend.append("replay_url", formData.replay_url);
      formDataToSend.append("est_actif", formData.est_actif ? "true" : "false");
      formDataToSend.append("ordre", formData.ordre.toString());
      if (image) formDataToSend.append("image", image);

      await adminService.createFormationWithImage(formDataToSend, (progress) =>
        setUploadProgress(progress)
      );

      setSuccess(true);
      if (imagePreview) URL.revokeObjectURL(imagePreview);
      setTimeout(() => navigate("/admin/formations"), 2000);
    } catch (err) {
      if (err.response?.data) {
        const backendErrors = err.response.data;
        if (typeof backendErrors === "object") {
          const messages = Object.entries(backendErrors)
            .map(
              ([field, msgs]) =>
                `${field}: ${Array.isArray(msgs) ? msgs.join(", ") : msgs}`
            )
            .join("\n");
          setError({ general: `Erreur de validation :\n${messages}` });
        } else {
          setError({
            general:
              backendErrors.error ||
              backendErrors.message ||
              "Erreur serveur",
          });
        }
      } else {
        setError({
          general: err.message || "Erreur de connexion au serveur",
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) return null;
  if (!isAdmin) return null;

  if (success) {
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
            alignItems: "center",
            justifyContent: "center",
            p: 3,
          }}
        >
          <Paper
            elevation={0}
            sx={{
              p: 6,
              textAlign: "center",
              borderRadius: 4,
              border: `1px solid ${C.border}`,
              boxShadow: C.shadowLg,
              maxWidth: 480,
              animation: `${fadeSlideUp} 0.5s ease both`,
            }}
          >
            <Avatar
              sx={{
                width: 72,
                height: 72,
                bgcolor: alpha(C.success, 0.12),
                color: C.success,
                mx: "auto",
                mb: 2.5,
              }}
            >
              <CheckCircle sx={{ fontSize: 40 }} />
            </Avatar>
            <Typography
              sx={{ fontWeight: 700, color: C.text, fontSize: "1.3rem", mb: 1 }}
            >
              Formation créée avec succès
            </Typography>
            <Typography sx={{ color: C.muted, mb: 3.5, fontSize: "0.9rem" }}>
              La formation a été ajoutée à votre catalogue.
            </Typography>
            <Stack
              direction="row"
              spacing={1.5}
              justifyContent="center"
              flexWrap="wrap"
              useFlexGap
            >
              <Button
                variant="contained"
                onClick={() => navigate("/admin/formations")}
                sx={{
                  bgcolor: C.emerald,
                  textTransform: "none",
                  borderRadius: 2.5,
                  px: 3,
                  fontWeight: 600,
                  "&:hover": { bgcolor: "#059669" },
                }}
              >
                Voir les formations
              </Button>
              <Button
                variant="outlined"
                onClick={() => window.location.reload()}
                sx={{
                  borderColor: C.border,
                  color: C.textSec,
                  textTransform: "none",
                  borderRadius: 2.5,
                  px: 3,
                  fontWeight: 600,
                  "&:hover": { borderColor: C.emerald, color: C.emerald },
                }}
              >
                Ajouter une autre
              </Button>
            </Stack>
          </Paper>
        </Box>
      </Box>
    );
  }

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
          title="Nouvelle formation"
        />

        <Box
          sx={{
            flex: 1,
            px: { xs: 2, sm: 3, md: 4 },
            py: { xs: 2.5, md: 3.5 },
            maxWidth: 960,
            width: "100%",
            mx: "auto",
          }}
        >
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              mb: 3,
              animation: `${fadeSlideUp} 0.4s ease both`,
            }}
          >
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2.5,
                background: `linear-gradient(135deg, ${C.emerald}, ${C.blue})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: `0 4px 12px ${alpha(C.emerald, 0.3)}`,
              }}
            >
              <VideoLibrary sx={{ color: "#fff", fontSize: 22 }} />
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
                Nouvelle formation
              </Typography>
              <Typography sx={{ color: C.muted, fontSize: "0.8rem", mt: 0.25 }}>
                Remplissez les informations ci-dessous
              </Typography>
            </Box>
          </Box>

          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, md: 4 },
              borderRadius: 3.5,
              border: `1px solid ${C.border}`,
              boxShadow: C.shadow,
              animation: `${fadeSlideUp} 0.4s ease 0.08s both`,
            }}
          >
            {error?.general && (
              <Alert
                severity="error"
                sx={{ mb: 3, borderRadius: 2.5, whiteSpace: "pre-wrap" }}
                onClose={() => setError(null)}
              >
                {error.general}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <Grid container spacing={2.5}>
                {/* Image */}
                <Grid item xs={12} md={5}>
                  <Typography
                    sx={{
                      fontWeight: 650,
                      color: C.text,
                      fontSize: "0.85rem",
                      mb: 1,
                    }}
                  >
                    Image de couverture{" "}
                    <span style={{ color: C.danger }}>*</span>
                  </Typography>
                  <Box
                    onClick={() =>
                      document.getElementById("image-formation")?.click()
                    }
                    sx={{
                      border: `2px dashed ${error?.image ? C.danger : C.border}`,
                      borderRadius: 3,
                      p: 2.5,
                      minHeight: 220,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexDirection: "column",
                      cursor: "pointer",
                      bgcolor: C.surfaceAlt,
                      transition: "all 0.25s",
                      "&:hover": {
                        borderColor: C.emerald,
                        bgcolor: alpha(C.emerald, 0.02),
                      },
                    }}
                  >
                    {imagePreview ? (
                      <Box
                        sx={{
                          position: "relative",
                          width: "100%",
                          textAlign: "center",
                        }}
                      >
                        <Box
                          component="img"
                          src={imagePreview}
                          alt="Aperçu"
                          sx={{
                            maxWidth: "100%",
                            maxHeight: 180,
                            objectFit: "contain",
                            borderRadius: 2,
                          }}
                        />
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeImage();
                          }}
                          sx={{
                            position: "absolute",
                            top: 4,
                            right: 4,
                            bgcolor: "rgba(15,23,42,0.7)",
                            color: "#fff",
                            "&:hover": { bgcolor: "rgba(15,23,42,0.9)" },
                          }}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                        <Typography
                          sx={{
                            display: "block",
                            mt: 1,
                            color: C.success,
                            fontSize: "0.75rem",
                            fontWeight: 500,
                          }}
                        >
                          {image.name} ({(image.size / 1024).toFixed(0)} Ko)
                        </Typography>
                      </Box>
                    ) : (
                      <>
                        <CloudUpload
                          sx={{ fontSize: 42, color: C.subtle, mb: 1 }}
                        />
                        <Typography
                          sx={{
                            color: C.textSec,
                            fontSize: "0.875rem",
                            fontWeight: 500,
                          }}
                        >
                          Cliquez pour ajouter une image
                        </Typography>
                        <Typography
                          sx={{ color: C.subtle, fontSize: "0.75rem", mt: 0.5 }}
                        >
                          JPG, PNG, WEBP — max 5 Mo
                        </Typography>
                        {error?.image && (
                          <Typography
                            sx={{
                              color: C.danger,
                              fontSize: "0.75rem",
                              mt: 1,
                            }}
                          >
                            {error.image}
                          </Typography>
                        )}
                      </>
                    )}
                    <input
                      id="image-formation"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      style={{ display: "none" }}
                    />
                  </Box>
                </Grid>

                {/* Statut + Date + Ordre */}
                <Grid item xs={12} md={7}>
                  <Stack spacing={2.5}>
                    <TextField
                      fullWidth
                      select
                      label="Statut *"
                      name="statut"
                      value={formData.statut}
                      onChange={handleChange}
                      size="small"
                      sx={fieldSx}
                    >
                      {statuts.map((s) => (
                        <MenuItem key={s.value} value={s.value}>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            {s.icon}
                            <span>{s.label}</span>
                          </Stack>
                        </MenuItem>
                      ))}
                    </TextField>

                    {(formData.statut === "LIVE" ||
                      formData.statut === "PROGRAMME") && (
                      <TextField
                        fullWidth
                        type="datetime-local"
                        label="Date du live"
                        name="date_live"
                        value={formData.date_live}
                        onChange={handleChange}
                        error={!!error?.date_live}
                        helperText={error?.date_live}
                        size="small"
                        InputLabelProps={{ shrink: true }}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <CalendarToday
                                sx={{ color: C.subtle, fontSize: 18 }}
                              />
                            </InputAdornment>
                          ),
                        }}
                        sx={fieldSx}
                      />
                    )}

                    <TextField
                      fullWidth
                      type="number"
                      label="Ordre d'affichage"
                      name="ordre"
                      value={formData.ordre}
                      onChange={handleChange}
                      size="small"
                      sx={fieldSx}
                    />
                  </Stack>
                </Grid>

                {/* Titre */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Titre de la formation *"
                    name="titre"
                    value={formData.titre}
                    onChange={handleChange}
                    error={!!error?.titre}
                    helperText={error?.titre}
                    size="small"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <VideoLibrary
                            sx={{ color: C.subtle, fontSize: 18 }}
                          />
                        </InputAdornment>
                      ),
                    }}
                    sx={fieldSx}
                  />
                </Grid>

                {/* Description */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description courte *"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    error={!!error?.description}
                    helperText={error?.description}
                    multiline
                    rows={3}
                    size="small"
                    sx={fieldSx}
                  />
                </Grid>

                {/* Description détaillée */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description détaillée"
                    name="description_detail"
                    value={formData.description_detail}
                    onChange={handleChange}
                    multiline
                    rows={4}
                    placeholder="Programme, objectifs, contenu..."
                    size="small"
                    sx={fieldSx}
                  />
                </Grid>

                {/* Prix & Durée */}
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Prix (CFA) *"
                    name="prix"
                    type="number"
                    value={formData.prix}
                    onChange={handleChange}
                    error={!!error?.prix}
                    helperText={error?.prix}
                    size="small"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <AttachMoney
                            sx={{ color: C.subtle, fontSize: 18 }}
                          />
                        </InputAdornment>
                      ),
                    }}
                    sx={fieldSx}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Durée *"
                    name="duree"
                    value={formData.duree}
                    onChange={handleChange}
                    error={!!error?.duree}
                    helperText={error?.duree}
                    placeholder="ex: 2h30, 1 jour..."
                    size="small"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Schedule sx={{ color: C.subtle, fontSize: 18 }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={fieldSx}
                  />
                </Grid>

                {/* URL Vidéo */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="URL de la vidéo (Vimeo / YouTube)"
                    name="video_url"
                    value={formData.video_url}
                    onChange={handleChange}
                    placeholder="https://vimeo.com/... ou https://youtube.com/..."
                    size="small"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LinkIcon sx={{ color: C.subtle, fontSize: 18 }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={fieldSx}
                  />
                </Grid>

                {/* URL Replay */}
                {(formData.statut === "REPLAY" ||
                  formData.statut === "TERMINE") && (
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="URL du replay *"
                      name="replay_url"
                      value={formData.replay_url}
                      onChange={handleChange}
                      error={!!error?.replay_url}
                      helperText={error?.replay_url}
                      placeholder="https://vimeo.com/... ou https://youtube.com/..."
                      size="small"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Replay sx={{ color: C.subtle, fontSize: 18 }} />
                          </InputAdornment>
                        ),
                      }}
                      sx={fieldSx}
                    />
                  </Grid>
                )}

                {/* Actif */}
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        name="est_actif"
                        checked={formData.est_actif}
                        onChange={handleChange}
                        sx={{
                          "& .MuiSwitch-switchBase.Mui-checked": {
                            color: C.emerald,
                          },
                          "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                            { bgcolor: C.emerald },
                        }}
                      />
                    }
                    label={
                      <Typography
                        sx={{ fontSize: "0.9rem", color: C.textSec }}
                      >
                        Formation active (visible sur le site)
                      </Typography>
                    }
                  />
                </Grid>

                {/* Progress */}
                {submitting && (
                  <Grid item xs={12}>
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 2 }}
                    >
                      <LinearProgress
                        variant="determinate"
                        value={uploadProgress}
                        sx={{
                          flex: 1,
                          height: 6,
                          borderRadius: 3,
                          bgcolor: C.borderLight,
                          "& .MuiLinearProgress-bar": {
                            bgcolor: C.emerald,
                            borderRadius: 3,
                          },
                        }}
                      />
                      <Typography
                        sx={{
                          color: C.muted,
                          fontSize: "0.8rem",
                          minWidth: 40,
                        }}
                      >
                        {uploadProgress}%
                      </Typography>
                    </Box>
                  </Grid>
                )}

                {/* Buttons */}
                <Grid item xs={12}>
                  <Divider sx={{ my: 1 }} />
                  <Box
                    sx={{
                      display: "flex",
                      gap: 1.5,
                      justifyContent: "flex-end",
                      mt: 2,
                      flexWrap: "wrap",
                    }}
                  >
                    <Button
                      variant="outlined"
                      onClick={() => navigate("/admin/formations")}
                      startIcon={<Cancel />}
                      disabled={submitting}
                      sx={{
                        borderColor: C.border,
                        color: C.muted,
                        textTransform: "none",
                        borderRadius: 2.5,
                        px: 2.5,
                        fontWeight: 600,
                        "&:hover": { borderColor: C.text, color: C.text },
                      }}
                    >
                      Annuler
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      startIcon={
                        submitting ? (
                          <CircularProgress
                            size={18}
                            sx={{ color: "#fff" }}
                          />
                        ) : (
                          <Save />
                        )
                      }
                      disabled={submitting || !image}
                      sx={{
                        bgcolor: C.emerald,
                        textTransform: "none",
                        borderRadius: 2.5,
                        px: 3,
                        minWidth: 180,
                        fontWeight: 600,
                        boxShadow: `0 4px 12px ${alpha(C.emerald, 0.3)}`,
                        "&:hover": { bgcolor: "#059669" },
                        "&.Mui-disabled": {
                          bgcolor: "#CBD5E1",
                          color: "#fff",
                        },
                      }}
                    >
                      {submitting ? "Création..." : "Créer la formation"}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </form>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default NouvelleFormation;
