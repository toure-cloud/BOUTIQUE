import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import {
  Box, Typography, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, IconButton, CircularProgress, Alert, TextField,
  InputAdornment, Avatar, Tooltip, Pagination, Dialog, DialogTitle,
  DialogContent, DialogContentText, DialogActions, Snackbar, Paper, Card,
  CardContent, Grid, MenuItem, alpha, keyframes, List, ListItemButton,
  ListItemIcon, ListItemText, Badge, Stack, Skeleton, Switch, FormControlLabel
} from "@mui/material";
import {
  Add, Search, Edit, Delete, Visibility, Refresh, ShoppingBag,
  CheckCircle, Cancel, Clear, LocalOffer, Image, Menu as MenuIcon, 
  ChevronLeft, Notifications, ExitToApp, Spa, ReceiptLong, Storefront, 
  Event, VideoLibrary, Dashboard as DashboardIcon, Warning, 
  ErrorOutlined, Inventory, Close
} from "@mui/icons-material";
import { adminService } from "../../../services/adminService";

/* ═══════════════════════════════════════════════════════════════
   DESIGN TOKENS
═══════════════════════════════════════════════════════════════ */
const C = {
  sideBg: "#0B1220",
  sideBgGrad: "linear-gradient(180deg, #0B1220 0%, #111A2E 100%)",
  sideText: "#94A3B8",
  sideActive: "#A5B4FC",
  sideHover: "rgba(165,180,252,0.08)",
  bg: "#F6F8FC",
  surface: "#FFFFFF",
  surfaceAlt: "#F1F5F9",
  text: "#0F172A",
  textSec: "#475569",
  muted: "#64748B",
  subtle: "#94A3B8",
  border: "#E5EAF2",
  borderLight: "#F1F5F9",
  shadow: "0 1px 3px rgba(15,23,42,0.04), 0 1px 2px rgba(15,23,42,0.03)",
  shadowMd: "0 4px 14px rgba(15,23,42,0.06)",
  shadowLg: "0 14px 34px rgba(15,23,42,0.10)",
  indigo: "#6366F1",
  indigoDeep: "#4F46E5",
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

const SIDEBAR_W = 268;
const SIDEBAR_COLLAPSED = 76;

const fadeSlideUp = keyframes`
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: translateY(0); }
`;
const fadeSlideRight = keyframes`
  from { opacity: 0; transform: translateX(-8px); }
  to   { opacity: 1; transform: translateX(0); }
`;
const pulseGlow = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 rgba(99,102,241,0.35); }
  50%      { box-shadow: 0 0 0 8px rgba(99,102,241,0); }
`;

const NAV = [
  { label: "Dashboard", icon: <DashboardIcon />, path: "/admin", exact: true },
  { label: "Relooking", icon: <Spa />, path: "/admin/inscriptions-relooking", color: C.pink },
  { label: "Commandes", icon: <ReceiptLong />, path: "/admin/commandes", color: C.amber },
  { label: "Produits", icon: <Storefront />, path: "/admin/produits", color: C.violet },
  { label: "Événements", icon: <Event />, path: "/admin/evenements", color: C.blue },
  { label: "Formations", icon: <VideoLibrary />, path: "/admin/formations", color: C.emerald },
];

const categories = ["robes", "accessoires", "chaussures", "bijoux", "sacs", "AUTRE"];

const getCategorieLabel = (categorie) => {
  const labels = {
    robes: "Robes", accessoires: "Accessoires", chaussures: "Chaussures",
    bijoux: "Bijoux", sacs: "Sacs", AUTRE: "Autre",
  };
  return labels[categorie] || categorie;
};

const getCategorieColor = (categorie) => {
  const colors = {
    robes: C.pink, accessoires: C.violet, chaussures: C.amber,
    bijoux: "#06B6D4", sacs: C.emerald, AUTRE: C.muted,
  };
  return colors[categorie] || C.muted;
};

/* ═══════════════════════════════════════════════════════════════
   SIDEBAR
═══════════════════════════════════════════════════════════════ */
const Sidebar = ({ open, navigate, location, user, onLogout }) => {
  const isActive = (item) =>
    item.exact
      ? location.pathname === item.path || location.pathname === "/admin/"
      : location.pathname.startsWith(item.path);

  return (
    <Box
      sx={{
        position: "fixed", top: 0, left: 0, bottom: 0,
        width: open ? SIDEBAR_W : SIDEBAR_COLLAPSED,
        background: C.sideBgGrad,
        display: "flex", flexDirection: "column", zIndex: 1200,
        transition: "width 0.28s cubic-bezier(0.4,0,0.2,1)",
        overflow: "hidden",
        borderRight: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      <Box sx={{ height: 72, display: "flex", alignItems: "center", px: open ? 2.5 : 0, justifyContent: open ? "flex-start" : "center", gap: 1.5, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <Box sx={{ width: 38, height: 38, borderRadius: 2, background: `linear-gradient(135deg, ${C.indigo}, ${C.violet})`, display: "flex", alignItems: "center", justifyContent: "center", animation: `${pulseGlow} 3s ease-in-out infinite` }}>
          <Spa sx={{ fontSize: 19, color: "#fff" }} />
        </Box>
        {open && (
          <Box sx={{ animation: `${fadeSlideRight} 0.28s ease` }}>
            <Typography sx={{ color: "#fff", fontWeight: 800, fontSize: "1rem", lineHeight: 1.1 }}>Admin Panel</Typography>
            <Typography sx={{ color: alpha("#fff", 0.42), fontSize: "0.65rem", letterSpacing: "0.1em", mt: 0.2 }}>BOUTIQUE</Typography>
          </Box>
        )}
      </Box>

      <Box sx={{ flex: 1, py: 2.5, overflowY: "auto", overflowX: "hidden" }}>
        <List disablePadding sx={{ px: 1.25 }}>
          {NAV.map((item) => {
            const active = isActive(item);
            return (
              <Tooltip key={item.path} title={!open ? item.label : ""} placement="right" arrow>
                <ListItemButton onClick={() => navigate(item.path)} sx={{ borderRadius: 2, mb: 0.5, py: 1.15, px: open ? 1.5 : 1.25, justifyContent: open ? "flex-start" : "center", minHeight: 44, bgcolor: active ? "rgba(165,180,252,0.12)" : "transparent", color: active ? "#F1F5F9" : C.sideText, "&:hover": { bgcolor: active ? "rgba(165,180,252,0.16)" : C.sideHover, color: "#F1F5F9" } }}>
                  <ListItemIcon sx={{ minWidth: open ? 36 : 0, color: "inherit", justifyContent: "center" }}>
                    <Box sx={{ display: "flex", color: active ? (item.color || C.sideActive) : "inherit" }}>
                      {React.cloneElement(item.icon, { sx: { fontSize: 20 } })}
                    </Box>
                  </ListItemIcon>
                  {open && <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: "0.875rem", fontWeight: active ? 600 : 500 }} />}
                </ListItemButton>
              </Tooltip>
            );
          })}
        </List>
      </Box>

      <Box sx={{ borderTop: "1px solid rgba(255,255,255,0.05)", p: open ? 2 : 1.5, display: "flex", alignItems: "center", gap: 1.25, justifyContent: open ? "flex-start" : "center" }}>
        <Badge overlap="circular" anchorOrigin={{ vertical: "bottom", horizontal: "right" }} variant="dot" sx={{ "& .MuiBadge-badge": { bgcolor: C.emerald } }}>
          <Avatar sx={{ width: 36, height: 36, bgcolor: C.indigo, fontSize: "0.8rem", fontWeight: 700 }}>
            {(user?.first_name?.[0] || user?.username?.[0] || "A").toUpperCase()}
          </Avatar>
        </Badge>
        {open && (
          <>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ color: "#E2E8F0", fontSize: "0.8rem", fontWeight: 600 }}>{user?.first_name || user?.username || "Admin"}</Typography>
              <Typography sx={{ color: C.sideText, fontSize: "0.68rem" }}>Administrateur</Typography>
            </Box>
            <IconButton size="small" onClick={onLogout} sx={{ color: C.sideText, "&:hover": { color: C.rose } }}><ExitToApp sx={{ fontSize: 18 }} /></IconButton>
          </>
        )}
      </Box>
    </Box>
  );
};

/* ═══════════════════════════════════════════════════════════════
   TOPBAR
═══════════════════════════════════════════════════════════════ */
const TopBar = ({ open, onToggle, currentTime, onRefresh, title }) => (
  <Box sx={{ height: 72, display: "flex", alignItems: "center", justifyContent: "space-between", px: { xs: 2, md: 3.5 }, bgcolor: alpha(C.surface, 0.85), backdropFilter: "blur(12px)", borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, zIndex: 100 }}>
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
      <IconButton onClick={onToggle} size="small" sx={{ color: C.textSec, bgcolor: C.surfaceAlt, borderRadius: 2, width: 38, height: 38 }}>
        {open ? <ChevronLeft sx={{ fontSize: 20 }} /> : <MenuIcon sx={{ fontSize: 20 }} />}
      </IconButton>
      <Box>
        <Typography sx={{ fontWeight: 700, fontSize: "1.05rem", color: C.text }}>{title || "Admin"}</Typography>
        <Typography sx={{ color: C.muted, fontSize: "0.75rem", textTransform: "capitalize", display: { xs: "none", sm: "block" } }}>
          {currentTime.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </Typography>
      </Box>
    </Box>
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <IconButton onClick={onRefresh} size="small" sx={{ color: C.textSec, bgcolor: C.surfaceAlt, borderRadius: 2, width: 38, height: 38 }}><Refresh sx={{ fontSize: 18 }} /></IconButton>
      <IconButton size="small" sx={{ color: C.textSec, bgcolor: C.surfaceAlt, borderRadius: 2, width: 38, height: 38 }}>
        <Badge variant="dot" sx={{ "& .MuiBadge-badge": { bgcolor: C.rose } }}><Notifications sx={{ fontSize: 18 }} /></Badge>
      </IconButton>
    </Box>
  </Box>
);

/* ═══════════════════════════════════════════════════════════════
   MODAL DÉTAILS PRODUIT
═══════════════════════════════════════════════════════════════ */
const ProduitDetailsDialog = ({ open, produit, onClose }) => {
  if (!produit) return null;
  const formatPrice = (p) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "XOF", minimumFractionDigits: 0 }).format(p || 0);
  const imageUrl = produit.image_url || (produit.image_principale ? `${import.meta.env.VITE_MEDIA_URL}${produit.image_principale}` : null);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 4, overflow: "hidden" } }}>
      <Box sx={{ background: `linear-gradient(135deg, ${C.violet} 0%, ${C.indigo} 100%)`, px: 3.5, py: 3, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Avatar variant="rounded" src={imageUrl || undefined} sx={{ width: 64, height: 64, borderRadius: 2.5, bgcolor: "rgba(255,255,255,0.18)" }}>
            {!imageUrl && <Image />}
          </Avatar>
          <Box>
            <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: "1.35rem" }}>{produit.nom}</Typography>
            <Chip label={getCategorieLabel(produit.categorie)} size="small" sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "#fff", mt: 1 }} />
          </Box>
        </Box>
        <IconButton onClick={onClose} sx={{ color: "#fff" }}><Close /></IconButton>
      </Box>
      <DialogContent sx={{ p: 3 }}>
        <Typography sx={{ fontWeight: 700, mb: 1 }}>Description</Typography>
        <Typography sx={{ color: C.textSec, mb: 3 }}>{produit.description || "Aucune description."}</Typography>
        <Grid container spacing={2}>
          <Grid item xs={6}><Typography sx={{ color: C.subtle, fontSize: "0.8rem" }}>Prix</Typography><Typography sx={{ fontWeight: 700 }}>{formatPrice(produit.prix)}</Typography></Grid>
          <Grid item xs={6}><Typography sx={{ color: C.subtle, fontSize: "0.8rem" }}>Stock</Typography><Typography sx={{ fontWeight: 700 }}>{produit.quantite_stock} unités</Typography></Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ p: 2, borderTop: `1px solid ${C.border}` }}>
        <Button onClick={onClose} sx={{ textTransform: "none" }}>Fermer</Button>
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategorie, setFilterCategorie] = useState("all");
  const [filterStock, setFilterStock] = useState("all");
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(10);

  // Modal States
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [productToView, setProductToView] = useState(null);

  // ÉTATS POUR LE MODAL D'ÉDITION
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState(null);
  const [saving, setSaving] = useState(false);
  const [editFormData, setEditFormData] = useState({
    nom: "", description: "", prix: 0, quantite_stock: 0,
    categorie: "AUTRE", est_disponible: true,
    est_en_promotion: false, prix_promotion: 0,
  });

  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const getStockStatus = (quantiteStock, estDisponible) => {
    if (!estDisponible) return { label: "Désactivé", color: C.muted, bgcolor: alpha(C.muted, 0.12), icon: <Cancel sx={{ fontSize: 14 }} /> };
    if (quantiteStock <= 0) return { label: "Rupture", color: C.danger, bgcolor: alpha(C.danger, 0.12), icon: <ErrorOutlined sx={{ fontSize: 14 }} /> };
    if (quantiteStock <= 10) return { label: "Stock faible", color: C.warning, bgcolor: alpha(C.warning, 0.12), icon: <Warning sx={{ fontSize: 14 }} /> };
    return { label: "En stock", color: C.success, bgcolor: alpha(C.success, 0.12), icon: <CheckCircle sx={{ fontSize: 14 }} /> };
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!authLoading && !isAdmin) navigate("/", { replace: true });
  }, [authLoading, isAdmin, navigate]);

  useEffect(() => {
    const handleResize = () => setSidebarOpen(window.innerWidth >= 900);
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
      setProduits(Array.isArray(data) ? data : data.results || []);
    } catch {
      setError("Impossible de charger les produits");
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = useMemo(() => {
    let result = produits;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      result = result.filter((p) => p.nom?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q));
    }
    if (filterCategorie !== "all") result = result.filter((p) => p.categorie === filterCategorie);
    if (filterStock !== "all") {
      result = result.filter((p) => {
        const stock = p.quantite_stock || 0;
        if (filterStock === "out") return stock <= 0;
        if (filterStock === "low") return stock > 0 && stock <= 10;
        if (filterStock === "ok") return stock > 10;
        return true;
      });
    }
    return result;
  }, [searchTerm, filterCategorie, filterStock, produits]);

  useEffect(() => { setPage(1); }, [searchTerm, filterCategorie, filterStock]);

  const handleLogout = () => { logout(); navigate("/login"); };

  const handleDeleteClick = (produit) => { setProductToDelete(produit); setDeleteDialogOpen(true); };
  
  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;
    setDeleting(true);
    try {
      await adminService.deleteProduit(productToDelete.id);
      setSnackbar({ open: true, message: `Produit supprimé`, severity: "success" });
      fetchProduits();
    } catch {
      setSnackbar({ open: true, message: "Erreur lors de la suppression", severity: "error" });
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
      setProductToDelete(null);
    }
  };

  const handleViewClick = (produit) => { setProductToView(produit); setDetailDialogOpen(true); };

  // --- LOGIQUE D'ÉDITION ---
  const handleEditClick = (produit) => {
    setProductToEdit(produit);
    setEditFormData({
      nom: produit.nom || "",
      description: produit.description || "",
      prix: produit.prix || 0,
      quantite_stock: produit.quantite_stock || 0,
      categorie: produit.categorie || "AUTRE",
      est_disponible: produit.est_disponible !== undefined ? produit.est_disponible : true,
      est_en_promotion: produit.est_en_promotion || false,
      prix_promotion: produit.prix_promotion || 0,
    });
    setEditDialogOpen(true);
  };

  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : (type === "number" ? Number(value) : value),
    }));
  };

  const handleEditSubmit = async () => {
    if (!productToEdit) return;
    setSaving(true);
    try {
      await adminService.updateProduit(productToEdit.id, editFormData);
      setSnackbar({ open: true, message: `Produit "${editFormData.nom}" modifié`, severity: "success" });
      setEditDialogOpen(false);
      fetchProduits();
    } catch {
      setSnackbar({ open: true, message: "Erreur lors de la modification", severity: "error" });
    } finally {
      setSaving(false);
    }
  };

  const formatPrice = (price) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "XOF", minimumFractionDigits: 0 }).format(price || 0);
  const paginated = filteredProducts.slice((page - 1) * rowsPerPage, page * rowsPerPage);
  const totalPages = Math.ceil(filteredProducts.length / rowsPerPage);
  
  const stats = useMemo(() => ({
    total: produits.length,
    outOfStock: produits.filter((p) => p.quantite_stock <= 0).length,
    lowStock: produits.filter((p) => p.quantite_stock > 0 && p.quantite_stock <= 10).length,
    inStock: produits.filter((p) => p.quantite_stock > 10).length,
  }), [produits]);

  if (authLoading) return null;
  if (!isAdmin) return null;

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: C.bg }}>
      <Sidebar open={sidebarOpen} navigate={navigate} location={location} user={user} onLogout={handleLogout} />

      <Box sx={{ flex: 1, ml: { xs: `${SIDEBAR_COLLAPSED}px`, md: sidebarOpen ? `${SIDEBAR_W}px` : `${SIDEBAR_COLLAPSED}px` }, transition: "margin-left 0.28s", display: "flex", flexDirection: "column", minWidth: 0 }}>
        <TopBar open={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} currentTime={currentTime} onRefresh={fetchProduits} title="Produits" />

        <Box sx={{ flex: 1, px: { xs: 2, sm: 3, md: 4 }, py: { xs: 2.5, md: 3.5 }, maxWidth: 1280, width: "100%", mx: "auto" }}>
          
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2, mb: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box sx={{ width: 48, height: 48, borderRadius: 2.5, background: `linear-gradient(135deg, ${C.violet}, ${C.indigo})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Storefront sx={{ color: "#fff", fontSize: 22 }} />
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 700, color: C.text, fontSize: "1.25rem" }}>Produits</Typography>
                <Typography sx={{ color: C.muted, fontSize: "0.8rem" }}>{produits.length} produit(s)</Typography>
              </Box>
            </Box>
            <Button variant="contained" startIcon={<Add />} onClick={() => navigate("/admin/produits/nouveau")} sx={{ bgcolor: C.violet, borderRadius: 2.5, textTransform: "none", fontWeight: 600 }}>
              Ajouter un produit
            </Button>
          </Box>

          <Grid container spacing={2} sx={{ mb: 3 }}>
            {[
              { label: "Total", value: stats.total, color: C.indigo, icon: <Inventory /> },
              { label: "En stock", value: stats.inStock, color: C.success, icon: <CheckCircle /> },
              { label: "Stock faible", value: stats.lowStock, color: C.warning, icon: <Warning /> },
              { label: "Rupture", value: stats.outOfStock, color: C.danger, icon: <ErrorOutlined /> },
            ].map((stat) => (
              <Grid item xs={6} sm={3} key={stat.label}>
                <Card elevation={0} sx={{ borderRadius: 3.5, border: `1px solid ${C.border}` }}>
                  <CardContent sx={{ py: 2 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <Box>
                        <Typography sx={{ color: C.subtle, fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase" }}>{stat.label}</Typography>
                        <Typography sx={{ fontWeight: 700, color: C.text, fontSize: "1.4rem" }}>{loading ? <Skeleton width={36} /> : stat.value}</Typography>
                      </Box>
                      <Avatar sx={{ bgcolor: alpha(stat.color, 0.1), color: stat.color, width: 40, height: 40 }}>{stat.icon}</Avatar>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Paper elevation={0} sx={{ p: 2, mb: 2.5, borderRadius: 3.5, border: `1px solid ${C.border}`, display: "flex", gap: 1.5, alignItems: "center", flexWrap: "wrap" }}>
            <TextField size="small" placeholder="Rechercher..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} sx={{ flex: 1, minWidth: 220, maxWidth: 360, "& .MuiOutlinedInput-root": { borderRadius: 2.5, bgcolor: C.surfaceAlt } }} InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: C.subtle }} /></InputAdornment> }} />
            <TextField select size="small" label="Catégorie" value={filterCategorie} onChange={(e) => setFilterCategorie(e.target.value)} sx={{ minWidth: 150, "& .MuiOutlinedInput-root": { borderRadius: 2.5, bgcolor: C.surfaceAlt } }}>
              <MenuItem value="all">Toutes</MenuItem>
              {categories.map((cat) => <MenuItem key={cat} value={cat}>{getCategorieLabel(cat)}</MenuItem>)}
            </TextField>
            <Box sx={{ flex: 1 }} />
            <Typography sx={{ color: C.subtle, fontSize: "0.8rem" }}>{filteredProducts.length} résultat(s)</Typography>
          </Paper>

          {loading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}><CircularProgress sx={{ color: C.violet }} /></Box>
          ) : error ? (
            <Alert severity="error" action={<Button color="inherit" size="small" onClick={fetchProduits}>Réessayer</Button>}>{error}</Alert>
          ) : (
            <Paper elevation={0} sx={{ borderRadius: 3.5, border: `1px solid ${C.border}`, overflow: "hidden" }}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: C.surfaceAlt }}>
                      {["Produit", "Catégorie", "Prix", "Stock", "Statut", "Actions"].map((h, i) => (
                        <TableCell key={h} align={i > 1 && i < 5 ? "center" : i === 5 ? "right" : "left"} sx={{ fontWeight: 650, color: C.textSec, fontSize: "0.78rem" }}>{h}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginated.length === 0 ? (
                      <TableRow><TableCell colSpan={6} align="center" sx={{ py: 8 }}><Typography sx={{ color: C.textSec }}>Aucun produit trouvé</Typography></TableCell></TableRow>
                    ) : (
                      paginated.map((produit) => {
                        const stockStatus = getStockStatus(produit.quantite_stock, produit.est_disponible);
                        const imageUrl = produit.image_url || (produit.image_principale ? `${import.meta.env.VITE_MEDIA_URL}${produit.image_principale}` : null);
                        return (
                          <TableRow key={produit.id} sx={{ "&:hover": { bgcolor: alpha(C.violet, 0.03) } }}>
                            <TableCell>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                <Avatar variant="rounded" sx={{ width: 48, height: 48, bgcolor: C.surfaceAlt, borderRadius: 2 }} src={imageUrl || undefined}>{!imageUrl && <Image />}</Avatar>
                                <Box>
                                  <Typography sx={{ fontWeight: 600, color: C.text, fontSize: "0.9rem" }}>{produit.nom}</Typography>
                                  <Typography sx={{ color: C.subtle, fontSize: "0.75rem" }}>{produit.description?.substring(0, 40)}...</Typography>
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell align="center"><Chip label={getCategorieLabel(produit.categorie)} size="small" sx={{ bgcolor: alpha(getCategorieColor(produit.categorie), 0.12), color: getCategorieColor(produit.categorie), fontWeight: 600 }} /></TableCell>
                            <TableCell align="center"><Typography sx={{ fontWeight: 700, color: C.text }}>{formatPrice(produit.prix)}</Typography></TableCell>
                            <TableCell align="center"><Chip label={produit.quantite_stock} size="small" sx={{ fontWeight: 700, bgcolor: stockStatus.bgcolor, color: stockStatus.color }} /></TableCell>
                            <TableCell align="center"><Chip label={stockStatus.label} size="small" icon={stockStatus.icon} sx={{ bgcolor: stockStatus.bgcolor, color: stockStatus.color, "& .MuiChip-icon": { color: stockStatus.color } }} /></TableCell>
                            <TableCell align="right">
                              <Tooltip title="Voir"><IconButton size="small" onClick={() => handleViewClick(produit)}><Visibility fontSize="small" /></IconButton></Tooltip>
                              
                              <Tooltip title="Modifier"><IconButton size="small" onClick={() => handleEditClick(produit)} sx={{ color: C.muted, "&:hover": { color: C.violet } }}><Edit fontSize="small" /></IconButton></Tooltip>
                              
                              <Tooltip title="Supprimer"><IconButton size="small" onClick={() => handleDeleteClick(produit)} sx={{ color: C.danger }}><Delete fontSize="small" /></IconButton></Tooltip>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              {filteredProducts.length > 0 && (
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", p: 2, borderTop: `1px solid ${C.borderLight}` }}>
                  <Typography sx={{ color: C.subtle, fontSize: "0.8rem" }}>{(page - 1) * rowsPerPage + 1}–{Math.min(page * rowsPerPage, filteredProducts.length)} sur {filteredProducts.length}</Typography>
                  <Pagination count={totalPages} page={page} onChange={(e, v) => setPage(v)} size="small" />
                </Box>
              )}
            </Paper>
          )}
        </Box>
      </Box>

      {/* MODAL VOIR */}
      <ProduitDetailsDialog open={detailDialogOpen} produit={productToView} onClose={() => setDetailDialogOpen(false)} />

      {/* MODAL MODIFIER */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3.5, p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 700, color: C.text }}>Modifier le produit</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <TextField label="Nom du produit" name="nom" value={editFormData.nom} onChange={handleEditChange} fullWidth size="small" />
            <TextField label="Description" name="description" value={editFormData.description} onChange={handleEditChange} fullWidth multiline rows={3} size="small" />
            <Box sx={{ display: "flex", gap: 2 }}>
              <TextField label="Prix (XOF)" name="prix" type="number" value={editFormData.prix} onChange={handleEditChange} fullWidth size="small" />
              <TextField label="Quantité en stock" name="quantite_stock" type="number" value={editFormData.quantite_stock} onChange={handleEditChange} fullWidth size="small" />
            </Box>
            <TextField select label="Catégorie" name="categorie" value={editFormData.categorie} onChange={handleEditChange} fullWidth size="small">
              {categories.map((cat) => <MenuItem key={cat} value={cat}>{getCategorieLabel(cat)}</MenuItem>)}
            </TextField>
            <FormControlLabel
              control={<Switch checked={editFormData.est_disponible} onChange={handleEditChange} name="est_disponible" color="primary" />}
              label="Produit disponible à la vente"
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setEditDialogOpen(false)} sx={{ textTransform: "none", color: C.muted }}>Annuler</Button>
          <Button onClick={handleEditSubmit} variant="contained" disabled={saving} sx={{ bgcolor: C.violet, textTransform: "none", borderRadius: 2, "&:hover": { bgcolor: C.indigoDeep } }}>
            {saving ? <CircularProgress size={18} color="inherit" /> : "Enregistrer les modifications"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* MODAL SUPPRIMER */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} PaperProps={{ sx: { borderRadius: 3.5, p: 0.5 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Confirmer la suppression</DialogTitle>
        <DialogContent>
          <DialogContentText>Supprimer le produit <strong>"{productToDelete?.nom}"</strong> ? Cette action est irréversible.</DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} sx={{ textTransform: "none" }}>Annuler</Button>
          <Button onClick={handleDeleteConfirm} variant="contained" disabled={deleting} sx={{ bgcolor: C.danger, textTransform: "none", "&:hover": { bgcolor: "#B91C1C" } }}>
            {deleting ? <CircularProgress size={18} color="inherit" /> : "Supprimer"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* SNACKBAR */}
      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert severity={snackbar.severity} sx={{ borderRadius: 2.5 }} onClose={() => setSnackbar({ ...snackbar, open: false })}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default ProduitsList;