import { logger } from "../../../lib/logger";
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import {
  Box, Typography, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, Avatar, CircularProgress, Alert, FormControl,
  InputLabel, Select, MenuItem, IconButton, Tooltip, Dialog, DialogTitle,
  DialogContent, DialogActions, Divider, Stack, Snackbar, Paper, alpha,
  keyframes, List, ListItemButton, ListItemIcon, ListItemText, Badge,
  InputAdornment, TextField,
} from "@mui/material";
import {
  Refresh, Visibility, Close, Phone, Email, CheckCircle, Cancel,
  AccessTime, Menu as MenuIcon, ChevronLeft, Notifications, ExitToApp,
  Spa, ReceiptLong, Storefront, Event, VideoLibrary, Dashboard as DashboardIcon,
  Search, Clear, FilterList,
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

const typeColors = {
  FEMME: { color: C.pink, label: "Relooking Femme" },
  HOMME: { color: C.blue, label: "Relooking Homme" },
  ATELIER: { color: C.emerald, label: "Atelier Relooking" },
};

const statutColors = {
  EN_ATTENTE: { color: C.warning, label: "En attente" },
  CONFIRME: { color: C.success, label: "Confirmé" },
  ANNULE: { color: C.danger, label: "Annulé" },
};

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
                bgcolor: alpha(C.pink, 0.12),
                color: C.pink,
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
              "&:hover": { bgcolor: alpha(C.pink, 0.12), color: C.pink },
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
   MAIN — InscriptionsRelooking
═══════════════════════════════════════════════════════════════ */
const InscriptionsRelooking = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, logout, loading: authLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [inscriptions, setInscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterType, setFilterType] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selected, setSelected] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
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
  }, [isAdmin, filterType]);

  const fetchInscriptions = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (filterType !== "all") params.type = filterType;
      const data = await adminService.getInscriptionsRelooking(params);
      setInscriptions(data.results || data || []);
    } catch (err) {
      logger.error(err);
      setError("Erreur lors du chargement des inscriptions");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleViewDetails = async (inscription) => {
    setSelected(inscription);
    setDetailOpen(true);
    setDetailLoading(true);
    try {
      const details = await adminService.getInscriptionRelookingById(inscription.id);
      setSelected(details);
    } catch (err) {
      logger.error(err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCloseDetails = () => {
    setDetailOpen(false);
    setSelected(null);
  };

  const handleUpdateStatut = async (id, statut) => {
    try {
      await adminService.updateInscriptionRelooking(id, { statut });
      setSnackbar({
        open: true,
        message: `Statut mis à jour : ${statutColors[statut]?.label || statut}`,
        severity: "success",
      });
      fetchInscriptions();
      handleCloseDetails();
    } catch (err) {
      setSnackbar({
        open: true,
        message: "Erreur lors de la mise à jour",
        severity: "error",
      });
    }
  };

  const formatDate = (date) => {
    if (!date) return "Non précisée";
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const filtered = inscriptions.filter((ins) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      ins.prenom?.toLowerCase().includes(q) ||
      ins.nom?.toLowerCase().includes(q) ||
      ins.email?.toLowerCase().includes(q) ||
      ins.telephone?.includes(searchTerm) ||
      ins.rubrique_nom?.toLowerCase().includes(q) ||
      ins.atelier_nom?.toLowerCase().includes(q)
    );
  });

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
          title="Inscriptions Relooking"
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
                background: `linear-gradient(135deg, ${C.pink}, ${C.violet})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: `0 4px 12px ${alpha(C.pink, 0.3)}`,
              }}
            >
              <Spa sx={{ color: "#fff", fontSize: 22 }} />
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
                Inscriptions Relooking
              </Typography>
              <Typography sx={{ color: C.muted, fontSize: "0.8rem", mt: 0.25 }}>
                {filtered.length} inscription{filtered.length > 1 ? "s" : ""}
              </Typography>
            </Box>
          </Box>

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
              animation: `${fadeSlideUp} 0.4s ease 0.05s both`,
            }}
          >
            <TextField
              size="small"
              placeholder="Rechercher par nom, email, téléphone..."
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
                  "&:hover fieldset": { borderColor: C.pink },
                  "&.Mui-focused fieldset": { borderColor: C.pink },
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
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel>Type de relooking</InputLabel>
              <Select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                label="Type de relooking"
                sx={{ borderRadius: 2.5, bgcolor: C.surfaceAlt }}
                startAdornment={
                  <InputAdornment position="start">
                    <FilterList sx={{ color: C.subtle, fontSize: 18 }} />
                  </InputAdornment>
                }
              >
                <MenuItem value="all">Tous</MenuItem>
                <MenuItem value="FEMME">Relooking Femme</MenuItem>
                <MenuItem value="HOMME">Relooking Homme</MenuItem>
                <MenuItem value="ATELIER">Atelier Relooking</MenuItem>
              </Select>
            </FormControl>
            <Tooltip title="Actualiser" arrow>
              <IconButton
                onClick={fetchInscriptions}
                sx={{
                  color: C.muted,
                  bgcolor: C.surfaceAlt,
                  borderRadius: 2,
                  width: 40,
                  height: 40,
                  "&:hover": { bgcolor: alpha(C.pink, 0.12), color: C.pink },
                }}
              >
                <Refresh sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
            <Box sx={{ flex: 1 }} />
            <Typography sx={{ color: C.subtle, fontSize: "0.8rem" }}>
              {filtered.length} résultat{filtered.length > 1 ? "s" : ""}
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
              <CircularProgress sx={{ color: C.pink }} />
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
          ) : filtered.length === 0 ? (
            <Paper
              elevation={0}
              sx={{
                py: 8,
                px: 3,
                textAlign: "center",
                borderRadius: 3.5,
                border: `1px solid ${C.border}`,
                boxShadow: C.shadow,
                animation: `${fadeSlideUp} 0.4s ease both`,
              }}
            >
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
                <Spa sx={{ fontSize: 24, color: C.subtle }} />
              </Box>
              <Typography sx={{ color: C.textSec, fontWeight: 600, mb: 0.4 }}>
                Aucune inscription trouvée
              </Typography>
              <Typography sx={{ color: C.subtle, fontSize: "0.85rem" }}>
                {searchTerm || filterType !== "all"
                  ? "Aucun résultat pour ces critères"
                  : "Les inscriptions apparaîtront ici"}
              </Typography>
            </Paper>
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
                        "Type",
                        "Prestation",
                        "Contact",
                        "Date",
                        "Statut",
                        "Action",
                      ].map((h, i) => (
                        <TableCell
                          key={h}
                          align={i === 6 ? "center" : "left"}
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
                    {filtered.map((inscription, idx) => {
                      const typeCfg = typeColors[inscription.type] || {
                        color: C.muted,
                        label: inscription.type,
                      };
                      const statutCfg = statutColors[inscription.statut] || {
                        color: C.muted,
                        label: inscription.statut,
                      };
                      return (
                        <TableRow
                          key={inscription.id}
                          sx={{
                            animation: `${fadeSlideUp} 0.35s ease ${idx * 40}ms both`,
                            transition: "background 0.15s",
                            "&:hover": { bgcolor: alpha(C.pink, 0.025) },
                          }}
                        >
                          <TableCell>
                            <Box
                              sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                            >
                              <Avatar
                                sx={{
                                  bgcolor: alpha(C.pink, 0.12),
                                  color: C.pink,
                                  width: 40,
                                  height: 40,
                                  fontWeight: 700,
                                  fontSize: "0.85rem",
                                  transition: "transform 0.2s",
                                  "&:hover": { transform: "scale(1.06)" },
                                }}
                              >
                                {inscription.prenom?.[0]}
                                {inscription.nom?.[0]}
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
                            <Chip
                              label={typeCfg.label}
                              size="small"
                              sx={{
                                bgcolor: alpha(typeCfg.color, 0.12),
                                color: typeCfg.color,
                                fontWeight: 600,
                                fontSize: "0.7rem",
                                height: 24,
                                borderRadius: 1.5,
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography
                              sx={{
                                fontWeight: 500,
                                color: C.text,
                                fontSize: "0.85rem",
                              }}
                            >
                              {inscription.rubrique_nom ||
                                inscription.atelier_nom ||
                                "N/A"}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.6,
                              }}
                            >
                              <Phone sx={{ fontSize: 14, color: C.subtle }} />
                              <Typography
                                sx={{ color: C.textSec, fontSize: "0.82rem" }}
                              >
                                {inscription.telephone || "—"}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography
                              sx={{ color: C.textSec, fontSize: "0.85rem" }}
                            >
                              {formatDate(inscription.date_souhaitee)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={statutCfg.label}
                              size="small"
                              sx={{
                                bgcolor: alpha(statutCfg.color, 0.12),
                                color: statutCfg.color,
                                fontWeight: 600,
                                fontSize: "0.7rem",
                                height: 24,
                                borderRadius: 1.5,
                              }}
                            />
                          </TableCell>
                          <TableCell align="center">
                            <Tooltip title="Voir détails" arrow>
                              <IconButton
                                size="small"
                                onClick={() => handleViewDetails(inscription)}
                                sx={{
                                  color: C.indigo,
                                  "&:hover": { bgcolor: C.indigoSoft },
                                }}
                              >
                                <Visibility fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )}
        </Box>
      </Box>

      {/* Modal détails */}
      <Dialog
        open={detailOpen}
        onClose={handleCloseDetails}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3.5 } }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: `1px solid ${C.border}`,
          }}
        >
          <Typography sx={{ fontWeight: 700, color: C.text }}>
            Détails de l'inscription
          </Typography>
          <IconButton onClick={handleCloseDetails} size="small">
            <Close sx={{ fontSize: 20, color: C.muted }} />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {detailLoading ? (
            <Box sx={{ textAlign: "center", py: 4 }}>
              <CircularProgress sx={{ color: C.pink }} />
            </Box>
          ) : selected ? (
            <Stack spacing={2.5}>
              <Box sx={{ textAlign: "center", mb: 1 }}>
                <Avatar
                  sx={{
                    width: 72,
                    height: 72,
                    mx: "auto",
                    bgcolor: alpha(C.pink, 0.12),
                    color: C.pink,
                    fontSize: 28,
                    fontWeight: 700,
                  }}
                >
                  {selected.prenom?.[0]}
                  {selected.nom?.[0]}
                </Avatar>
                <Typography
                  sx={{ mt: 1.5, fontWeight: 700, fontSize: "1.15rem", color: C.text }}
                >
                  {selected.prenom} {selected.nom}
                </Typography>
                <Chip
                  label={
                    typeColors[selected.type]?.label || selected.type
                  }
                  size="small"
                  sx={{
                    mt: 1,
                    bgcolor: alpha(
                      typeColors[selected.type]?.color || C.muted,
                      0.12
                    ),
                    color: typeColors[selected.type]?.color || C.muted,
                    fontWeight: 600,
                    borderRadius: 1.5,
                  }}
                />
              </Box>

              <Divider />

              <Box>
                <Typography
                  sx={{
                    fontWeight: 650,
                    mb: 1,
                    color: C.text,
                    fontSize: "0.85rem",
                  }}
                >
                  Informations de contact
                </Typography>
                <Typography
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    mb: 0.5,
                    fontSize: "0.875rem",
                    color: C.textSec,
                  }}
                >
                  <Email sx={{ fontSize: 16, color: C.subtle }} /> {selected.email}
                </Typography>
                <Typography
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    fontSize: "0.875rem",
                    color: C.textSec,
                  }}
                >
                  <Phone sx={{ fontSize: 16, color: C.subtle }} />{" "}
                  {selected.telephone}
                </Typography>
              </Box>

              <Box>
                <Typography
                  sx={{
                    fontWeight: 650,
                    mb: 1,
                    color: C.text,
                    fontSize: "0.85rem",
                  }}
                >
                  Prestation
                </Typography>
                <Typography sx={{ fontSize: "0.875rem", color: C.textSec, mb: 0.4 }}>
                  <strong>Type :</strong>{" "}
                  {typeColors[selected.type]?.label || selected.type}
                </Typography>
                <Typography sx={{ fontSize: "0.875rem", color: C.textSec, mb: 0.4 }}>
                  <strong>Prestation :</strong>{" "}
                  {selected.rubrique_nom || selected.atelier_nom || "N/A"}
                </Typography>
                <Typography sx={{ fontSize: "0.875rem", color: C.textSec, mb: 0.4 }}>
                  <strong>Date souhaitée :</strong>{" "}
                  {formatDate(selected.date_souhaitee)}
                </Typography>
                {selected.nb_personnes && (
                  <Typography sx={{ fontSize: "0.875rem", color: C.textSec }}>
                    <strong>Nombre de personnes :</strong> {selected.nb_personnes}
                  </Typography>
                )}
              </Box>

              <Box>
                <Typography
                  sx={{
                    fontWeight: 650,
                    mb: 1,
                    color: C.text,
                    fontSize: "0.85rem",
                  }}
                >
                  Détails
                </Typography>
                <Typography sx={{ fontSize: "0.875rem", color: C.textSec, mb: 0.4 }}>
                  <strong>Prix :</strong> {selected.prix} CFA
                </Typography>
                <Typography sx={{ fontSize: "0.875rem", color: C.textSec }}>
                  <strong>Durée :</strong> {selected.duree || "Non précisée"}
                </Typography>
                {selected.message && (
                  <Box
                    sx={{
                      mt: 1.5,
                      p: 1.5,
                      bgcolor: C.surfaceAlt,
                      borderRadius: 2,
                      border: `1px solid ${C.borderLight}`,
                    }}
                  >
                    <Typography
                      sx={{ fontSize: "0.8rem", color: C.subtle, mb: 0.5 }}
                    >
                      Message
                    </Typography>
                    <Typography sx={{ fontSize: "0.875rem", color: C.text }}>
                      {selected.message}
                    </Typography>
                  </Box>
                )}
              </Box>

              <Box>
                <Typography
                  sx={{
                    fontWeight: 650,
                    mb: 1.25,
                    color: C.text,
                    fontSize: "0.85rem",
                  }}
                >
                  Actions statut
                </Typography>
                <Stack direction="row" spacing={1.25}>
                  <Button
                    size="small"
                    variant="contained"
                    onClick={() => handleUpdateStatut(selected.id, "CONFIRME")}
                    startIcon={<CheckCircle />}
                    sx={{
                      bgcolor: C.success,
                      textTransform: "none",
                      borderRadius: 2,
                      fontWeight: 600,
                      boxShadow: "none",
                      "&:hover": { bgcolor: "#047857" },
                    }}
                  >
                    Confirmer
                  </Button>
                  <Button
                    size="small"
                    variant="contained"
                    onClick={() => handleUpdateStatut(selected.id, "ANNULE")}
                    startIcon={<Cancel />}
                    sx={{
                      bgcolor: C.danger,
                      textTransform: "none",
                      borderRadius: 2,
                      fontWeight: 600,
                      boxShadow: "none",
                      "&:hover": { bgcolor: "#B91C1C" },
                    }}
                  >
                    Annuler
                  </Button>
                </Stack>
              </Box>
            </Stack>
          ) : (
            <Typography sx={{ color: C.muted }}>Erreur de chargement</Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button
            onClick={handleCloseDetails}
            variant="contained"
            sx={{
              bgcolor: C.indigo,
              textTransform: "none",
              borderRadius: 2.5,
              boxShadow: "none",
              "&:hover": { bgcolor: "#4F46E5" },
            }}
          >
            Fermer
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ borderRadius: 2.5 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default InscriptionsRelooking;
