// src/pages/admin/Produits/NouveauProduit.jsx
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import {
  Box, Typography, Grid, TextField, Button, MenuItem, Alert,
  CircularProgress, Divider, IconButton, InputAdornment,
  FormControlLabel, Switch, LinearProgress, Stack, Avatar, Paper,
  alpha, keyframes, List, ListItemButton, ListItemIcon, ListItemText,
  Badge, Tooltip, Chip,
} from "@mui/material";
import {
  CloudUpload, Delete, AddPhotoAlternate, Save, Cancel, CheckCircle,
  AccessTime, Menu as MenuIcon, ChevronLeft, Notifications, ExitToApp,
  Spa, ReceiptLong, Storefront, Event, VideoLibrary,
  Dashboard as DashboardIcon, Add, InfoOutlined,
} from "@mui/icons-material";
import { adminService } from "../../../services/adminService";

/* ── Design tokens ── */
const C = {
  sideBg: "#0B1220", sideBgGrad: "linear-gradient(180deg, #0B1220 0%, #111A2E 100%)",
  sideText: "#94A3B8", sideActive: "#A5B4FC", sideHover: "rgba(165,180,252,0.08)",
  bg: "#F6F8FC", surface: "#FFFFFF", surfaceAlt: "#F1F5F9",
  text: "#0F172A", textSec: "#475569", muted: "#64748B", subtle: "#94A3B8",
  border: "#E5EAF2", borderLight: "#F1F5F9",
  shadow: "0 1px 3px rgba(15,23,42,0.05), 0 1px 2px rgba(15,23,42,0.04)",
  shadowMd: "0 4px 14px rgba(15,23,42,0.07)", shadowLg: "0 14px 34px rgba(15,23,42,0.11)",
  indigo: "#6366F1", indigoDeep: "#4F46E5", indigoSoft: "#EEF2FF",
  pink: "#EC4899", amber: "#F59E0B", violet: "#8B5CF6", blue: "#3B82F6",
  emerald: "#10B981", rose: "#F43F5E", success: "#059669", warning: "#D97706",
  danger: "#DC2626",
};
const SIDEBAR_W = 268;
const SIDEBAR_COLLAPSED = 76;

const fadeSlideUp = keyframes`from { opacity:0; transform:translateY(16px);} to { opacity:1; transform:translateY(0);}`;
const fadeSlideRight = keyframes`from { opacity:0; transform:translateX(-10px);} to { opacity:1; transform:translateX(0);}`;
const pulseGlow = keyframes`0%,100%{box-shadow:0 0 0 0 rgba(99,102,241,0.35);}50%{box-shadow:0 0 0 8px rgba(99,102,241,0);}`;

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
    borderRadius: 2.5, bgcolor: C.surface,
    "& fieldset": { borderColor: C.border },
    "&:hover fieldset": { borderColor: C.violet },
    "&.Mui-focused fieldset": { borderColor: C.violet, borderWidth: 2 },
  },
};

/* ── Sidebar (identique ProduitsList) ── */
const Sidebar = ({ open, navigate, location, user, onLogout }) => {
  const isActive = (item) =>
    item.exact ? location.pathname === item.path || location.pathname === "/admin/"
                : location.pathname.startsWith(item.path);
  return (
    <Box sx={{
      position: "fixed", top: 0, left: 0, bottom: 0,
      width: open ? SIDEBAR_W : SIDEBAR_COLLAPSED,
      background: C.sideBgGrad, display: "flex", flexDirection: "column",
      zIndex: 1200, transition: "width 0.3s cubic-bezier(0.4,0,0.2,1)",
      overflow: "hidden", borderRight: "1px solid rgba(255,255,255,0.05)",
      "&::before": { content:'""', position:"absolute", top:-80, left:-80,
        width:220, height:220, borderRadius:"50%",
        background: alpha(C.indigo, 0.15), filter:"blur(60px)", pointerEvents:"none" },
    }}>
      <Box sx={{ height:72, display:"flex", alignItems:"center", px: open ? 2.5 : 0,
        justifyContent: open ? "flex-start" : "center", gap:1.5,
        borderBottom:"1px solid rgba(255,255,255,0.05)", flexShrink:0,
        position:"relative", zIndex:1 }}>
        <Box sx={{ width:38, height:38, borderRadius:2,
          background:`linear-gradient(135deg, ${C.indigo}, ${C.violet})`,
          display:"flex", alignItems:"center", justifyContent:"center",
          flexShrink:0, animation:`${pulseGlow} 3s ease-in-out infinite` }}>
          <Spa sx={{ fontSize:19, color:"#fff" }} />
        </Box>
        {open && (
          <Box sx={{ animation:`${fadeSlideRight} 0.3s ease` }}>
            <Typography sx={{ color:"#fff", fontWeight:800, fontSize:"1rem", letterSpacing:"-0.02em", lineHeight:1.1 }}>Admin Panel</Typography>
            <Typography sx={{ color: alpha("#fff", 0.45), fontSize:"0.65rem", letterSpacing:"0.1em", mt:0.2 }}>BOUTIQUE</Typography>
          </Box>
        )}
      </Box>
      <Box sx={{ flex:1, py:2.5, overflowY:"auto", overflowX:"hidden", position:"relative", zIndex:1 }}>
        {open && (
          <Typography sx={{ px:2.5, mb:1.25, fontSize:"0.65rem", fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase", color: alpha("#fff", 0.35) }}>
            Navigation
          </Typography>
        )}
        <List disablePadding sx={{ px:1.25 }}>
          {NAV.map((item, i) => {
            const active = isActive(item);
            return (
              <Tooltip key={item.path} title={!open ? item.label : ""} placement="right" arrow>
                <ListItemButton onClick={() => navigate(item.path)} sx={{
                  borderRadius:2, mb:0.5, py:1.15, px: open ? 1.5 : 1.25,
                  justifyContent: open ? "flex-start" : "center", minHeight:44,
                  bgcolor: active ? "rgba(165,180,252,0.12)" : "transparent",
                  color: active ? "#F1F5F9" : C.sideText,
                  transition:"all 0.2s ease",
                  animation:`${fadeSlideRight} 0.35s ease ${i*0.04}s both`,
                  position:"relative",
                  "&:hover": { bgcolor: active ? "rgba(165,180,252,0.16)" : C.sideHover, color:"#F1F5F9" },
                  ...(active && {
                    "&::before": { content:'""', position:"absolute",
                      left:0, top:"22%", bottom:"22%", width:3,
                      borderRadius:"0 4px 4px 0",
                      background:`linear-gradient(180deg, ${C.sideActive}, ${C.violet})` },
                  }),
                }}>
                  <ListItemIcon sx={{ minWidth: open ? 36 : 0, color:"inherit", justifyContent:"center" }}>
                    <Box sx={{ display:"flex", color: active ? item.color || C.sideActive : "inherit" }}>
                      {React.cloneElement(item.icon, { sx:{ fontSize:20 } })}
                    </Box>
                  </ListItemIcon>
                  {open && (
                    <ListItemText primary={item.label} primaryTypographyProps={{
                      fontSize:"0.875rem", fontWeight: active ? 600 : 500, letterSpacing:"-0.01em",
                    }} />
                  )}
                </ListItemButton>
              </Tooltip>
            );
          })}
        </List>
      </Box>
      <Box sx={{ borderTop:"1px solid rgba(255,255,255,0.05)", p: open ? 2 : 1.5,
        display:"flex", alignItems:"center", gap:1.25,
        justifyContent: open ? "flex-start" : "center",
        flexShrink:0, position:"relative", zIndex:1 }}>
        <Badge overlap="circular" anchorOrigin={{ vertical:"bottom", horizontal:"right" }} variant="dot"
          sx={{ "& .MuiBadge-badge": { bgcolor: C.emerald, boxShadow:`0 0 0 2px ${C.sideBg}` } }}>
          <Avatar sx={{ width:36, height:36, bgcolor: C.indigo, fontSize:"0.8rem", fontWeight:700 }}>
            {(user?.first_name?.[0] || user?.username?.[0] || "A").toUpperCase()}
          </Avatar>
        </Badge>
        {open && (
          <>
            <Box sx={{ flex:1, minWidth:0, animation:`${fadeSlideRight} 0.3s ease` }}>
              <Typography sx={{ color:"#E2E8F0", fontSize:"0.8rem", fontWeight:600, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                {user?.first_name || user?.username || "Admin"}
              </Typography>
              <Typography sx={{ color: C.sideText, fontSize:"0.68rem" }}>Administrateur</Typography>
            </Box>
            <Tooltip title="Déconnexion" arrow>
              <IconButton size="small" onClick={onLogout} sx={{ color: C.sideText, "&:hover": { color: C.rose, bgcolor:"rgba(244,63,94,0.1)" } }}>
                <ExitToApp sx={{ fontSize:18 }} />
              </IconButton>
            </Tooltip>
          </>
        )}
      </Box>
    </Box>
  );
};

/* ── TopBar ── */
const TopBar = ({ open, onToggle, currentTime, title, subtitle }) => (
  <Box sx={{
    height:72, display:"flex", alignItems:"center", justifyContent:"space-between",
    px:{ xs:2, md:3.5 }, bgcolor: alpha(C.surface, 0.85), backdropFilter:"blur(12px)",
    borderBottom:`1px solid ${C.border}`, position:"sticky", top:0, zIndex:100,
  }}>
    <Box sx={{ display:"flex", alignItems:"center", gap:1.5 }}>
      <IconButton onClick={onToggle} size="small" sx={{ color: C.textSec, bgcolor: C.surfaceAlt, borderRadius:2, width:38, height:38, "&:hover":{ bgcolor: C.border } }}>
        {open ? <ChevronLeft sx={{ fontSize:20 }} /> : <MenuIcon sx={{ fontSize:20 }} />}
      </IconButton>
      <Box>
        <Typography sx={{ fontWeight:700, fontSize:"1.05rem", color: C.text, letterSpacing:"-0.02em", lineHeight:1.2 }}>
          {title}
        </Typography>
        <Typography sx={{ color: C.muted, fontSize:"0.75rem", textTransform:"capitalize", display:{ xs:"none", sm:"block" } }}>
          {subtitle || currentTime.toLocaleDateString("fr-FR", { weekday:"long", day:"numeric", month:"long", year:"numeric" })}
        </Typography>
      </Box>
    </Box>
    <Box sx={{ display:"flex", alignItems:"center", gap:1 }}>
      <Box sx={{ display:{ xs:"none", md:"flex" }, alignItems:"center", gap:0.75, color: C.textSec, bgcolor: C.surfaceAlt, borderRadius:2, px:1.5, py:0.7 }}>
        <AccessTime sx={{ fontSize:14, color: C.indigo }} />
        <Typography sx={{ fontSize:"0.8rem", fontWeight:600, fontVariantNumeric:"tabular-nums" }}>
          {currentTime.toLocaleTimeString("fr-FR", { hour:"2-digit", minute:"2-digit" })}
        </Typography>
      </Box>
      <Tooltip title="Notifications" arrow>
        <IconButton size="small" sx={{ color: C.textSec, bgcolor: C.surfaceAlt, borderRadius:2, width:38, height:38, "&:hover":{ bgcolor: C.indigoSoft, color: C.indigo } }}>
          <Badge variant="dot" sx={{ "& .MuiBadge-badge": { bgcolor: C.rose, top:2, right:2 } }}>
            <Notifications sx={{ fontSize:18 }} />
          </Badge>
        </IconButton>
      </Tooltip>
    </Box>
  </Box>
);

/* ── Section header ── */
const SectionHeader = ({ number, title, subtitle }) => (
  <Box sx={{ display:"flex", alignItems:"center", gap:1.5, mb:2, mt:0.5 }}>
    <Box sx={{ width:28, height:28, borderRadius:1.5, bgcolor: alpha(C.violet, 0.12), color: C.violet,
      display:"flex", alignItems:"center", justifyContent:"center",
      fontSize:"0.8rem", fontWeight:800 }}>
      {number}
    </Box>
    <Box>
      <Typography sx={{ fontWeight:700, fontSize:"0.9rem", color: C.text, lineHeight:1.2 }}>{title}</Typography>
      {subtitle && <Typography sx={{ fontSize:"0.72rem", color: C.subtle, mt:0.2 }}>{subtitle}</Typography>}
    </Box>
  </Box>
);

/* ═══════════════════════════════════════════════════════════════
   MAIN
═══════════════════════════════════════════════════════════════ */
const NouveauProduit = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, logout, loading: authLoading } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [mainImage, setMainImage] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState(null);
  const [secondaryImages, setSecondaryImages] = useState([]);
  const [secondaryPreviews, setSecondaryPreviews] = useState([]);

  const [formData, setFormData] = useState({
    nom: "", description: "", prix: "", categorie: "", taille: "",
    quantite_stock: "", est_disponible: true, est_en_promotion: false, prix_promotion: "",
  });

  const categories = [
    { value: "robes", label: "Robes" },
    { value: "accessoires", label: "Accessoires" },
    { value: "chaussures", label: "Chaussures" },
    { value: "bijoux", label: "Bijoux" },
    { value: "sacs", label: "Sacs" },
    { value: "AUTRE", label: "Autre" },
  ];

  const getTaillesByCategorie = (cat) => ({
    robes: ["XS", "S", "M", "L", "XL", "XXL", "XXXL"],
    chaussures: ["35","36","37","38","39","40","41","42","43","44","45"],
    bijoux: ["Taille unique","S","M","L","XL"],
    sacs: ["Taille unique","Petit","Moyen","Grand","XL"],
    accessoires: ["Taille unique","S","M","L"],
    AUTRE: ["Taille unique"],
  }[cat] || ["Taille unique"]);
  const taillesDisponibles = getTaillesByCategorie(formData.categorie);

  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!authLoading && !isAdmin) navigate("/", { replace: true });
  }, [authLoading, isAdmin, navigate]);

  useEffect(() => {
    const handle = () => setSidebarOpen(window.innerWidth >= 900);
    handle(); window.addEventListener("resize", handle);
    return () => window.removeEventListener("resize", handle);
  }, []);

  const handleLogout = () => { logout(); navigate("/login"); };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
    setError(null);
  };

  const handleMainImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError({ general: "Le fichier doit être une image" });
    if (file.size > 5 * 1024 * 1024) return setError({ general: "L'image ne doit pas dépasser 5 Mo" });
    setMainImage(file);
    setMainImagePreview(URL.createObjectURL(file));
    setError(null);
  };

  const handleSecondaryImagesChange = (e) => {
    const files = Array.from(e.target.files).filter((f) => f.type.startsWith("image/") && f.size <= 5 * 1024 * 1024);
    if (secondaryImages.length + files.length > 4) {
      setError({ general: "Maximum 4 images secondaires" });
      return;
    }
    setSecondaryImages((p) => [...p, ...files]);
    setSecondaryPreviews((p) => [...p, ...files.map((f) => URL.createObjectURL(f))]);
    setError(null);
  };

  const removeMainImage = () => {
    if (mainImagePreview) URL.revokeObjectURL(mainImagePreview);
    setMainImage(null); setMainImagePreview(null);
    const input = document.getElementById("image-principale");
    if (input) input.value = "";
  };

  const removeSecondaryImage = (i) => {
    URL.revokeObjectURL(secondaryPreviews[i]);
    setSecondaryImages((p) => p.filter((_, idx) => idx !== i));
    setSecondaryPreviews((p) => p.filter((_, idx) => idx !== i));
  };

  const validateForm = () => {
    const e = {};
    if (!formData.nom.trim()) e.nom = "Le nom est requis";
    if (!formData.description.trim()) e.description = "La description est requise";
    if (!formData.prix || parseFloat(formData.prix) <= 0) e.prix = "Le prix doit être supérieur à 0";
    if (!formData.categorie) e.categorie = "La catégorie est requise";
    if (!formData.quantite_stock || parseInt(formData.quantite_stock) < 0) e.quantite_stock = "La quantité est requise";
    if (!mainImage) e.image = "L'image principale est obligatoire";
    if (formData.est_en_promotion) {
      if (!formData.prix_promotion || parseFloat(formData.prix_promotion) <= 0) e.prix_promotion = "Prix promo requis";
      else if (parseFloat(formData.prix_promotion) >= parseFloat(formData.prix)) e.prix_promotion = "Le prix promo doit être inférieur au prix normal";
    }
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) return setError(errors);

    setSubmitting(true); setError(null); setUploadProgress(0);
    try {
      const fd = new FormData();
      fd.append("nom", formData.nom);
      fd.append("description", formData.description);
      fd.append("prix", formData.prix);
      fd.append("categorie", formData.categorie);
      if (formData.taille) fd.append("taille", formData.taille);
      fd.append("quantite_stock", formData.quantite_stock);
      fd.append("est_disponible", formData.est_disponible ? "true" : "false");
      fd.append("est_en_promotion", formData.est_en_promotion ? "true" : "false");
      if (formData.est_en_promotion && formData.prix_promotion) fd.append("prix_promotion", formData.prix_promotion);
      if (mainImage) fd.append("image_principale", mainImage);
      secondaryImages.forEach((img) => fd.append("images_secondaires", img));

      await adminService.createProduitWithImages(fd, (p) => setUploadProgress(p));
      setSuccess(true);
      if (mainImagePreview) URL.revokeObjectURL(mainImagePreview);
      secondaryPreviews.forEach((u) => URL.revokeObjectURL(u));
      setTimeout(() => navigate("/admin/produits"), 2000);
    } catch (err) {
      if (err.response?.data) {
        const be = err.response.data;
        if (typeof be === "object") {
          const msg = Object.entries(be).map(([f, m]) => `${f}: ${Array.isArray(m) ? m.join(", ") : m}`).join("\n");
          setError({ general: `Erreur de validation :\n${msg}` });
        } else setError({ general: be.error || be.message || "Erreur serveur" });
      } else setError({ general: err.message || "Erreur de connexion" });
    } finally { setSubmitting(false); }
  };

  if (authLoading) return <LinearProgress sx={{ position:"fixed", top:0, left:0, right:0, height:3, zIndex:9999 }} />;
  if (!isAdmin) return null;

  if (success) {
    return (
      <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: C.bg }}>
        <Sidebar open={sidebarOpen} navigate={navigate} location={location} user={user} onLogout={handleLogout} />
        <Box sx={{ flex:1, ml:{ xs:`${SIDEBAR_COLLAPSED}px`, md: sidebarOpen ? `${SIDEBAR_W}px` : `${SIDEBAR_COLLAPSED}px` },
          display:"flex", alignItems:"center", justifyContent:"center", p:3,
          transition:"margin-left 0.3s cubic-bezier(0.4,0,0.2,1)" }}>
          <Paper elevation={0} sx={{ p:6, textAlign:"center", borderRadius:4, border:`1px solid ${C.border}`, boxShadow: C.shadowLg, maxWidth:480, animation:`${fadeSlideUp} 0.5s ease both` }}>
            <Avatar sx={{ width:72, height:72, bgcolor: alpha(C.success, 0.12), color: C.success, mx:"auto", mb:2.5 }}>
              <CheckCircle sx={{ fontSize:40 }} />
            </Avatar>
            <Typography sx={{ fontWeight:700, color: C.text, fontSize:"1.3rem", mb:1 }}>Produit créé avec succès</Typography>
            <Typography sx={{ color: C.muted, mb:3.5, fontSize:"0.9rem" }}>Le produit a été ajouté à votre boutique.</Typography>
            <Stack direction="row" spacing={1.5} justifyContent="center" flexWrap="wrap" useFlexGap>
              <Button variant="contained" onClick={() => navigate("/admin/produits")}
                sx={{ bgcolor: C.violet, textTransform:"none", borderRadius:2.5, px:3, fontWeight:600, "&:hover":{ bgcolor: C.indigoDeep } }}>
                Voir les produits
              </Button>
              <Button variant="outlined" onClick={() => window.location.reload()}
                sx={{ borderColor: C.border, color: C.textSec, textTransform:"none", borderRadius:2.5, px:3, fontWeight:600 }}>
                Ajouter un autre
              </Button>
            </Stack>
          </Paper>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: C.bg }}>
      <Sidebar open={sidebarOpen} navigate={navigate} location={location} user={user} onLogout={handleLogout} />

      <Box sx={{ flex:1, ml:{ xs:`${SIDEBAR_COLLAPSED}px`, md: sidebarOpen ? `${SIDEBAR_W}px` : `${SIDEBAR_COLLAPSED}px` },
        transition:"margin-left 0.3s cubic-bezier(0.4,0,0.2,1)",
        display:"flex", flexDirection:"column", minWidth:0 }}>

        <TopBar open={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} currentTime={currentTime} title="Nouveau produit" />

        <Box sx={{ flex:1, px:{ xs:2, sm:3, md:4 }, py:{ xs:2.5, md:3.5 }, maxWidth:1280, width:"100%", mx:"auto" }}>

          {/* Hero */}
          <Box sx={{ mb:3, p:{ xs:2.5, md:3 }, borderRadius:3.5,
            background:`linear-gradient(135deg, ${C.indigo} 0%, ${C.violet} 100%)`,
            color:"#fff", position:"relative", overflow:"hidden",
            boxShadow:`0 14px 40px ${alpha(C.indigo, 0.28)}`,
            animation:`${fadeSlideUp} 0.4s ease both` }}>
            <Box sx={{ position:"relative", zIndex:1, display:"flex", justifyContent:"space-between", alignItems:"center", gap:2, flexWrap:"wrap" }}>
              <Box sx={{ display:"flex", alignItems:"center", gap:1.5 }}>
                <Box sx={{ width:44, height:44, borderRadius:2, bgcolor: alpha("#fff", 0.18), display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <Add sx={{ fontSize:22 }} />
                </Box>
                <Box>
                  <Typography sx={{ fontSize:"0.72rem", fontWeight:700, textTransform:"uppercase", letterSpacing:"0.1em", color: alpha("#fff", 0.85) }}>
                    Catalogue · Nouveau
                  </Typography>
                  <Typography sx={{ fontSize:{ xs:20, md:24 }, fontWeight:800, letterSpacing:"-0.03em", lineHeight:1.2 }}>
                    Ajouter un produit
                  </Typography>
                </Box>
              </Box>
              <Button onClick={() => navigate("/admin/produits")} startIcon={<Cancel sx={{ fontSize:16 }} />}
                sx={{ bgcolor: alpha("#fff", 0.15), color:"#fff", textTransform:"none", fontWeight:600, fontSize:"0.8rem",
                  borderRadius:2, px:2, backdropFilter:"blur(6px)",
                  "&:hover":{ bgcolor: alpha("#fff", 0.25) } }}>
                Annuler
              </Button>
            </Box>
          </Box>

          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>

              {/* FORMULAIRE PRINCIPAL */}
              <Grid item xs={12} lg={8}>
                <Paper elevation={0} sx={{ p:{ xs:2.5, md:3.5 }, borderRadius:3.5, border:`1px solid ${C.border}`, boxShadow: C.shadow, animation:`${fadeSlideUp} 0.4s ease 0.08s both` }}>
                  {error?.general && (
                    <Alert severity="error" sx={{ mb:3, borderRadius:2.5, whiteSpace:"pre-wrap" }} onClose={() => setError(null)}>
                      {error.general}
                    </Alert>
                  )}

                  {/* SECTION 1 — Identité */}
                  <SectionHeader number={1} title="Identité du produit" subtitle="Nom, description et catégorie" />
                  <Grid container spacing={2.5} sx={{ mb:3.5 }}>
                    <Grid item xs={12}>
                      <TextField fullWidth label="Nom du produit *" name="nom" value={formData.nom} onChange={handleChange}
                        error={!!error?.nom} helperText={error?.nom} size="small" sx={fieldSx} />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField fullWidth label="Description *" name="description" value={formData.description} onChange={handleChange}
                        error={!!error?.description} helperText={error?.description} multiline rows={4} size="small" sx={fieldSx} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth select label="Catégorie *" name="categorie" value={formData.categorie} onChange={handleChange}
                        error={!!error?.categorie} helperText={error?.categorie} size="small" sx={fieldSx}>
                        {categories.map((cat) => <MenuItem key={cat.value} value={cat.value}>{cat.label}</MenuItem>)}
                      </TextField>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth select label="Taille" name="taille" value={formData.taille} onChange={handleChange}
                        size="small" disabled={!formData.categorie}
                        helperText={!formData.categorie ? "Sélectionnez d'abord une catégorie" : ""} sx={fieldSx}>
                        {taillesDisponibles.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                      </TextField>
                    </Grid>
                  </Grid>

                  <Divider sx={{ my:3 }} />

                  {/* SECTION 2 — Prix & stock */}
                  <SectionHeader number={2} title="Prix & stock" subtitle="Tarification et disponibilité" />
                  <Grid container spacing={2.5} sx={{ mb:3.5 }}>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Prix (CFA) *" name="prix" type="number" value={formData.prix} onChange={handleChange}
                        error={!!error?.prix} helperText={error?.prix} size="small" sx={fieldSx}
                        InputProps={{ startAdornment: <InputAdornment position="start">CFA</InputAdornment> }} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField fullWidth label="Quantité en stock *" name="quantite_stock" type="number" value={formData.quantite_stock}
                        onChange={handleChange} error={!!error?.quantite_stock} helperText={error?.quantite_stock} size="small" sx={fieldSx} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControlLabel control={<Switch name="est_disponible" checked={formData.est_disponible} onChange={handleChange}
                        sx={{ "& .MuiSwitch-switchBase.Mui-checked": { color: C.violet }, "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: C.violet } }} />}
                        label={<Typography sx={{ fontSize:"0.9rem", color: C.textSec }}>Produit disponible</Typography>} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControlLabel control={<Switch name="est_en_promotion" checked={formData.est_en_promotion} onChange={handleChange}
                        sx={{ "& .MuiSwitch-switchBase.Mui-checked": { color: C.violet }, "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { bgcolor: C.violet } }} />}
                        label={<Typography sx={{ fontSize:"0.9rem", color: C.textSec }}>Produit en promotion</Typography>} />
                    </Grid>
                    {formData.est_en_promotion && (
                      <Grid item xs={12}>
                        <TextField fullWidth label="Prix promotionnel *" name="prix_promotion" type="number" value={formData.prix_promotion}
                          onChange={handleChange} error={!!error?.prix_promotion} helperText={error?.prix_promotion} size="small" sx={fieldSx}
                          InputProps={{ startAdornment: <InputAdornment position="start">CFA</InputAdornment> }} />
                      </Grid>
                    )}
                  </Grid>

                  <Divider sx={{ my:3 }} />

                  {/* SECTION 3 — Images */}
                  <SectionHeader number={3} title="Images" subtitle="Image principale et galerie (max 4)" />
                  <Grid container spacing={2.5}>
                    <Grid item xs={12} md={6}>
                      <Typography sx={{ fontWeight:600, color: C.text, fontSize:"0.8rem", mb:1 }}>
                        Image principale <span style={{ color: C.danger }}>*</span>
                      </Typography>
                      <Box onClick={() => document.getElementById("image-principale")?.click()}
                        sx={{ border:`2px dashed ${error?.image ? C.danger : C.border}`,
                          borderRadius:3, p:2.5, minHeight:220,
                          display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column",
                          cursor:"pointer", bgcolor: C.surfaceAlt, transition:"all 0.25s",
                          "&:hover":{ borderColor: C.violet, bgcolor: alpha(C.violet, 0.02) } }}>
                        {mainImagePreview ? (
                          <Box sx={{ position:"relative", width:"100%", textAlign:"center" }}>
                            <Box component="img" src={mainImagePreview} alt="Aperçu"
                              sx={{ maxWidth:"100%", maxHeight:180, objectFit:"contain", borderRadius:2 }} />
                            <IconButton size="small" onClick={(e) => { e.stopPropagation(); removeMainImage(); }}
                              sx={{ position:"absolute", top:4, right:4, bgcolor:"rgba(15,23,42,0.7)", color:"#fff",
                                "&:hover":{ bgcolor:"rgba(15,23,42,0.9)" } }}>
                              <Delete fontSize="small" />
                            </IconButton>
                            <Typography sx={{ mt:1, color: C.success, fontSize:"0.75rem", fontWeight:500 }}>
                              {mainImage.name} ({(mainImage.size / 1024).toFixed(0)} Ko)
                            </Typography>
                          </Box>
                        ) : (
                          <>
                            <CloudUpload sx={{ fontSize:44, color: C.subtle, mb:1 }} />
                            <Typography sx={{ color: C.textSec, fontSize:"0.875rem", fontWeight:500 }}>Cliquez pour ajouter</Typography>
                            <Typography sx={{ color: C.subtle, fontSize:"0.75rem", mt:0.5 }}>JPG, PNG, WEBP — max 5 Mo</Typography>
                            {error?.image && <Typography sx={{ color: C.danger, fontSize:"0.75rem", mt:1 }}>{error.image}</Typography>}
                          </>
                        )}
                        <input id="image-principale" type="file" accept="image/*" onChange={handleMainImageChange} style={{ display:"none" }} />
                      </Box>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Typography sx={{ fontWeight:600, color: C.text, fontSize:"0.8rem", mb:1 }}>
                        Galerie ({secondaryPreviews.length}/4)
                      </Typography>
                      <Box sx={{ border:`2px dashed ${C.border}`, borderRadius:3, p:2, minHeight:220, bgcolor: C.surfaceAlt }}>
                        <Box sx={{ display:"flex", flexWrap:"wrap", gap:1.2, minHeight:80 }}>
                          {secondaryPreviews.map((preview, index) => (
                            <Box key={index} sx={{ position:"relative", width:76, height:76, borderRadius:2, overflow:"hidden", border:`1px solid ${C.border}` }}>
                              <Box component="img" src={preview} alt="" sx={{ width:"100%", height:"100%", objectFit:"cover" }} />
                              <IconButton size="small" onClick={() => removeSecondaryImage(index)}
                                sx={{ position:"absolute", top:2, right:2, bgcolor:"rgba(15,23,42,0.7)", color:"#fff",
                                  width:22, height:22, "&:hover":{ bgcolor:"rgba(15,23,42,0.9)" } }}>
                                <Delete sx={{ fontSize:14 }} />
                              </IconButton>
                            </Box>
                          ))}
                          {secondaryPreviews.length < 4 && (
                            <Box onClick={() => document.getElementById("images-secondaires")?.click()}
                              sx={{ width:76, height:76, borderRadius:2, border:`2px dashed ${C.border}`,
                                display:"flex", alignItems:"center", justifyContent:"center",
                                cursor:"pointer", transition:"all 0.2s",
                                "&:hover":{ borderColor: C.violet, color: C.violet } }}>
                              <AddPhotoAlternate sx={{ color: C.subtle }} />
                            </Box>
                          )}
                        </Box>
                        <input id="images-secondaires" type="file" accept="image/*" multiple onChange={handleSecondaryImagesChange} style={{ display:"none" }} />
                      </Box>
                    </Grid>
                  </Grid>

                  {submitting && (
                    <Box sx={{ mt:3, display:"flex", alignItems:"center", gap:2 }}>
                      <LinearProgress variant="determinate" value={uploadProgress}
                        sx={{ flex:1, height:6, borderRadius:3, bgcolor: C.borderLight,
                          "& .MuiLinearProgress-bar": { bgcolor: C.violet, borderRadius:3 } }} />
                      <Typography sx={{ color: C.muted, fontSize:"0.8rem", minWidth:40 }}>{uploadProgress}%</Typography>
                    </Box>
                  )}
                </Paper>
              </Grid>

              {/* APERÇU STICKY */}
              <Grid item xs={12} lg={4}>
                <Box sx={{ position:{ lg:"sticky" }, top:{ lg:96 }, animation:`${fadeSlideUp} 0.4s ease 0.16s both` }}>
                  <Paper elevation={0} sx={{ borderRadius:3.5, border:`1px solid ${C.border}`, overflow:"hidden", boxShadow: C.shadow, mb:2 }}>
                    <Box sx={{ p:2, bgcolor: C.surfaceAlt, borderBottom:`1px solid ${C.borderLight}`, display:"flex", alignItems:"center", gap:1 }}>
                      <InfoOutlined sx={{ fontSize:16, color: C.violet }} />
                      <Typography sx={{ fontWeight:700, fontSize:"0.8rem", color: C.text }}>Aperçu</Typography>
                    </Box>
                    <Box sx={{ p:2.5 }}>
                      <Box sx={{ width:"100%", aspectRatio:"4/3", borderRadius:2, bgcolor: C.surfaceAlt, overflow:"hidden", mb:2,
                        display:"flex", alignItems:"center", justifyContent:"center" }}>
                        {mainImagePreview ? (
                          <Box component="img" src={mainImagePreview} alt="" sx={{ width:"100%", height:"100%", objectFit:"cover" }} />
                        ) : (
                          <Storefront sx={{ fontSize:36, color: C.subtle }} />
                        )}
                      </Box>
                      <Typography sx={{ fontWeight:700, color: C.text, fontSize:"0.95rem", mb:0.5, lineHeight:1.3 }}>
                        {formData.nom || "Nom du produit"}
                      </Typography>
                      <Typography sx={{ color: C.muted, fontSize:"0.78rem", mb:1.5, display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" }}>
                        {formData.description || "Description du produit..."}
                      </Typography>
                      <Stack direction="row" spacing={0.75} sx={{ mb:1.5, flexWrap:"wrap", rowGap:0.75 }}>
                        {formData.categorie && <Chip label={categories.find(c => c.value === formData.categorie)?.label || formData.categorie}
                          size="small" sx={{ height:22, fontWeight:600, fontSize:"0.68rem", bgcolor: alpha(C.violet, 0.12), color: C.violet }} />}
                        {formData.taille && <Chip label={formData.taille} size="small"
                          sx={{ height:22, fontWeight:600, fontSize:"0.68rem", bgcolor: alpha(C.indigo, 0.12), color: C.indigo }} />}
                      </Stack>
                      <Box sx={{ display:"flex", justifyContent:"space-between", alignItems:"center", pt:1.5, borderTop:`1px dashed ${C.borderLight}` }}>
                        <Typography sx={{ fontWeight:800, color: formData.est_en_promotion ? C.danger : C.text, fontSize:"1.25rem" }}>
                          {formData.prix ? new Intl.NumberFormat("fr-FR", { style:"currency", currency:"XOF", minimumFractionDigits:0 }).format(formData.prix) : "— CFA"}
                        </Typography>
                        {formData.quantite_stock && (
                          <Chip label={`${formData.quantite_stock} en stock`} size="small"
                            sx={{ height:22, fontWeight:600, fontSize:"0.68rem", bgcolor: alpha(C.emerald, 0.12), color: C.emerald }} />
                        )}
                      </Box>
                    </Box>
                  </Paper>

                  <Paper elevation={0} sx={{ p:2, borderRadius:3.5, border:`1px solid ${C.border}`, boxShadow: C.shadow }}>
                    <Button fullWidth variant="contained" type="submit" startIcon={submitting ? <CircularProgress size={16} sx={{ color:"#fff" }} /> : <Save />}
                      disabled={submitting || !mainImage}
                      sx={{ bgcolor: C.violet, textTransform:"none", borderRadius:2.5, py:1.3, fontWeight:700,
                        boxShadow:`0 4px 14px ${alpha(C.violet, 0.3)}`,
                        "&:hover":{ bgcolor: C.indigoDeep, boxShadow:`0 6px 18px ${alpha(C.violet, 0.4)}` },
                        "&.Mui-disabled":{ bgcolor:"#CBD5E1", color:"#fff" } }}>
                      {submitting ? "Création..." : "Créer le produit"}
                    </Button>
                    <Button fullWidth onClick={() => navigate("/admin/produits")} disabled={submitting}
                      startIcon={<Cancel />} sx={{ mt:1, color: C.muted, textTransform:"none", borderRadius:2.5, fontWeight:600,
                        "&:hover":{ bgcolor: C.surfaceAlt } }}>
                      Annuler
                    </Button>
                  </Paper>
                </Box>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Box>
    </Box>
  );
};

export default NouveauProduit;