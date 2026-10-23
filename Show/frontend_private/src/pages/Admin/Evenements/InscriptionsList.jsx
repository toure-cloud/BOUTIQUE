import { logger } from "../../../lib/logger";
import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import {
  Box, Typography, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, IconButton, CircularProgress, Alert, TextField,
  InputAdornment, Menu, MenuItem, Dialog, DialogTitle, DialogContent,
  DialogContentText, DialogActions, Grid, Card, CardContent, Avatar,
  Stack, Tooltip, Pagination, FormControl, InputLabel, Select, Snackbar,
  Paper, Divider, alpha, keyframes, List, ListItemButton, ListItemIcon,
  ListItemText, Badge,
} from "@mui/material";
import {
  Search, Refresh, CheckCircle, Cancel, Pending, MoreVert, Visibility,
  Delete, Download, Email, Phone, Person, Event, FilterList, Clear,
  AccessTime, Menu as MenuIcon, ChevronLeft, Notifications, ExitToApp,
  Spa, ReceiptLong, Storefront, VideoLibrary, Dashboard as DashboardIcon,
} from "@mui/icons-material";
import { inscriptionService } from "../../../services/inscriptionService";
import { evenementService } from "../../../services/evenementService";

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
              "&:hover": { bgcolor: C.indigoSoft, color: C.indigo, transform: "rotate(90deg)" },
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
              "&:hover": { bgcolor: C.indigoSoft, color: C.indigo },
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

const StatCard = ({ title, value, icon, color }) => (
  <Card
    elevation={0}
    sx={{
      borderRadius: 3.5,
      border: `1px solid ${C.border}`,
      boxShadow: C.shadow,
      transition: "all 0.25s",
      "&:hover": { transform: "translateY(-3px)", boxShadow: C.shadowMd },
    }}
  >
    <CardContent sx={{ py: 2, "&:last-child": { pb: 2 } }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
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
            {title}
          </Typography>
          <Typography sx={{ fontWeight: 700, color: C.text, fontSize: "1.4rem", mt: 0.3 }}>
            {value}
          </Typography>
        </Box>
        <Avatar sx={{ bgcolor: alpha(color, 0.1), color, width: 40, height: 40 }}>
          {icon}
        </Avatar>
      </Box>
    </CardContent>
  </Card>
);

/* ═══════════════════════════════════════════════════════════════
   MAIN — InscriptionsList
═══════════════════════════════════════════════════════════════ */
const InscriptionsList = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, logout, loading: authLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [inscriptions, setInscriptions] = useState([]);
  const [filteredInscriptions, setFilteredInscriptions] = useState([]);
  const [evenement, setEvenement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatut, setFilterStatut] = useState("all");
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedInscription, setSelectedInscription] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogAction, setDialogAction] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [exporting, setExporting] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    confirmes: 0,
    en_attente: 0,
    annules: 0,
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

  useEffect(() => {
    if (isAdmin) fetchData();
  }, [isAdmin, id]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const inscriptionsData = await inscriptionService.getInscriptionsByEvenement(id);
      const inscriptionsList = Array.isArray(inscriptionsData)
        ? inscriptionsData
        : inscriptionsData.results || [];
      setInscriptions(inscriptionsList);
      setFilteredInscriptions(inscriptionsList);
      if (id) {
        const evenementData = await evenementService.getEvenementById(parseInt(id));
        setEvenement(evenementData);
      }
      setStats({
        total: inscriptionsList.length,
        confirmes: inscriptionsList.filter((i) => i.statut === "CONFIRME").length,
        en_attente: inscriptionsList.filter((i) => i.statut === "EN_ATTENTE").length,
        annules: inscriptionsList.filter((i) => i.statut === "ANNULE").length,
      });
    } catch (err) {
      logger.error("Erreur:", err);
      setError("Impossible de charger les inscriptions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = inscriptions;
    if (searchTerm) {
      result = result.filter(
        (i) =>
          i.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          i.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          i.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (filterStatut !== "all") result = result.filter((i) => i.statut === filterStatut);
    setFilteredInscriptions(result);
    setPage(1);
  }, [searchTerm, filterStatut, inscriptions]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleMenuOpen = (event, inscription) => {
    setAnchorEl(event.currentTarget);
    setSelectedInscription(inscription);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedInscription(null);
  };

  const handleDialogOpen = (inscription, action) => {
    setSelectedInscription(inscription);
    setDialogAction(action);
    setDialogOpen(true);
    handleMenuClose();
  };
  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedInscription(null);
    setDialogAction("");
  };

  const handleConfirm = async () => {
    try {
      await inscriptionService.confirmer(selectedInscription.id);
      setSnackbarMessage("Inscription confirmée avec succès");
      setSnackbarSeverity("success");
      fetchData();
    } catch {
      setSnackbarMessage("Erreur lors de la confirmation");
      setSnackbarSeverity("error");
    }
    setSnackbarOpen(true);
    handleDialogClose();
  };

  const handleAnnuler = async () => {
    try {
      await inscriptionService.annuler(selectedInscription.id);
      setSnackbarMessage("Inscription annulée avec succès");
      setSnackbarSeverity("success");
      fetchData();
    } catch {
      setSnackbarMessage("Erreur lors de l'annulation");
      setSnackbarSeverity("error");
    }
    setSnackbarOpen(true);
    handleDialogClose();
  };

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const blob = await inscriptionService.exportCSV(id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `inscriptions_${evenement?.titre || "evenement"}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      setSnackbarMessage("Export CSV réussi");
      setSnackbarSeverity("success");
    } catch {
      setSnackbarMessage("Erreur lors de l'export");
      setSnackbarSeverity("error");
    }
    setExporting(false);
    setSnackbarOpen(true);
  };

  const getStatutChip = (statut) => {
    const configs = {
      CONFIRME: {
        label: "Confirmé",
        color: C.success,
        bg: alpha(C.success, 0.1),
        icon: <CheckCircle sx={{ fontSize: 14 }} />,
      },
      EN_ATTENTE: {
        label: "En attente",
        color: C.warning,
        bg: alpha(C.warning, 0.1),
        icon: <Pending sx={{ fontSize: 14 }} />,
      },
      ANNULE: {
        label: "Annulé",
        color: C.danger,
        bg: alpha(C.danger, 0.1),
        icon: <Cancel sx={{ fontSize: 14 }} />,
      },
    };
    return configs[statut] || configs.EN_ATTENTE;
  };

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const paginatedInscriptions = filteredInscriptions.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );
  const totalPages = Math.ceil(filteredInscriptions.length / rowsPerPage);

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
          onRefresh={fetchData}
          title="Inscriptions"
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
                  background: `linear-gradient(135deg, ${C.indigo}, ${C.blue})`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: `0 4px 12px ${alpha(C.indigo, 0.3)}`,
                }}
              >
                <Person sx={{ color: "#fff", fontSize: 22 }} />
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
                  Inscriptions
                </Typography>
                {evenement && (
                  <Typography sx={{ color: C.muted, fontSize: "0.8rem", mt: 0.25 }}>
                    {evenement.titre} — {evenement.lieu}
                  </Typography>
                )}
              </Box>
            </Box>
            <Stack direction="row" spacing={1.5}>
              <Button
                variant="outlined"
                startIcon={<Download />}
                onClick={handleExportCSV}
                disabled={exporting || inscriptions.length === 0}
                sx={{
                  borderColor: C.border,
                  color: C.textSec,
                  borderRadius: 2.5,
                  textTransform: "none",
                  fontWeight: 600,
                  "&:hover": {
                    borderColor: C.indigo,
                    color: C.indigo,
                    bgcolor: C.indigoSoft,
                  },
                }}
              >
                {exporting ? "Export..." : "Exporter CSV"}
              </Button>
              <Button
                variant="contained"
                startIcon={<Refresh />}
                onClick={fetchData}
                sx={{
                  bgcolor: C.indigo,
                  borderRadius: 2.5,
                  textTransform: "none",
                  fontWeight: 600,
                  boxShadow: `0 4px 12px ${alpha(C.indigo, 0.3)}`,
                  "&:hover": { bgcolor: "#4F46E5" },
                }}
              >
                Actualiser
              </Button>
            </Stack>
          </Box>

          {/* Stats */}
          <Grid
            container
            spacing={2}
            sx={{ mb: 3, animation: `${fadeSlideUp} 0.4s ease 0.05s both` }}
          >
            <Grid item xs={6} sm={3}>
              <StatCard title="Total" value={stats.total} icon={<Event />} color={C.indigo} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <StatCard
                title="Confirmés"
                value={stats.confirmes}
                icon={<CheckCircle />}
                color={C.success}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <StatCard
                title="En attente"
                value={stats.en_attente}
                icon={<Pending />}
                color={C.warning}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <StatCard
                title="Annulés"
                value={stats.annules}
                icon={<Cancel />}
                color={C.danger}
              />
            </Grid>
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
              placeholder="Rechercher un inscrit..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{
                flex: 1,
                minWidth: 200,
                maxWidth: 360,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2.5,
                  bgcolor: C.surfaceAlt,
                  "& fieldset": { borderColor: C.border },
                  "&:hover fieldset": { borderColor: C.indigo },
                  "&.Mui-focused fieldset": { borderColor: C.indigo },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: C.subtle }} />
                  </InputAdornment>
                ),
                endAdornment: searchTerm && (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchTerm("")}>
                      <Clear sx={{ fontSize: 18, color: C.subtle }} />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Statut</InputLabel>
              <Select
                value={filterStatut}
                onChange={(e) => setFilterStatut(e.target.value)}
                label="Statut"
                sx={{ borderRadius: 2.5 }}
                startAdornment={
                  <InputAdornment position="start">
                    <FilterList sx={{ color: C.subtle, fontSize: 18 }} />
                  </InputAdornment>
                }
              >
                <MenuItem value="all">Tous</MenuItem>
                <MenuItem value="CONFIRME">Confirmés</MenuItem>
                <MenuItem value="EN_ATTENTE">En attente</MenuItem>
                <MenuItem value="ANNULE">Annulés</MenuItem>
              </Select>
            </FormControl>
            <Box sx={{ flex: 1 }} />
            <Typography sx={{ color: C.subtle, fontSize: "0.8rem" }}>
              {filteredInscriptions.length} inscription
              {filteredInscriptions.length > 1 ? "s" : ""}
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
              <CircularProgress sx={{ color: C.indigo }} />
            </Box>
          ) : error ? (
            <Alert
              severity="error"
              sx={{ borderRadius: 3, animation: `${fadeSlideUp} 0.4s ease both` }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={fetchData}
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
                        "Participant",
                        "Contact",
                        "Date d'inscription",
                        "Statut",
                        "Actions",
                      ].map((h, i) => (
                        <TableCell
                          key={h}
                          align={i === 3 ? "center" : i === 4 ? "right" : "left"}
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
                    {paginatedInscriptions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center" sx={{ py: 8 }}>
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
                            <Person sx={{ fontSize: 24, color: C.subtle }} />
                          </Box>
                          <Typography
                            sx={{ color: C.textSec, fontWeight: 600, mb: 0.5 }}
                          >
                            Aucune inscription
                          </Typography>
                          <Typography sx={{ color: C.subtle, fontSize: "0.85rem" }}>
                            {searchTerm || filterStatut !== "all"
                              ? "Aucune inscription ne correspond à vos critères"
                              : "Aucune inscription pour cet événement"}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedInscriptions.map((inscription, idx) => {
                        const statut = getStatutChip(inscription.statut);
                        return (
                          <TableRow
                            key={inscription.id}
                            sx={{
                              animation: `${fadeSlideUp} 0.35s ease ${idx * 40}ms both`,
                              transition: "background 0.15s",
                              "&:hover": { bgcolor: alpha(C.indigo, 0.025) },
                            }}
                          >
                            <TableCell>
                              <Box
                                sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                              >
                                <Avatar
                                  sx={{
                                    bgcolor: alpha(C.indigo, 0.1),
                                    color: C.indigo,
                                    width: 40,
                                    height: 40,
                                    fontWeight: 700,
                                    fontSize: "0.85rem",
                                    transition: "transform 0.2s",
                                    "&:hover": { transform: "scale(1.06)" },
                                  }}
                                >
                                  {inscription.prenom?.[0] || "?"}
                                </Avatar>
                                <Box>
                                  <Typography
                                    sx={{
                                      fontWeight: 600,
                                      color: C.text,
                                      fontSize: "0.875rem",
                                    }}
                                  >
                                    {inscription.prenom} {inscription.nom}
                                  </Typography>
                                  <Typography
                                    sx={{ color: C.subtle, fontSize: "0.72rem" }}
                                  >
                                    {inscription.email}
                                  </Typography>
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Box
                                sx={{
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: 0.4,
                                }}
                              >
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 0.7,
                                  }}
                                >
                                  <Phone sx={{ fontSize: 13, color: C.subtle }} />
                                  <Typography
                                    sx={{ color: C.textSec, fontSize: "0.82rem" }}
                                  >
                                    {inscription.telephone || "Non renseigné"}
                                  </Typography>
                                </Box>
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 0.7,
                                  }}
                                >
                                  <Email sx={{ fontSize: 13, color: C.subtle }} />
                                  <Typography
                                    sx={{ color: C.textSec, fontSize: "0.82rem" }}
                                  >
                                    {inscription.email}
                                  </Typography>
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Typography
                                sx={{ color: C.textSec, fontSize: "0.85rem" }}
                              >
                                {formatDate(inscription.date_inscription)}
                              </Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                icon={statut.icon}
                                label={statut.label}
                                size="small"
                                sx={{
                                  bgcolor: statut.bg,
                                  color: statut.color,
                                  fontWeight: 600,
                                  fontSize: "0.7rem",
                                  borderRadius: 1.5,
                                }}
                              />
                            </TableCell>
                            <TableCell align="right">
                              <Tooltip title="Voir les détails" arrow>
                                <IconButton
                                  size="small"
                                  onClick={() =>
                                    navigate(`/admin/inscriptions/${inscription.id}`)
                                  }
                                  sx={{
                                    color: C.muted,
                                    "&:hover": {
                                      color: C.indigo,
                                      bgcolor: C.indigoSoft,
                                    },
                                  }}
                                >
                                  <Visibility fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Plus d'options" arrow>
                                <IconButton
                                  size="small"
                                  onClick={(e) => handleMenuOpen(e, inscription)}
                                  sx={{
                                    color: C.muted,
                                    "&:hover": {
                                      color: C.indigo,
                                      bgcolor: C.indigoSoft,
                                    },
                                  }}
                                >
                                  <MoreVert fontSize="small" />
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

              {filteredInscriptions.length > 0 && (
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
                    {Math.min(page * rowsPerPage, filteredInscriptions.length)} sur{" "}
                    {filteredInscriptions.length}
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
                          bgcolor: C.indigo,
                          color: "#fff",
                          "&:hover": { bgcolor: "#4F46E5" },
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

      {/* Context menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            borderRadius: 2.5,
            boxShadow: "0 8px 24px rgba(15,23,42,0.1)",
            minWidth: 200,
          },
        }}
      >
        {selectedInscription?.statut === "EN_ATTENTE" && (
          <MenuItem onClick={() => handleDialogOpen(selectedInscription, "confirm")}>
            <CheckCircle sx={{ mr: 1.5, fontSize: 20, color: C.success }} />
            Confirmer l'inscription
          </MenuItem>
        )}
        {selectedInscription?.statut !== "ANNULE" && (
          <MenuItem onClick={() => handleDialogOpen(selectedInscription, "cancel")}>
            <Cancel sx={{ mr: 1.5, fontSize: 20, color: C.danger }} />
            Annuler l'inscription
          </MenuItem>
        )}
        <MenuItem onClick={handleMenuClose}>
          <Visibility sx={{ mr: 1.5, fontSize: 20, color: C.muted }} />
          Voir les détails
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleMenuClose} sx={{ color: C.danger }}>
          <Delete sx={{ mr: 1.5, fontSize: 20, color: C.danger }} />
          Supprimer
        </MenuItem>
      </Menu>

      {/* Confirm dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleDialogClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3.5 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: C.text }}>
          {dialogAction === "confirm"
            ? "Confirmer l'inscription"
            : "Annuler l'inscription"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: C.textSec }}>
            {dialogAction === "confirm"
              ? `Confirmer l'inscription de ${selectedInscription?.prenom} ${selectedInscription?.nom} ?`
              : `Annuler l'inscription de ${selectedInscription?.prenom} ${selectedInscription?.nom} ?`}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 0 }}>
          <Button
            onClick={handleDialogClose}
            sx={{ textTransform: "none", color: C.muted }}
          >
            Annuler
          </Button>
          <Button
            onClick={dialogAction === "confirm" ? handleConfirm : handleAnnuler}
            variant="contained"
            startIcon={dialogAction === "confirm" ? <CheckCircle /> : <Cancel />}
            sx={{
              bgcolor: dialogAction === "confirm" ? C.success : C.danger,
              textTransform: "none",
              borderRadius: 2.5,
              px: 3,
              "&:hover": {
                bgcolor: dialogAction === "confirm" ? "#047857" : "#B91C1C",
              },
            }}
          >
            {dialogAction === "confirm" ? "Confirmer" : "Annuler"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarSeverity}
          sx={{ borderRadius: 2.5 }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default InscriptionsList;
