import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import {
  Box, Typography, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, IconButton, CircularProgress, Alert, TextField,
  InputAdornment, Avatar, Tooltip, Pagination, Dialog, DialogTitle,
  DialogContent, DialogContentText, DialogActions, Snackbar, Paper, alpha,
  keyframes, List, ListItemButton, ListItemIcon, ListItemText, Badge,
} from "@mui/material";
import {
  Add, Search, Edit, Delete, Visibility, Refresh, People, Email, Phone,
  Clear, Dashboard as DashboardIcon, AccessTime, Menu as MenuIcon,
  ChevronLeft, Notifications, ExitToApp, Spa, ReceiptLong, Storefront,
  Event, VideoLibrary,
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

/* ═══════════════════════════════════════════════════════════════
   ANIMATIONS
═══════════════════════════════════════════════════════════════ */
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

const shimmer = keyframes`
  0%   { background-position: -200% 0; }
  100% { background-position: 200% 0; }
`;

/* ═══════════════════════════════════════════════════════════════
   NAV ITEMS
═══════════════════════════════════════════════════════════════ */
const NAV = [
  { label: "Dashboard", icon: <DashboardIcon />, path: "/admin", exact: true },
  { label: "Relooking", icon: <Spa />, path: "/admin/inscriptions-relooking", color: C.pink },
  { label: "Commandes", icon: <ReceiptLong />, path: "/admin/commandes", color: C.amber },
  { label: "Produits", icon: <Storefront />, path: "/admin/produits", color: C.violet },
  { label: "Événements", icon: <Event />, path: "/admin/evenements", color: C.blue },
  { label: "Formations", icon: <VideoLibrary />, path: "/admin/formations", color: C.emerald },
];

/* ═══════════════════════════════════════════════════════════════
   SIDEBAR
═══════════════════════════════════════════════════════════════ */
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
      {/* Logo */}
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

      {/* Nav */}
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

      {/* User footer */}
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

/* ═══════════════════════════════════════════════════════════════
   TOP BAR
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

/* ═══════════════════════════════════════════════════════════════
   MAIN — ClientsList
═══════════════════════════════════════════════════════════════ */
const ClientsList = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, logout, loading: authLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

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
    if (isAdmin) fetchClients();
  }, [isAdmin]);

  const fetchClients = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getClients();
      const list = Array.isArray(data) ? data : data.results || [];
      setClients(list);
      setFilteredClients(list);
    } catch {
      setError("Impossible de charger les clients");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = clients;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      result = result.filter(
        (c) =>
          c.nom?.toLowerCase().includes(q) ||
          c.prenom?.toLowerCase().includes(q) ||
          c.email?.toLowerCase().includes(q) ||
          c.telephone?.includes(searchTerm)
      );
    }
    setFilteredClients(result);
    setPage(1);
  }, [searchTerm, clients]);

  const handleDeleteClick = (client) => {
    setClientToDelete(client);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!clientToDelete) return;
    setDeleting(true);
    try {
      await adminService.deleteClient(clientToDelete.id);
      setSnackbar({
        open: true,
        message: `Client "${clientToDelete.prenom} ${clientToDelete.nom}" supprimé`,
        severity: "success",
      });
      fetchClients();
    } catch {
      setSnackbar({ open: true, message: "Erreur lors de la suppression", severity: "error" });
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
      setClientToDelete(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const paginatedClients = filteredClients.slice((page - 1) * rowsPerPage, page * rowsPerPage);
  const totalPages = Math.ceil(filteredClients.length / rowsPerPage);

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
          ml: { xs: `${SIDEBAR_COLLAPSED}px`, md: sidebarOpen ? `${SIDEBAR_W}px` : `${SIDEBAR_COLLAPSED}px` },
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
          onRefresh={fetchClients}
          title="Clients"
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
                  background: `linear-gradient(135deg, ${C.indigo}, ${C.violet})`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: `0 4px 12px ${alpha(C.indigo, 0.3)}`,
                }}
              >
                <People sx={{ color: "#fff", fontSize: 22 }} />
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
                  Clients
                </Typography>
                <Typography sx={{ color: C.muted, fontSize: "0.8rem", mt: 0.25 }}>
                  {clients.length} client{clients.length > 1 ? "s" : ""} au total
                </Typography>
              </Box>
            </Box>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => navigate("/admin/clients/nouveau")}
              sx={{
                bgcolor: C.indigo,
                borderRadius: 2.5,
                textTransform: "none",
                fontWeight: 600,
                px: 2.5,
                py: 1.1,
                boxShadow: `0 4px 12px ${alpha(C.indigo, 0.3)}`,
                "&:hover": {
                  bgcolor: "#4F46E5",
                  boxShadow: `0 6px 16px ${alpha(C.indigo, 0.4)}`,
                },
              }}
            >
              Ajouter un client
            </Button>
          </Box>

          {/* Search bar */}
          <Paper
            elevation={0}
            sx={{
              p: 2,
              mb: 2.5,
              borderRadius: 3.5,
              border: `1px solid ${C.border}`,
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              flexWrap: "wrap",
              boxShadow: C.shadow,
              animation: `${fadeSlideUp} 0.4s ease 0.05s both`,
            }}
          >
            <TextField
              size="small"
              placeholder="Rechercher par nom, email ou téléphone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{
                flex: 1,
                minWidth: 240,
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
                onClick={fetchClients}
                sx={{
                  color: C.muted,
                  bgcolor: C.surfaceAlt,
                  borderRadius: 2,
                  width: 40,
                  height: 40,
                  "&:hover": { bgcolor: C.indigoSoft, color: C.indigo },
                }}
              >
                <Refresh sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
            <Typography sx={{ color: C.subtle, fontSize: "0.8rem", fontWeight: 500 }}>
              {filteredClients.length} résultat{filteredClients.length > 1 ? "s" : ""}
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
                <Button color="inherit" size="small" onClick={fetchClients} startIcon={<Refresh />}>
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
                      {["Client", "Email", "Téléphone", "Statut", "Actions"].map((h, i) => (
                        <TableCell
                          key={h}
                          align={i >= 3 ? (i === 3 ? "center" : "right") : "left"}
                          sx={{
                            fontWeight: 650,
                            color: C.textSec,
                            fontSize: "0.78rem",
                            letterSpacing: "0.02em",
                            py: 1.5,
                          }}
                        >
                          {h}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedClients.length === 0 ? (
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
                            <People sx={{ fontSize: 24, color: C.subtle }} />
                          </Box>
                          <Typography sx={{ color: C.textSec, fontWeight: 600, mb: 0.4 }}>
                            Aucun client trouvé
                          </Typography>
                          <Typography sx={{ color: C.subtle, fontSize: "0.85rem" }}>
                            {searchTerm ? "Essayez un autre terme" : "Ajoutez votre premier client"}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedClients.map((client, idx) => (
                        <TableRow
                          key={client.id}
                          sx={{
                            animation: `${fadeSlideUp} 0.35s ease ${idx * 40}ms both`,
                            transition: "background 0.15s",
                            "&:hover": { bgcolor: alpha(C.indigo, 0.025) },
                          }}
                        >
                          <TableCell>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                              <Avatar
                                sx={{
                                  width: 42,
                                  height: 42,
                                  bgcolor: alpha(C.indigo, 0.12),
                                  color: C.indigo,
                                  fontSize: "0.85rem",
                                  fontWeight: 700,
                                  transition: "transform 0.2s ease",
                                  "&:hover": { transform: "scale(1.06)" },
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
                                    letterSpacing: "-0.01em",
                                  }}
                                >
                                  {client.prenom} {client.nom}
                                </Typography>
                                <Typography sx={{ color: C.subtle, fontSize: "0.72rem" }}>
                                  {client.created_at
                                    ? `Inscrit le ${new Date(client.created_at).toLocaleDateString("fr-FR")}`
                                    : ""}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.7 }}>
                              <Email sx={{ fontSize: 14, color: C.subtle }} />
                              <Typography sx={{ fontSize: "0.85rem", color: C.textSec }}>
                                {client.email || "—"}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.7 }}>
                              <Phone sx={{ fontSize: 14, color: C.subtle }} />
                              <Typography sx={{ fontSize: "0.85rem", color: C.textSec }}>
                                {client.telephone || "—"}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell align="center">
                            <Chip
                              label={client.user ? "Inscrit" : "Invité"}
                              size="small"
                              sx={{
                                height: 24,
                                fontWeight: 600,
                                fontSize: "0.7rem",
                                borderRadius: 1.5,
                                bgcolor: client.user
                                  ? alpha(C.success, 0.1)
                                  : alpha(C.warning, 0.1),
                                color: client.user ? C.success : C.warning,
                              }}
                            />
                          </TableCell>
                          <TableCell align="right">
                            <Tooltip title="Voir" arrow>
                              <IconButton
                                size="small"
                                onClick={() => navigate(`/admin/clients/${client.id}`)}
                                sx={{
                                  color: C.muted,
                                  "&:hover": { color: C.indigo, bgcolor: C.indigoSoft },
                                }}
                              >
                                <Visibility fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Modifier" arrow>
                              <IconButton
                                size="small"
                                onClick={() => navigate(`/admin/clients/${client.id}/edit`)}
                                sx={{
                                  color: C.muted,
                                  "&:hover": { color: C.indigo, bgcolor: C.indigoSoft },
                                }}
                              >
                                <Edit fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Supprimer" arrow>
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteClick(client)}
                                sx={{
                                  color: C.danger,
                                  "&:hover": { bgcolor: alpha(C.danger, 0.08) },
                                }}
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {filteredClients.length > 0 && (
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
                    {Math.min(page * rowsPerPage, filteredClients.length)} sur{" "}
                    {filteredClients.length}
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
            Supprimer le client{" "}
            <strong>
              {clientToDelete?.prenom} {clientToDelete?.nom}
            </strong>{" "}
            ? Cette action est irréversible.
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
            {deleting ? <CircularProgress size={18} color="inherit" /> : "Supprimer"}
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

export default ClientsList;
