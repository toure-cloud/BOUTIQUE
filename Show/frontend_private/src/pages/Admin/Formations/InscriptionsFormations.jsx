import { logger } from "../../../lib/logger";
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import {
  Box, Typography, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, IconButton, CircularProgress, Alert, TextField,
  InputAdornment, Avatar, Tooltip, Pagination, Snackbar, Dialog, DialogTitle,
  DialogContent, DialogContentText, DialogActions, Stack, Paper, Grid,
  alpha, keyframes, List, ListItemButton, ListItemIcon, ListItemText, Badge,
} from "@mui/material";
import {
  Search, Visibility, Refresh, School, CheckCircle, Cancel, Clear,
  Email, Phone, QrCode, Delete, Close, Person, CalendarToday,
  AccessTime, Menu as MenuIcon, ChevronLeft, Notifications, ExitToApp,
  Spa, ReceiptLong, Storefront, Event, VideoLibrary, Dashboard as DashboardIcon,
  Info,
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
              "&:hover": {
                bgcolor: alpha(C.emerald, 0.12),
                color: C.emerald,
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
   MAIN — InscriptionsFormations
═══════════════════════════════════════════════════════════════ */
const InscriptionsFormations = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, logout, loading: authLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [inscriptions, setInscriptions] = useState([]);
  const [filteredInscriptions, setFilteredInscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(10);

  const [selectedInscription, setSelectedInscription] = useState(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [actionType, setActionType] = useState("");
  const [processing, setProcessing] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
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
    if (isAdmin) fetchInscriptions();
  }, [isAdmin]);

  const fetchInscriptions = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getInscriptionsFormations();
      let list = data?.results || (Array.isArray(data) ? data : []);
      list = list.filter((ins) => ins.client !== null);
      setInscriptions(list);
      setFilteredInscriptions(list);
    } catch {
      setError("Impossible de charger les inscriptions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = inscriptions;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      result = result.filter((ins) => {
        const client = ins.client_details || {};
        const formation = ins.formation_details || {};
        return (
          client.nom?.toLowerCase().includes(q) ||
          client.prenom?.toLowerCase().includes(q) ||
          client.email?.toLowerCase().includes(q) ||
          formation.titre?.toLowerCase().includes(q)
        );
      });
    }
    setFilteredInscriptions(result);
    setPage(1);
  }, [searchTerm, inscriptions]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleViewDetails = (inscription) => {
    setSelectedInscription(inscription);
    setDetailDialogOpen(true);
  };

  const handleAction = (inscription, type) => {
    setSelectedInscription(inscription);
    setActionType(type);
    setActionDialogOpen(true);
  };

  const handleActionConfirm = async () => {
    setProcessing(true);
    try {
      const ins = selectedInscription;

      if (actionType === "valider") {
        const response = await adminService.validerPaiementInscription(ins.id);
        logger.log("🟢 Valider:", response);
        setSnackbar({
          open: true,
          message: `Inscription validée pour ${ins.client_details?.prenom || ""} ${ins.client_details?.nom || ""}`,
          severity: "success",
        });
      } else if (actionType === "generer_code") {
        const response = await adminService.genererCodeAcces(ins.id);
        logger.log("🟢 Code généré:", response);
        setSnackbar({
          open: true,
          message: `Code d'accès généré : ${response.code || "OK"}`,
          severity: "success",
        });
      } else if (actionType === "refuser") {
        const response = await adminService.refuserInscription(ins.id);
        logger.log("🟢 Refuser:", response);
        setSnackbar({
          open: true,
          message: `Inscription refusée pour ${ins.client_details?.prenom || ""} ${ins.client_details?.nom || ""}`,
          severity: "warning",
        });
      } else if (actionType === "supprimer") {
        await adminService.deleteInscription(ins.id);
        setSnackbar({
          open: true,
          message: "Inscription supprimée",
          severity: "success",
        });
      }

      setActionDialogOpen(false);
      setSelectedInscription(null);
      await fetchInscriptions();
    } catch (err) {
      logger.error("🔴 Erreur:", err.response?.data || err);
      const msg =
        err.response?.data?.error ||
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Erreur lors de l'action";
      setSnackbar({ open: true, message: msg, severity: "error" });
    } finally {
      setProcessing(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    try {
      return new Date(dateString).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "—";
    }
  };

  const getStatutConfig = (statut) => {
    switch (statut) {
      case "EN_ATTENTE":
        return { label: "En attente", color: C.warning };
      case "PAYEE":
        return { label: "Payée", color: C.success };
      case "ANNULEE":
        return { label: "Annulée", color: C.danger };
      case "REMBOURSEE":
        return { label: "Remboursée", color: C.indigo };
      default:
        return { label: statut || "Inconnu", color: C.muted };
    }
  };

  const paginated = filteredInscriptions.slice(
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
          onRefresh={fetchInscriptions}
          title="Inscriptions formations"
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
                background: `linear-gradient(135deg, ${C.emerald}, ${C.indigo})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: `0 4px 12px ${alpha(C.emerald, 0.3)}`,
              }}
            >
              <School sx={{ color: "#fff", fontSize: 22 }} />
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
                Inscriptions formations
              </Typography>
              <Typography sx={{ color: C.muted, fontSize: "0.8rem", mt: 0.25 }}>
                {filteredInscriptions.length} inscription
                {filteredInscriptions.length > 1 ? "s" : ""}
              </Typography>
            </Box>
          </Box>

          {/* Search */}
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
              animation: `${fadeSlideUp} 0.4s ease 0.05s both`,
            }}
          >
            <TextField
              size="small"
              placeholder="Rechercher par nom, email ou formation..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{
                flex: 1,
                minWidth: 260,
                maxWidth: 420,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2.5,
                  bgcolor: C.surfaceAlt,
                  "& fieldset": { borderColor: C.border },
                  "&:hover fieldset": { borderColor: C.emerald },
                  "&.Mui-focused fieldset": { borderColor: C.emerald },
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
            <Tooltip title="Actualiser" arrow>
              <IconButton
                onClick={fetchInscriptions}
                sx={{
                  color: C.muted,
                  bgcolor: C.surfaceAlt,
                  borderRadius: 2,
                  width: 40,
                  height: 40,
                  "&:hover": {
                    bgcolor: alpha(C.emerald, 0.12),
                    color: C.emerald,
                  },
                }}
              >
                <Refresh sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
            <Box sx={{ flex: 1 }} />
            <Typography sx={{ color: C.subtle, fontSize: "0.8rem" }}>
              {filteredInscriptions.length} résultat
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
              <CircularProgress sx={{ color: C.emerald }} />
            </Box>
          ) : error ? (
            <Alert
              severity="error"
              sx={{ borderRadius: 3, animation: `${fadeSlideUp} 0.4s ease both` }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={fetchInscriptions}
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
                animation: `${fadeSlideUp} 0.4s ease 0.1s both`,
              }}
            >
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: C.surfaceAlt }}>
                      {[
                        "Client",
                        "Contact",
                        "Formation",
                        "Montant",
                        "Statut",
                        "Date",
                        "Actions",
                      ].map((h, i) => (
                        <TableCell
                          key={h}
                          align={
                            i === 3 || i === 4 || i === 5 || i === 6
                              ? "center"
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
                        <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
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
                            <School sx={{ fontSize: 24, color: C.subtle }} />
                          </Box>
                          <Typography
                            sx={{ color: C.textSec, fontWeight: 600, mb: 0.5 }}
                          >
                            Aucune inscription
                          </Typography>
                          <Typography
                            sx={{ color: C.subtle, fontSize: "0.85rem" }}
                          >
                            {searchTerm
                              ? "Aucun résultat"
                              : "Aucune inscription pour le moment"}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginated.map((inscription, idx) => {
                        const client = inscription.client_details || {};
                        const formation = inscription.formation_details || {};
                        const statutCfg = getStatutConfig(inscription.statut);

                        return (
                          <TableRow
                            key={inscription.id}
                            sx={{
                              animation: `${fadeSlideUp} 0.35s ease ${idx * 40}ms both`,
                              transition: "background 0.15s",
                              "&:hover": {
                                bgcolor: alpha(C.emerald, 0.025),
                              },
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
                                  sx={{
                                    width: 40,
                                    height: 40,
                                    bgcolor: alpha(C.indigo, 0.1),
                                    color: C.indigo,
                                    fontSize: "0.85rem",
                                    fontWeight: 700,
                                  }}
                                >
                                  {client.prenom?.[0]}
                                  {client.nom?.[0]}
                                </Avatar>
                                <Box>
                                  <Typography
                                    sx={{
                                      fontWeight: 600,
                                      color: C.text,
                                      fontSize: "0.9rem",
                                    }}
                                  >
                                    {client.prenom || "—"} {client.nom || ""}
                                  </Typography>
                                  <Typography
                                    sx={{
                                      color: C.subtle,
                                      fontSize: "0.75rem",
                                    }}
                                  >
                                    ID #{client.id || "N/A"}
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
                                    gap: 0.6,
                                  }}
                                >
                                  <Email
                                    sx={{ fontSize: 14, color: C.subtle }}
                                  />
                                  <Typography
                                    sx={{
                                      fontSize: "0.82rem",
                                      color: C.textSec,
                                    }}
                                  >
                                    {client.email || "—"}
                                  </Typography>
                                </Box>
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 0.6,
                                  }}
                                >
                                  <Phone
                                    sx={{ fontSize: 14, color: C.subtle }}
                                  />
                                  <Typography
                                    sx={{
                                      fontSize: "0.82rem",
                                      color: C.textSec,
                                    }}
                                  >
                                    {client.telephone || "—"}
                                  </Typography>
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Typography
                                sx={{
                                  fontWeight: 500,
                                  color: C.text,
                                  fontSize: "0.875rem",
                                }}
                              >
                                {formation.titre || "Formation inconnue"}
                              </Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Typography
                                sx={{
                                  fontWeight: 700,
                                  fontSize: "0.9rem",
                                  color: C.text,
                                }}
                              >
                                {inscription.montant || formation.prix || 0}{" "}
                                CFA
                              </Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                label={statutCfg.label}
                                size="small"
                                sx={{
                                  height: 24,
                                  fontWeight: 600,
                                  fontSize: "0.72rem",
                                  borderRadius: 1.5,
                                  bgcolor: alpha(statutCfg.color, 0.12),
                                  color: statutCfg.color,
                                }}
                              />
                              {inscription.code_acces && (
                                <Chip
                                  label="Code OK"
                                  size="small"
                                  sx={{
                                    height: 22,
                                    ml: 0.5,
                                    fontWeight: 600,
                                    fontSize: "0.65rem",
                                    borderRadius: 1.5,
                                    bgcolor: alpha(C.success, 0.12),
                                    color: C.success,
                                  }}
                                />
                              )}
                            </TableCell>
                            <TableCell align="center">
                              <Typography
                                sx={{ color: C.subtle, fontSize: "0.8rem" }}
                              >
                                {formatDate(inscription.date_inscription)}
                              </Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Stack
                                direction="row"
                                spacing={0.5}
                                justifyContent="center"
                              >
                                {inscription.statut === "EN_ATTENTE" && (
                                  <>
                                    <Tooltip title="Valider" arrow>
                                      <IconButton
                                        size="small"
                                        onClick={() =>
                                          handleAction(inscription, "valider")
                                        }
                                        sx={{ color: C.success }}
                                      >
                                        <CheckCircle fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                    <Tooltip title="Refuser" arrow>
                                      <IconButton
                                        size="small"
                                        onClick={() =>
                                          handleAction(inscription, "refuser")
                                        }
                                        sx={{ color: C.danger }}
                                      >
                                        <Cancel fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                  </>
                                )}
                                {inscription.statut === "PAYEE" &&
                                  !inscription.code_acces && (
                                    <Tooltip
                                      title="Générer le code d'accès"
                                      arrow
                                    >
                                      <IconButton
                                        size="small"
                                        onClick={() =>
                                          handleAction(
                                            inscription,
                                            "generer_code"
                                          )
                                        }
                                        sx={{ color: C.indigo }}
                                      >
                                        <QrCode fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                  )}
                                <Tooltip title="Voir les détails" arrow>
                                  <IconButton
                                    size="small"
                                    onClick={() =>
                                      handleViewDetails(inscription)
                                    }
                                    sx={{
                                      color: C.indigo,
                                      "&:hover": { bgcolor: C.indigoSoft },
                                    }}
                                  >
                                    <Visibility fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Supprimer" arrow>
                                  <IconButton
                                    size="small"
                                    onClick={() =>
                                      handleAction(inscription, "supprimer")
                                    }
                                    sx={{ color: C.danger }}
                                  >
                                    <Delete fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </Stack>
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
                    {Math.min(
                      page * rowsPerPage,
                      filteredInscriptions.length
                    )}{" "}
                    sur {filteredInscriptions.length}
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
                          bgcolor: C.emerald,
                          color: "#fff",
                          "&:hover": { bgcolor: "#059669" },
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

      {/* Modal détails */}
      <Dialog
        open={detailDialogOpen}
        onClose={() => setDetailDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3.5, overflow: "hidden" } }}
      >
        {selectedInscription &&
          (() => {
            const client = selectedInscription.client_details || {};
            const formation = selectedInscription.formation_details || {};
            const statutCfg = getStatutConfig(selectedInscription.statut);
            return (
              <>
                <DialogTitle
                  sx={{
                    bgcolor: C.sideBg,
                    color: "#fff",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    py: 2.5,
                  }}
                >
                  <Box
                    sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                  >
                    <Info sx={{ fontSize: 24 }} />
                    <Typography sx={{ fontWeight: 700, fontSize: "1.1rem" }}>
                      Détails de l'inscription #{selectedInscription.id}
                    </Typography>
                  </Box>
                  <IconButton
                    onClick={() => setDetailDialogOpen(false)}
                    sx={{ color: "#fff" }}
                  >
                    <Close />
                  </IconButton>
                </DialogTitle>

                <DialogContent sx={{ p: 3 }}>
                  <Box sx={{ textAlign: "center", mb: 3 }}>
                    <Chip
                      label={statutCfg.label}
                      sx={{
                        bgcolor: alpha(statutCfg.color, 0.12),
                        color: statutCfg.color,
                        fontWeight: 700,
                        fontSize: "0.85rem",
                        height: 32,
                        px: 2,
                        borderRadius: 1.5,
                      }}
                    />
                  </Box>

                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.5,
                      borderRadius: 2.5,
                      border: `1px solid ${C.border}`,
                      mb: 2.5,
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mb: 2,
                      }}
                    >
                      <Person sx={{ color: C.indigo, fontSize: 20 }} />
                      <Typography
                        sx={{
                          fontWeight: 700,
                          color: C.text,
                          fontSize: "1rem",
                        }}
                      >
                        Informations Client
                      </Typography>
                    </Box>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                          }}
                        >
                          <Avatar
                            sx={{
                              bgcolor: alpha(C.indigo, 0.1),
                              color: C.indigo,
                              width: 44,
                              height: 44,
                              fontWeight: 700,
                            }}
                          >
                            {client.prenom?.[0]}
                            {client.nom?.[0]}
                          </Avatar>
                          <Box>
                            <Typography
                              sx={{
                                fontWeight: 600,
                                color: C.text,
                                fontSize: "0.95rem",
                              }}
                            >
                              {client.prenom} {client.nom}
                            </Typography>
                            <Typography
                              sx={{ color: C.subtle, fontSize: "0.78rem" }}
                            >
                              ID #{client.id}
                            </Typography>
                          </Box>
                        </Box>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography
                          sx={{
                            color: C.subtle,
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            mb: 0.3,
                          }}
                        >
                          EMAIL
                        </Typography>
                        <Typography
                          sx={{ color: C.text, fontSize: "0.85rem" }}
                        >
                          {client.email || "—"}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography
                          sx={{
                            color: C.subtle,
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            mb: 0.3,
                          }}
                        >
                          TÉLÉPHONE
                        </Typography>
                        <Typography
                          sx={{ color: C.text, fontSize: "0.85rem" }}
                        >
                          {client.telephone || "—"}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography
                          sx={{
                            color: C.subtle,
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            mb: 0.3,
                          }}
                        >
                          ADRESSE
                        </Typography>
                        <Typography
                          sx={{ color: C.text, fontSize: "0.85rem" }}
                        >
                          {client.adresse || "—"}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Paper>

                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.5,
                      borderRadius: 2.5,
                      border: `1px solid ${C.border}`,
                      mb: 2.5,
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mb: 2,
                      }}
                    >
                      <School sx={{ color: C.emerald, fontSize: 20 }} />
                      <Typography
                        sx={{
                          fontWeight: 700,
                          color: C.text,
                          fontSize: "1rem",
                        }}
                      >
                        Formation
                      </Typography>
                    </Box>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <Typography
                          sx={{
                            color: C.subtle,
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            mb: 0.3,
                          }}
                        >
                          TITRE
                        </Typography>
                        <Typography
                          sx={{
                            color: C.text,
                            fontSize: "0.95rem",
                            fontWeight: 600,
                          }}
                        >
                          {formation.titre || "—"}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography
                          sx={{
                            color: C.subtle,
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            mb: 0.3,
                          }}
                        >
                          PRIX
                        </Typography>
                        <Typography
                          sx={{
                            color: C.text,
                            fontSize: "0.9rem",
                            fontWeight: 700,
                          }}
                        >
                          {formation.prix || 0} CFA
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography
                          sx={{
                            color: C.subtle,
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            mb: 0.3,
                          }}
                        >
                          DURÉE
                        </Typography>
                        <Typography
                          sx={{ color: C.text, fontSize: "0.9rem" }}
                        >
                          {formation.duree || "—"}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Paper>

                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.5,
                      borderRadius: 2.5,
                      border: `1px solid ${C.border}`,
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mb: 2,
                      }}
                    >
                      <Info sx={{ color: C.warning, fontSize: 20 }} />
                      <Typography
                        sx={{
                          fontWeight: 700,
                          color: C.text,
                          fontSize: "1rem",
                        }}
                      >
                        Détails de l'inscription
                      </Typography>
                    </Box>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <Typography
                          sx={{
                            color: C.subtle,
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            mb: 0.3,
                          }}
                        >
                          MONTANT PAYÉ
                        </Typography>
                        <Typography
                          sx={{
                            color: C.success,
                            fontSize: "1rem",
                            fontWeight: 700,
                          }}
                        >
                          {selectedInscription.montant || 0} CFA
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography
                          sx={{
                            color: C.subtle,
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            mb: 0.3,
                          }}
                        >
                          DATE D'INSCRIPTION
                        </Typography>
                        <Typography
                          sx={{
                            color: C.text,
                            fontSize: "0.85rem",
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                          }}
                        >
                          <CalendarToday sx={{ fontSize: 14 }} />{" "}
                          {formatDate(selectedInscription.date_inscription)}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography
                          sx={{
                            color: C.subtle,
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            mb: 0.3,
                          }}
                        >
                          RÉFÉRENCE PAIEMENT
                        </Typography>
                        <Typography
                          sx={{ color: C.text, fontSize: "0.85rem" }}
                        >
                          {selectedInscription.reference_paiement || "—"}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography
                          sx={{
                            color: C.subtle,
                            fontSize: "0.75rem",
                            fontWeight: 600,
                            mb: 0.3,
                          }}
                        >
                          CODE D'ACCÈS
                        </Typography>
                        {selectedInscription.code_acces ? (
                          <Chip
                            label={`🔑 ${
                              selectedInscription.code_acces?.code ||
                              selectedInscription.code_acces
                            }`}
                            sx={{
                              bgcolor: alpha(C.success, 0.12),
                              color: C.success,
                              fontWeight: 700,
                              fontSize: "0.78rem",
                              borderRadius: 1.5,
                            }}
                          />
                        ) : (
                          <Typography
                            sx={{ color: C.subtle, fontSize: "0.85rem" }}
                          >
                            Non généré
                          </Typography>
                        )}
                      </Grid>
                      {selectedInscription.notes && (
                        <Grid item xs={12}>
                          <Typography
                            sx={{
                              color: C.subtle,
                              fontSize: "0.75rem",
                              fontWeight: 600,
                              mb: 0.3,
                            }}
                          >
                            NOTES
                          </Typography>
                          <Paper
                            elevation={0}
                            sx={{
                              p: 1.5,
                              bgcolor: C.surfaceAlt,
                              borderRadius: 2,
                            }}
                          >
                            <Typography
                              sx={{
                                color: C.textSec,
                                fontSize: "0.85rem",
                                fontStyle: "italic",
                              }}
                            >
                              {selectedInscription.notes}
                            </Typography>
                          </Paper>
                        </Grid>
                      )}
                    </Grid>
                  </Paper>
                </DialogContent>

                <DialogActions
                  sx={{
                    px: 3,
                    py: 2,
                    borderTop: `1px solid ${C.border}`,
                  }}
                >
                  <Button
                    onClick={() => setDetailDialogOpen(false)}
                    sx={{ textTransform: "none", color: C.muted }}
                  >
                    Fermer
                  </Button>
                  {selectedInscription.statut === "EN_ATTENTE" && (
                    <Button
                      variant="contained"
                      onClick={() => {
                        setDetailDialogOpen(false);
                        handleAction(selectedInscription, "valider");
                      }}
                      startIcon={<CheckCircle />}
                      sx={{
                        bgcolor: C.success,
                        textTransform: "none",
                        borderRadius: 2,
                        fontWeight: 600,
                        "&:hover": { bgcolor: "#047857" },
                      }}
                    >
                      Valider
                    </Button>
                  )}
                </DialogActions>
              </>
            );
          })()}
      </Dialog>

      {/* Modal confirmation action */}
      <Dialog
        open={actionDialogOpen}
        onClose={() => setActionDialogOpen(false)}
        PaperProps={{ sx: { borderRadius: 3.5 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: C.text }}>
          {actionType === "valider" && "Valider l'inscription"}
          {actionType === "refuser" && "Refuser l'inscription"}
          {actionType === "generer_code" && "Générer le code d'accès"}
          {actionType === "supprimer" && "Supprimer l'inscription"}
        </DialogTitle>
        <DialogContent>
          {selectedInscription && (
            <DialogContentText sx={{ color: C.textSec }}>
              {actionType === "valider" && (
                <>
                  Valider l'inscription de{" "}
                  <strong>
                    {selectedInscription.client_details?.prenom}{" "}
                    {selectedInscription.client_details?.nom}
                  </strong>{" "}
                  à la formation{" "}
                  <strong>
                    "{selectedInscription.formation_details?.titre}"
                  </strong>{" "}
                  ?
                </>
              )}
              {actionType === "refuser" && (
                <>
                  Refuser l'inscription de{" "}
                  <strong>
                    {selectedInscription.client_details?.prenom}{" "}
                    {selectedInscription.client_details?.nom}
                  </strong>{" "}
                  ?
                </>
              )}
              {actionType === "generer_code" && (
                <>
                  Un code d'accès va être généré pour{" "}
                  <strong>
                    {selectedInscription.client_details?.prenom}{" "}
                    {selectedInscription.client_details?.nom}
                  </strong>
                  .
                </>
              )}
              {actionType === "supprimer" && (
                <>
                  <strong>Attention :</strong> Vous êtes sur le point de
                  supprimer définitivement l'inscription de{" "}
                  <strong>
                    {selectedInscription.client_details?.prenom}{" "}
                    {selectedInscription.client_details?.nom}
                  </strong>{" "}
                  à la formation{" "}
                  <strong>
                    "{selectedInscription.formation_details?.titre}"
                  </strong>
                  .
                  <br />
                  <br />
                  Cette action est <strong>irréversible</strong>.
                </>
              )}
            </DialogContentText>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setActionDialogOpen(false)}
            sx={{ textTransform: "none", color: C.muted }}
          >
            Annuler
          </Button>
          <Button
            onClick={handleActionConfirm}
            variant="contained"
            disabled={processing}
            sx={{
              bgcolor:
                actionType === "refuser" || actionType === "supprimer"
                  ? C.danger
                  : C.success,
              textTransform: "none",
              borderRadius: 2,
              fontWeight: 600,
              boxShadow: "none",
              "&:hover": {
                bgcolor:
                  actionType === "refuser" || actionType === "supprimer"
                    ? "#B91C1C"
                    : "#047857",
                boxShadow: "none",
              },
            }}
          >
            {processing ? (
              <CircularProgress size={18} color="inherit" />
            ) : (
              "Confirmer"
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

export default InscriptionsFormations;
