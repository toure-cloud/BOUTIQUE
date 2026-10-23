import { logger } from "../../../lib/logger";
import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import {
  Box, Typography, Button, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, IconButton, CircularProgress, Alert, TextField,
  InputAdornment, Card, CardContent, Grid, Avatar, Tooltip, TablePagination,
  Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions,
  Snackbar, Paper, alpha, keyframes, List, ListItemButton, ListItemIcon,
  ListItemText, Badge,
} from "@mui/material";
import {
  Search, Edit, Delete, Visibility, Refresh, People, Email, Phone,
  CheckCircle, Clear, Event, CalendarToday, LocationOn, Print, BarChart,
  AccessTime, Menu as MenuIcon, ChevronLeft, Notifications, ExitToApp,
  Spa, ReceiptLong, Storefront, VideoLibrary, Dashboard as DashboardIcon,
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
   MAIN — ParticipantsList (par événement)
═══════════════════════════════════════════════════════════════ */
const ParticipantsList = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const { user, isAdmin, logout, loading: authLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [participants, setParticipants] = useState([]);
  const [filteredParticipants, setFilteredParticipants] = useState([]);
  const [evenement, setEvenement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [participantToDelete, setParticipantToDelete] = useState(null);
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
    if (isAdmin && id) fetchData();
  }, [isAdmin, id]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const eventData = await adminService.getEvenementById(parseInt(id));
      setEvenement(eventData);
      const data = await adminService.getParticipantsByEvenement(parseInt(id));
      logger.log("📋 Participants reçus:", data);
      let participantsList = [];
      if (data && data.results) participantsList = data.results;
      else if (Array.isArray(data)) participantsList = data;
      participantsList = participantsList.filter((p) => p.client !== null);
      logger.log("📋 Participants après filtrage:", participantsList);
      setParticipants(participantsList);
      setFilteredParticipants(participantsList);
      setTotalCount(participantsList.length);
    } catch (err) {
      logger.error("❌ Erreur:", err);
      setError("Impossible de charger les participants");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = participants;
    if (searchTerm) {
      result = result.filter((p) => {
        const client = p.client;
        return (
          client?.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          client?.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          client?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          client?.telephone?.includes(searchTerm)
        );
      });
    }
    setFilteredParticipants(result);
    setTotalCount(result.length);
    setPage(0);
  }, [searchTerm, participants]);

  const handleDeleteClick = (participant) => {
    setParticipantToDelete(participant);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!participantToDelete) return;
    setDeleting(true);
    try {
      await adminService.deleteParticipation(participantToDelete.id);
      setSnackbar({
        open: true,
        message: "Participation supprimée avec succès",
        severity: "success",
      });
      fetchData();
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
      setParticipantToDelete(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Date inconnue";
    return new Date(dateString).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const paginatedParticipants = filteredParticipants.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const statsData = [
    { label: "Total inscrits", value: totalCount, icon: <People />, color: C.indigo },
    {
      label: "Places totales",
      value: evenement?.places_total || 0,
      icon: <Event />,
      color: C.blue,
    },
    {
      label: "Places restantes",
      value: evenement?.places_restantes || 0,
      icon: <CheckCircle />,
      color: C.success,
    },
    {
      label: "Taux de remplissage",
      value: evenement?.places_total
        ? Math.round(
            ((evenement.places_total - evenement.places_restantes) /
              evenement.places_total) *
              100
          )
        : 0,
      icon: <BarChart />,
      color: C.warning,
      suffix: "%",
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
          onRefresh={fetchData}
          title="Participants"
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
          {/* Event info banner */}
          {evenement && (
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                mb: 3,
                borderRadius: 3.5,
                background: `linear-gradient(135deg, ${C.surfaceAlt} 0%, ${C.indigoSoft} 100%)`,
                border: `1px solid ${C.border}`,
                boxShadow: C.shadow,
                animation: `${fadeSlideUp} 0.4s ease both`,
              }}
            >
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={7}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar
                      sx={{
                        width: 52,
                        height: 52,
                        bgcolor: C.indigo,
                        color: "#fff",
                      }}
                    >
                      <Event />
                    </Avatar>
                    <Box>
                      <Typography
                        sx={{
                          fontWeight: 700,
                          color: C.text,
                          fontSize: "1.15rem",
                        }}
                      >
                        {evenement.titre}
                      </Typography>
                      <Box
                        sx={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 0.8,
                          mt: 0.8,
                        }}
                      >
                        <Chip
                          icon={<CalendarToday sx={{ fontSize: 14 }} />}
                          label={formatDate(evenement.date_debut)}
                          size="small"
                          sx={{
                            bgcolor: C.indigoSoft,
                            color: C.indigo,
                            fontWeight: 500,
                            borderRadius: 1.5,
                          }}
                        />
                        <Chip
                          icon={<LocationOn sx={{ fontSize: 14 }} />}
                          label={evenement.lieu}
                          size="small"
                          sx={{
                            bgcolor: C.indigoSoft,
                            color: C.indigo,
                            fontWeight: 500,
                            borderRadius: 1.5,
                          }}
                        />
                        <Chip
                          icon={<People sx={{ fontSize: 14 }} />}
                          label={`${totalCount} participant${totalCount > 1 ? "s" : ""}`}
                          size="small"
                          sx={{
                            bgcolor: alpha(C.success, 0.1),
                            color: C.success,
                            fontWeight: 500,
                            borderRadius: 1.5,
                          }}
                        />
                      </Box>
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={12} md={5}>
                  <Box
                    sx={{
                      display: "flex",
                      gap: 1.5,
                      justifyContent: { xs: "flex-start", md: "flex-end" },
                    }}
                  >
                    <Button
                      variant="outlined"
                      startIcon={<Print />}
                      sx={{
                        borderColor: C.border,
                        color: C.textSec,
                        borderRadius: 2.5,
                        textTransform: "none",
                        fontWeight: 600,
                        "&:hover": { borderColor: C.indigo, color: C.indigo },
                      }}
                    >
                      Exporter
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<Event />}
                      onClick={() => navigate(`/admin/evenements/${id}`)}
                      sx={{
                        bgcolor: C.indigo,
                        borderRadius: 2.5,
                        textTransform: "none",
                        fontWeight: 600,
                        "&:hover": { bgcolor: "#4F46E5" },
                      }}
                    >
                      Voir l'événement
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          )}

          {/* Header */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              mb: 3,
              animation: `${fadeSlideUp} 0.4s ease 0.05s both`,
            }}
          >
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
                Liste des participants
              </Typography>
              <Typography sx={{ color: C.muted, fontSize: "0.8rem", mt: 0.25 }}>
                {totalCount} participant{totalCount > 1 ? "s" : ""} inscrit
                {totalCount > 1 ? "s" : ""}
              </Typography>
            </Box>
          </Box>

          {/* Stats */}
          <Grid
            container
            spacing={2}
            sx={{ mb: 3, animation: `${fadeSlideUp} 0.4s ease 0.08s both` }}
          >
            {statsData.map((stat) => (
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
                          {stat.suffix || ""}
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
              animation: `${fadeSlideUp} 0.4s ease 0.1s both`,
            }}
          >
            <TextField
              size="small"
              placeholder="Rechercher un participant..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{
                flex: 1,
                minWidth: 220,
                maxWidth: 400,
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
            <Tooltip title="Actualiser" arrow>
              <IconButton
                onClick={fetchData}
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
            <Box sx={{ flex: 1 }} />
            <Typography sx={{ color: C.subtle, fontSize: "0.8rem" }}>
              {filteredParticipants.length} résultat
              {filteredParticipants.length > 1 ? "s" : ""}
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
              <CircularProgress sx={{ color: C.indigo }} />
              <Typography sx={{ color: C.muted, fontSize: "0.875rem" }}>
                Chargement des participants...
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
                    {paginatedParticipants.length === 0 ? (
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
                          <Typography
                            sx={{ color: C.textSec, fontWeight: 600, mb: 0.5 }}
                          >
                            Aucun participant
                          </Typography>
                          <Typography sx={{ color: C.subtle, fontSize: "0.85rem" }}>
                            {searchTerm
                              ? "Aucun participant ne correspond à votre recherche"
                              : "Aucune inscription pour cet événement"}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedParticipants.map((participation, idx) => {
                        const client = participation.client;
                        return (
                          <TableRow
                            key={participation.id}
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
                                    width: 42,
                                    height: 42,
                                    bgcolor: client?.id
                                      ? alpha(C.success, 0.12)
                                      : alpha(C.warning, 0.12),
                                    color: client?.id ? C.success : C.warning,
                                    fontWeight: 700,
                                    fontSize: "0.9rem",
                                    transition: "transform 0.2s",
                                    "&:hover": { transform: "scale(1.06)" },
                                  }}
                                >
                                  {client?.prenom?.[0]}
                                  {client?.nom?.[0] || "?"}
                                </Avatar>
                                <Box>
                                  <Typography
                                    sx={{
                                      fontWeight: 600,
                                      color: C.text,
                                      fontSize: "0.875rem",
                                    }}
                                  >
                                    {client?.prenom} {client?.nom || "Client inconnu"}
                                  </Typography>
                                  <Box
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 0.8,
                                    }}
                                  >
                                    <Typography
                                      sx={{ color: C.subtle, fontSize: "0.72rem" }}
                                    >
                                      ID: #{client?.id || "N/A"}
                                    </Typography>
                                    {client?.user && (
                                      <Chip
                                        label="Utilisateur"
                                        size="small"
                                        sx={{
                                          height: 18,
                                          fontSize: "0.6rem",
                                          fontWeight: 600,
                                          bgcolor: alpha(C.success, 0.1),
                                          color: C.success,
                                          borderRadius: 1,
                                        }}
                                      />
                                    )}
                                  </Box>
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
                                  <Email sx={{ fontSize: 13, color: C.subtle }} />
                                  <Typography
                                    sx={{ fontSize: "0.82rem", color: C.textSec }}
                                  >
                                    {client?.email || "Email non renseigné"}
                                  </Typography>
                                </Box>
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 0.7,
                                  }}
                                >
                                  <Phone sx={{ fontSize: 13, color: C.subtle }} />
                                  <Typography
                                    sx={{ fontSize: "0.82rem", color: C.textSec }}
                                  >
                                    {client?.telephone || "Téléphone non renseigné"}
                                  </Typography>
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <Typography
                                sx={{ color: C.textSec, fontSize: "0.85rem" }}
                              >
                                {formatDate(participation.date_inscription)}
                              </Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Chip
                                label={
                                  participation.statut === "INSCRIT"
                                    ? "Inscrit"
                                    : participation.statut
                                }
                                size="small"
                                sx={{
                                  bgcolor:
                                    participation.statut === "INSCRIT"
                                      ? alpha(C.success, 0.1)
                                      : alpha(C.warning, 0.1),
                                  color:
                                    participation.statut === "INSCRIT"
                                      ? C.success
                                      : C.warning,
                                  fontWeight: 600,
                                  fontSize: "0.7rem",
                                  borderRadius: 1.5,
                                }}
                              />
                            </TableCell>
                            <TableCell align="right">
                              <Tooltip title="Voir le client" arrow>
                                <IconButton
                                  size="small"
                                  onClick={() =>
                                    navigate(`/admin/clients/${client?.id}`)
                                  }
                                  disabled={!client?.id}
                                  sx={{
                                    color: C.indigo,
                                    "&:hover": { bgcolor: C.indigoSoft },
                                  }}
                                >
                                  <Visibility fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Modifier le statut" arrow>
                                <IconButton
                                  size="small"
                                  sx={{
                                    color: C.warning,
                                    "&:hover": {
                                      bgcolor: alpha(C.warning, 0.08),
                                    },
                                  }}
                                >
                                  <Edit fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Supprimer l'inscription" arrow>
                                <IconButton
                                  size="small"
                                  onClick={() => handleDeleteClick(participation)}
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

              {filteredParticipants.length > 0 && (
                <TablePagination
                  rowsPerPageOptions={[5, 10, 25, 50]}
                  component="div"
                  count={filteredParticipants.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={(e, p) => setPage(p)}
                  onRowsPerPageChange={(e) => {
                    setRowsPerPage(parseInt(e.target.value, 10));
                    setPage(0);
                  }}
                  labelRowsPerPage="Lignes par page"
                  labelDisplayedRows={({ from, to, count }) =>
                    `${from}–${to} sur ${count}`
                  }
                  sx={{
                    borderTop: `1px solid ${C.borderLight}`,
                    "& .MuiTablePagination-select": { fontSize: "0.85rem" },
                    "& .MuiTablePagination-displayedRows": { fontSize: "0.85rem" },
                  }}
                />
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
            Supprimer l'inscription de{" "}
            <strong>
              {participantToDelete?.client?.prenom}{" "}
              {participantToDelete?.client?.nom}
            </strong>{" "}
            à l'événement <strong>{evenement?.titre}</strong> ?
            <br />
            Cette action est irréversible et libérera une place.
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

export default ParticipantsList;
