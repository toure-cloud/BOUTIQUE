import { logger } from "../../../lib/logger";
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import {
  Box, Typography, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, IconButton, CircularProgress, Alert, TextField,
  InputAdornment, Avatar, Tooltip, Pagination, Dialog, DialogTitle,
  DialogContent, DialogContentText, DialogActions, Snackbar, Paper,
  Card, CardContent, Grid, MenuItem, LinearProgress, alpha, keyframes,
  List, ListItemButton, ListItemIcon, ListItemText, Badge,
} from "@mui/material";
import {
  Add, Search, Edit, Delete, Visibility, Refresh, Event, Pending,
  CheckCircle, Cancel, FilterList, AccessTime, Menu as MenuIcon,
  ChevronLeft, Notifications, ExitToApp, Spa, ReceiptLong, Storefront,
  VideoLibrary, Dashboard as DashboardIcon,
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
                bgcolor: alpha(C.blue, 0.12),
                color: C.blue,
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
              "&:hover": { bgcolor: alpha(C.blue, 0.12), color: C.blue },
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
   MAIN — EvenementsList
═══════════════════════════════════════════════════════════════ */
const EvenementsList = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, logout, loading: authLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [evenements, setEvenements] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(6);
  const [filterStatut, setFilterStatut] = useState("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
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
    if (isAdmin) fetchEvenements();
  }, [isAdmin]);

  const fetchEvenements = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.getEvenements();
      const eventsList = Array.isArray(data) ? data : data.results || [];
      setEvenements(eventsList);
      setFilteredEvents(eventsList);
    } catch (err) {
      logger.error("❌ Erreur:", err);
      setError("Impossible de charger les événements");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = evenements;
    if (searchTerm) {
      result = result.filter(
        (e) =>
          e.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          e.theme?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          e.lieu?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (filterStatut !== "all") result = result.filter((e) => e.statut === filterStatut);
    setFilteredEvents(result);
    setPage(1);
  }, [searchTerm, filterStatut, evenements]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleDeleteClick = (evenement) => {
    setEventToDelete(evenement);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!eventToDelete) return;
    setDeleting(true);
    try {
      await adminService.deleteEvenement(eventToDelete.id);
      setSnackbar({
        open: true,
        message: `Événement "${eventToDelete.titre}" supprimé`,
        severity: "success",
      });
      fetchEvenements();
    } catch (err) {
      logger.error("❌ Erreur suppression:", err);
      setSnackbar({
        open: true,
        message: "Erreur lors de la suppression",
        severity: "error",
      });
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
      setEventToDelete(null);
    }
  };

  const getStatutColor = (statut) => {
    const colors = {
      A_VENIR: {
        bg: alpha(C.blue, 0.1),
        color: C.blue,
        icon: <Pending sx={{ fontSize: 14 }} />,
        label: "À venir",
      },
      EN_COURS: {
        bg: alpha(C.success, 0.1),
        color: C.success,
        icon: <CheckCircle sx={{ fontSize: 14 }} />,
        label: "En cours",
      },
      TERMINE: {
        bg: alpha(C.muted, 0.1),
        color: C.muted,
        icon: <CheckCircle sx={{ fontSize: 14 }} />,
        label: "Terminé",
      },
      ANNULE: {
        bg: alpha(C.danger, 0.1),
        color: C.danger,
        icon: <Cancel sx={{ fontSize: 14 }} />,
        label: "Annulé",
      },
    };
    return colors[statut] || colors.A_VENIR;
  };

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const paginatedEvents = filteredEvents.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );
  const totalPages = Math.ceil(filteredEvents.length / rowsPerPage);

  const stats = [
    { label: "Total", value: evenements.length, icon: <Event />, color: C.indigo },
    {
      label: "À venir",
      value: evenements.filter((e) => e.statut === "A_VENIR").length,
      icon: <Pending />,
      color: C.blue,
    },
    {
      label: "En cours",
      value: evenements.filter((e) => e.statut === "EN_COURS").length,
      icon: <CheckCircle />,
      color: C.success,
    },
    {
      label: "Terminés",
      value: evenements.filter((e) => e.statut === "TERMINE").length,
      icon: <CheckCircle />,
      color: C.muted,
    },
  ];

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
          onRefresh={fetchEvenements}
          title="Événements"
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
                  background: `linear-gradient(135deg, ${C.blue}, ${C.indigo})`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: `0 4px 12px ${alpha(C.blue, 0.3)}`,
                }}
              >
                <Event sx={{ color: "#fff", fontSize: 22 }} />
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
                  Événements
                </Typography>
                <Typography sx={{ color: C.muted, fontSize: "0.8rem", mt: 0.25 }}>
                  {evenements.length} événement{evenements.length > 1 ? "s" : ""} au total
                </Typography>
              </Box>
            </Box>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => navigate("/admin/evenements/nouveau")}
              sx={{
                bgcolor: C.blue,
                borderRadius: 2.5,
                textTransform: "none",
                fontWeight: 600,
                px: 2.5,
                py: 1.1,
                boxShadow: `0 4px 12px ${alpha(C.blue, 0.3)}`,
                "&:hover": {
                  bgcolor: "#2563EB",
                  boxShadow: `0 6px 16px ${alpha(C.blue, 0.4)}`,
                },
              }}
            >
              Créer un événement
            </Button>
          </Box>

          {/* Stats */}
          <Grid
            container
            spacing={2}
            sx={{ mb: 3, animation: `${fadeSlideUp} 0.4s ease 0.05s both` }}
          >
            {stats.map((stat) => (
              <Grid item xs={6} sm={3} key={stat.label}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3.5,
                    border: `1px solid ${C.border}`,
                    boxShadow: C.shadow,
                    transition: "all 0.25s",
                    "&:hover": {
                      boxShadow: C.shadowMd,
                      transform: "translateY(-3px)",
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
              placeholder="Rechercher un événement..."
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
                  "&:hover fieldset": { borderColor: C.blue },
                  "&.Mui-focused fieldset": { borderColor: C.blue },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: C.subtle }} />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select
              size="small"
              label="Statut"
              value={filterStatut}
              onChange={(e) => setFilterStatut(e.target.value)}
              sx={{
                minWidth: 140,
                "& .MuiOutlinedInput-root": { borderRadius: 2.5 },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <FilterList sx={{ color: C.subtle, fontSize: 18 }} />
                  </InputAdornment>
                ),
              }}
            >
              <MenuItem value="all">Tous</MenuItem>
              <MenuItem value="A_VENIR">À venir</MenuItem>
              <MenuItem value="EN_COURS">En cours</MenuItem>
              <MenuItem value="TERMINE">Terminés</MenuItem>
              <MenuItem value="ANNULE">Annulés</MenuItem>
            </TextField>
            <Tooltip title="Actualiser" arrow>
              <IconButton
                onClick={fetchEvenements}
                sx={{
                  color: C.muted,
                  bgcolor: C.surfaceAlt,
                  borderRadius: 2,
                  width: 40,
                  height: 40,
                  "&:hover": { bgcolor: alpha(C.blue, 0.1), color: C.blue },
                }}
              >
                <Refresh sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
            <Box sx={{ flex: 1 }} />
            <Typography sx={{ color: C.subtle, fontSize: "0.8rem" }}>
              {filteredEvents.length} résultat{filteredEvents.length > 1 ? "s" : ""}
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
                flexDirection: "column",
                gap: 2,
                animation: `${fadeSlideUp} 0.4s ease both`,
              }}
            >
              <CircularProgress sx={{ color: C.blue }} />
              <Typography sx={{ color: C.muted, fontSize: "0.875rem" }}>
                Chargement des événements...
              </Typography>
            </Box>
          ) : error ? (
            <Alert
              severity="error"
              sx={{ borderRadius: 3, animation: `${fadeSlideUp} 0.4s ease both` }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={fetchEvenements}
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
                      {["Événement", "Thème", "Places", "Date", "Statut", "Actions"].map(
                        (h, i) => (
                          <TableCell
                            key={h}
                            align={
                              i === 2 || i === 4 ? "center" : i === 5 ? "right" : "left"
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
                        )
                      )}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedEvents.length === 0 ? (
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
                            <Event sx={{ fontSize: 24, color: C.subtle }} />
                          </Box>
                          <Typography
                            sx={{ color: C.textSec, fontWeight: 600, mb: 0.5 }}
                          >
                            Aucun événement trouvé
                          </Typography>
                          <Typography
                            sx={{ color: C.subtle, fontSize: "0.85rem", mb: 2 }}
                          >
                            {searchTerm || filterStatut !== "all"
                              ? "Aucun événement ne correspond à vos critères"
                              : "Commencez par créer votre premier événement"}
                          </Typography>
                          {!searchTerm && filterStatut === "all" && (
                            <Button
                              variant="contained"
                              startIcon={<Add />}
                              onClick={() => navigate("/admin/evenements/nouveau")}
                              sx={{
                                bgcolor: C.blue,
                                borderRadius: 2.5,
                                textTransform: "none",
                                "&:hover": { bgcolor: "#2563EB" },
                              }}
                            >
                              Créer un événement
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedEvents.map((evenement, idx) => {
                        const statutStyle = getStatutColor(evenement.statut);
                        const placesDisponibles = evenement.places_restantes || 0;
                        const placesTotal = evenement.places_total || 0;
                        const pourcentage =
                          placesTotal > 0 ? (placesDisponibles / placesTotal) * 100 : 0;

                        return (
                          <TableRow
                            key={evenement.id}
                            sx={{
                              animation: `${fadeSlideUp} 0.35s ease ${idx * 40}ms both`,
                              transition: "background 0.15s",
                              "&:hover": { bgcolor: alpha(C.blue, 0.025) },
                            }}
                          >
                            <TableCell>
                              <Box
                                sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                              >
                                <Avatar
                                  sx={{
                                    width: 42,
                                    height: 42,
                                    borderRadius: 2,
                                    bgcolor: alpha(C.blue, 0.1),
                                    color: C.blue,
                                  }}
                                >
                                  {evenement.image ? (
                                    <img
                                      src={`${import.meta.env.VITE_MEDIA_URL}${evenement.image}`}
                                      alt={evenement.titre}
                                      style={{
                                        width: "100%",
                                        height: "100%",
                                        objectFit: "cover",
                                      }}
                                    />
                                  ) : (
                                    <Event fontSize="small" />
                                  )}
                                </Avatar>
                                <Box>
                                  <Typography
                                    sx={{
                                      fontWeight: 600,
                                      color: C.text,
                                      fontSize: "0.875rem",
                                    }}
                                  >
                                    {evenement.titre}
                                  </Typography>
                                  <Typography
                                    sx={{ color: C.subtle, fontSize: "0.72rem" }}
                                  >
                                    {evenement.lieu}
                                  </Typography>
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={evenement.theme}
                                size="small"
                                sx={{
                                  bgcolor: C.surfaceAlt,
                                  color: C.textSec,
                                  fontSize: "0.7rem",
                                  fontWeight: 500,
                                  borderRadius: 1.5,
                                }}
                              />
                            </TableCell>
                            <TableCell align="center">
                              <Box
                                sx={{
                                  display: "flex",
                                  flexDirection: "column",
                                  alignItems: "center",
                                  gap: 0.5,
                                }}
                              >
                                <Typography
                                  sx={{
                                    fontWeight: 600,
                                    color: C.text,
                                    fontSize: "0.85rem",
                                  }}
                                >
                                  {placesDisponibles}/{placesTotal}
                                </Typography>
                                <LinearProgress
                                  variant="determinate"
                                  value={pourcentage}
                                  sx={{
                                    width: 70,
                                    height: 4,
                                    borderRadius: 2,
                                    bgcolor: C.borderLight,
                                    "& .MuiLinearProgress-bar": {
                                      bgcolor:
                                        pourcentage > 50
                                          ? C.success
                                          : pourcentage > 25
                                          ? C.warning
                                          : C.danger,
                                      borderRadius: 2,
                                    },
                                  }}
                                />
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Typography
                                sx={{
                                  color: C.textSec,
                                  fontSize: "0.8rem",
                                  fontWeight: 500,
                                }}
                              >
                                {formatDate(evenement.date_debut)}
                              </Typography>
                              <Typography
                                sx={{ color: C.subtle, fontSize: "0.72rem" }}
                              >
                                Jusqu'au{" "}
                                {new Date(evenement.date_fin).toLocaleDateString(
                                  "fr-FR",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )}
                              </Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                icon={statutStyle.icon}
                                label={statutStyle.label}
                                size="small"
                                sx={{
                                  bgcolor: statutStyle.bg,
                                  color: statutStyle.color,
                                  fontWeight: 600,
                                  fontSize: "0.7rem",
                                  borderRadius: 1.5,
                                }}
                              />
                            </TableCell>
                            <TableCell align="right">
                              <Tooltip title="Voir" arrow>
                                <IconButton
                                  size="small"
                                  onClick={() =>
                                    navigate(`/admin/evenements/${evenement.id}`)
                                  }
                                  sx={{
                                    color: C.muted,
                                    "&:hover": {
                                      color: C.blue,
                                      bgcolor: alpha(C.blue, 0.08),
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
                                    navigate(`/admin/evenements/${evenement.id}/edit`)
                                  }
                                  sx={{
                                    color: C.muted,
                                    "&:hover": {
                                      color: C.blue,
                                      bgcolor: alpha(C.blue, 0.08),
                                    },
                                  }}
                                >
                                  <Edit fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Supprimer" arrow>
                                <IconButton
                                  size="small"
                                  onClick={() => handleDeleteClick(evenement)}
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

              {filteredEvents.length > 0 && (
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
                    {Math.min(page * rowsPerPage, filteredEvents.length)} sur{" "}
                    {filteredEvents.length}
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
                          bgcolor: C.blue,
                          color: "#fff",
                          "&:hover": { bgcolor: "#2563EB" },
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
            Supprimer l'événement <strong>"{eventToDelete?.titre}"</strong> ? Cette
            action est irréversible.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            sx={{ textTransform: "none", color: C.muted, borderRadius: 2 }}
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
              "&:hover": { bgcolor: "#B91C1C" },
            }}
          >
            {deleting ? (
              <CircularProgress size={20} sx={{ color: "#fff" }} />
            ) : (
              "Supprimer"
            )}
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

export default EvenementsList;
