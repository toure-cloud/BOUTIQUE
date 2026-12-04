import { logger } from '../lib/logger';
import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { adminService } from "../services/adminService";
import {
  Box, Typography, Card, CardContent, Button, alpha, Avatar, Chip,
  Skeleton, Stack, Divider, Tooltip, IconButton, Grow, List,
  ListItemButton, ListItemIcon, ListItemText, Badge, keyframes,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from "@mui/material";
import {
  Event, ExitToApp, Storefront, Spa, VideoLibrary, ReceiptLong,
  Refresh, Visibility, PersonAdd, ArrowForward, CalendarToday, Email,
  Dashboard as DashboardIcon, AccessTime, Menu as MenuIcon,
  ChevronLeft, Notifications, TrendingUp, Security,
} from "@mui/icons-material";

// ═══════════════════════════════════════════════════════════════════════════════
// UTILITAIRES SÉCURITÉ
// ═══════════════════════════════════════════════════════════════════════════════
const sanitizeDisplay = (value, max = 120) => {
  if (value == null) return "—";
  if (typeof value !== "string") return String(value).slice(0, max);
  return value
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/[<>"'`\\]/g, "")
    .trim()
    .slice(0, max) || "—";
};

const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

/* ═══════════════════════════════════════════════════════════════
   PALETTE — élégante & sophistiquée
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
const TopBar = ({ open, onToggle, currentTime, onRefresh }) => {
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
            {greeting()} 👋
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
   MODULE CARD
═══════════════════════════════════════════════════════════════ */
const ModuleCard = ({ title, description, icon, color, onClick, delay = 0 }) => (
  <Grow in timeout={400 + delay}>
    <Card
      elevation={0}
      onClick={onClick}
      sx={{
        height: "100%",
        borderRadius: 3.5,
        border: `1px solid ${C.border}`,
        bgcolor: C.surface,
        cursor: "pointer",
        position: "relative",
        overflow: "hidden",
        boxShadow: C.shadow,
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        "&::after": {
          content: '""',
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 3,
          background: `linear-gradient(90deg, ${color}, ${alpha(color, 0.3)})`,
          transform: "scaleX(0)",
          transformOrigin: "left",
          transition: "transform 0.3s ease",
        },
        "&:hover": {
          transform: "translateY(-6px)",
          boxShadow: C.shadowLg,
          borderColor: alpha(color, 0.3),
          "&::after": { transform: "scaleX(1)" },
          "& .mod-icon": {
            transform: "scale(1.08)",
            boxShadow: `0 8px 20px ${alpha(color, 0.3)}`,
          },
          "& .mod-arrow": {
            opacity: 1,
            transform: "translateX(0)",
          },
        },
      }}
    >
      <CardContent
        sx={{
          p: 2.75,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          "&:last-child": { pb: 2.75 },
        }}
      >
        <Box
          className="mod-icon"
          sx={{
            width: 48,
            height: 48,
            borderRadius: 2.5,
            background: `linear-gradient(135deg, ${color}, ${alpha(color, 0.7)})`,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mb: 2,
            transition: "all 0.3s ease",
            boxShadow: `0 4px 12px ${alpha(color, 0.25)}`,
          }}
        >
          {icon}
        </Box>

        <Typography
          sx={{
            fontWeight: 700,
            color: C.text,
            fontSize: "0.95rem",
            letterSpacing: "-0.02em",
            mb: 0.6,
          }}
        >
          {title}
        </Typography>

        <Typography
          sx={{
            color: C.muted,
            fontSize: "0.8rem",
            lineHeight: 1.55,
            flexGrow: 1,
            mb: 1.5,
          }}
        >
          {description}
        </Typography>

        <Box
          className="mod-arrow"
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.4,
            color: color,
            fontSize: "0.75rem",
            fontWeight: 600,
            opacity: 0,
            transform: "translateX(-6px)",
            transition: "all 0.25s ease",
          }}
        >
          Accéder <ArrowForward sx={{ fontSize: 14 }} />
        </Box>
      </CardContent>
    </Card>
  </Grow>
);

/* ═══════════════════════════════════════════════════════════════
   STATUS CHIP
═══════════════════════════════════════════════════════════════ */
const getStatutConfig = (statut) => {
  const map = {
    EN_ATTENTE: { label: "En attente", color: C.warning, bg: alpha(C.warning, 0.1) },
    PAYEE: { label: "Payée", color: C.success, bg: alpha(C.success, 0.1) },
    INSCRIT: { label: "Inscrit", color: C.success, bg: alpha(C.success, 0.1) },
    PRESENT: { label: "Présent", color: C.success, bg: alpha(C.success, 0.1) },
    ABSENT: { label: "Absent", color: C.danger, bg: alpha(C.danger, 0.1) },
    ANNULEE: { label: "Annulée", color: C.danger, bg: alpha(C.danger, 0.1) },
    REMBOURSEE: { label: "Remboursée", color: C.indigo, bg: alpha(C.indigo, 0.1) },
  };
  return map[statut] || { label: statut, color: C.muted, bg: alpha(C.muted, 0.1) };
};

/* ═══════════════════════════════════════════════════════════════
   INSCRIPTIONS SECTION
═══════════════════════════════════════════════════════════════ */
const InscriptionsSection = ({
  title, icon, iconColor, loading, data, onViewAll, onViewItem, type, delay = 0,
}) => {
  const list = Array.isArray(data) ? data : (data?.results ?? []);

  return (
    <Box sx={{ animation: `${fadeSlideUp} 0.5s ease ${delay}ms both` }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 1.75,
          gap: 1.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              background: `linear-gradient(135deg, ${iconColor}, ${alpha(iconColor, 0.7)})`,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: `0 3px 10px ${alpha(iconColor, 0.3)}`,
            }}
          >
            {icon}
          </Box>
          <Box>
            <Typography
              sx={{
                fontWeight: 700,
                color: C.text,
                fontSize: "0.95rem",
                letterSpacing: "-0.01em",
                lineHeight: 1.25,
              }}
            >
              {title}
            </Typography>
            {!loading && (
              <Typography sx={{ color: C.subtle, fontSize: "0.72rem", mt: 0.1 }}>
                {list.length} récente{list.length > 1 ? "s" : ""}
              </Typography>
            )}
          </Box>
        </Box>

        <Button
          size="small"
          endIcon={<ArrowForward sx={{ fontSize: 14 }} />}
          onClick={onViewAll}
          sx={{
            textTransform: "none",
            color: C.indigo,
            fontWeight: 600,
            fontSize: "0.8rem",
            borderRadius: 2,
            px: 1.25,
            "&:hover": { bgcolor: alpha(C.indigo, 0.06) },
          }}
        >
          Voir tout
        </Button>
      </Box>

      <Card
        elevation={0}
        sx={{
          borderRadius: 3.5,
          border: `1px solid ${C.border}`,
          bgcolor: C.surface,
          overflow: "hidden",
          boxShadow: C.shadow,
        }}
      >
        {loading ? (
          <Box sx={{ p: 2.5 }}>
            {[1, 2, 3].map((i) => (
              <Skeleton
                key={i}
                variant="rounded"
                height={68}
                sx={{
                  mb: 1.5,
                  borderRadius: 2,
                  background: `linear-gradient(90deg, ${C.borderLight} 25%, ${C.border} 50%, ${C.borderLight} 75%)`,
                  backgroundSize: "200% 100%",
                  animation: `${shimmer} 1.5s ease infinite`,
                }}
              />
            ))}
          </Box>
        ) : list.length === 0 ? (
          <Box sx={{ py: 6.5, px: 3, textAlign: "center" }}>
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
              <PersonAdd sx={{ fontSize: 24, color: C.subtle }} />
            </Box>
            <Typography sx={{ color: C.textSec, fontSize: "0.9rem", fontWeight: 600, mb: 0.4 }}>
              Aucune inscription récente
            </Typography>
            <Typography sx={{ color: C.subtle, fontSize: "0.8rem" }}>
              Les nouvelles inscriptions apparaîtront ici
            </Typography>
          </Box>
        ) : (
          <Stack divider={<Divider sx={{ borderColor: C.borderLight }} />}>
            {list.map((item, index) => {
              const client = item.client_details || {};
              const secondaire =
                type === "evenement" ? item.evenement_details : item.formation_details;
              const config = getStatutConfig(item.statut);

              return (
                <Box
                  key={item.id || index}
                  onClick={() => onViewItem(item)}
                  sx={{
                    px: 2.5,
                    py: 1.85,
                    display: "flex",
                    alignItems: "center",
                    gap: 1.75,
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    animation: `${fadeSlideUp} 0.4s ease ${index * 60}ms both`,
                    "&:hover": {
                      bgcolor: alpha(C.indigo, 0.03),
                      "& .view-btn": { opacity: 1, color: C.indigo },
                      "& .item-avatar": { transform: "scale(1.06)" },
                    },
                  }}
                >
                  <Avatar
                    className="item-avatar"
                    sx={{
                      width: 42,
                      height: 42,
                      bgcolor: alpha(iconColor, 0.12),
                      color: iconColor,
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      flexShrink: 0,
                      transition: "transform 0.2s ease",
                    }}
                  >
                    {client.prenom?.[0]}
                    {client.nom?.[0]}
                  </Avatar>

                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        color: C.text,
                        fontSize: "0.875rem",
                        letterSpacing: "-0.01em",
                        mb: 0.3,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {client.prenom || "Prénom"} {client.nom || "Nom"}
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.3 }}>
                      <Email sx={{ fontSize: 12, color: C.subtle }} />
                      <Typography
                        sx={{
                          color: C.muted,
                          fontSize: "0.75rem",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {client.email || "—"}
                      </Typography>
                    </Box>
                    <Typography
                      sx={{
                        color: C.textSec,
                        fontSize: "0.76rem",
                        fontWeight: 500,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {type === "evenement" ? "Événement" : "Formation"} ·{" "}
                      {secondaire?.titre || (type === "evenement" ? "Événement" : "Formation")}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      gap: 0.65,
                      flexShrink: 0,
                    }}
                  >
                    <Chip
                      label={config.label}
                      size="small"
                      sx={{
                        bgcolor: config.bg,
                        color: config.color,
                        fontWeight: 600,
                        fontSize: "0.68rem",
                        height: 22,
                        borderRadius: 1.5,
                        "& .MuiChip-label": { px: 1.2 },
                      }}
                    />
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.35, color: C.subtle }}>
                      <CalendarToday sx={{ fontSize: 11 }} />
                      <Typography sx={{ fontSize: "0.7rem" }}>
                        {item.date_inscription
                          ? new Date(item.date_inscription).toLocaleDateString("fr-FR")
                          : "—"}
                      </Typography>
                    </Box>
                  </Box>

                  <Tooltip title="Voir les détails" arrow placement="top">
                    <IconButton
                      className="view-btn"
                      size="small"
                      sx={{
                        color: C.subtle,
                        opacity: 0.35,
                        transition: "all 0.2s",
                        "&:hover": { bgcolor: alpha(C.indigo, 0.08) },
                      }}
                    >
                      <Visibility fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              );
            })}
          </Stack>
        )}
      </Card>
    </Box>
  );
};

/* ═══════════════════════════════════════════════════════════════
   MAIN DASHBOARD
═══════════════════════════════════════════════════════════════ */
const Dashboard = () => {
  const { user, isAdmin, logout, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [confirmLogout, setConfirmLogout] = useState(false);

  const [inscriptionsEvenements, setInscriptionsEvenements] = useState([]);
  const [inscriptionsFormations, setInscriptionsFormations] = useState([]);
  const [loadingEvenements, setLoadingEvenements] = useState(true);
  const [loadingFormations, setLoadingFormations] = useState(true);

  const inactivityTimer = useRef(null);
  const lastActivity = useRef(Date.now());

  // ── Horloge ────────────────────────────────────────────────
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // ── Garde d'authentification renforcée ─────────────────────
  useEffect(() => {
    if (authLoading) return;
    if (!isAdmin) {
      logger.warn?.("[SECURITY] Accès Dashboard refusé — non admin");
      navigate("/", { replace: true });
    }
  }, [authLoading, isAdmin, navigate]);

  // ── Timeout d'inactivité (sécurité session) ────────────────
  const resetInactivity = useCallback(() => {
    lastActivity.current = Date.now();
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    inactivityTimer.current = setTimeout(() => {
      logger.info?.("[SECURITY] Déconnexion automatique pour inactivité");
      logout();
      navigate("/login", { replace: true });
    }, INACTIVITY_TIMEOUT_MS);
  }, [logout, navigate]);

  useEffect(() => {
    if (!isAdmin) return;
    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    const handler = () => resetInactivity();
    events.forEach((e) => window.addEventListener(e, handler, { passive: true }));
    resetInactivity();
    return () => {
      events.forEach((e) => window.removeEventListener(e, handler));
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    };
  }, [isAdmin, resetInactivity]);

  // ── Chargement des données ─────────────────────────────────
  useEffect(() => {
    if (isAdmin) fetchInscriptions();
  }, [isAdmin]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 900) setSidebarOpen(false);
      else setSidebarOpen(true);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toArray = (payload) => {
    if (Array.isArray(payload)) return payload;
    if (payload && Array.isArray(payload.results)) return payload.results;
    return [];
  };

  // Nettoyage des données reçues avant affichage
  const sanitizeList = (list) => {
    if (!Array.isArray(list)) return [];
    return list.map((item) => {
      if (!item || typeof item !== "object") return item;
      const clean = { ...item };
      // Champs textuels courants
      ["nom", "prenom", "email", "telephone", "name", "title", "first_name", "last_name"].forEach((k) => {
        if (typeof clean[k] === "string") clean[k] = sanitizeDisplay(clean[k]);
      });
      return clean;
    });
  };

  const fetchInscriptions = async () => {
    setLoadingEvenements(true);
    try {
      const data = await adminService.getParticipantsEvenements({ page: 1, page_size: 5 });
      // On ne log plus les données complètes en production
      logger.debug?.("[Dashboard] participants événements chargés");
      setInscriptionsEvenements(sanitizeList(toArray(data)));
    } catch (err) {
      logger.error("[Dashboard] Erreur inscriptions événements");
      setInscriptionsEvenements([]);
    } finally {
      setLoadingEvenements(false);
    }

    setLoadingFormations(true);
    try {
      const data = await adminService.getInscriptionsFormations({ page: 1, page_size: 5 });
      logger.debug?.("[Dashboard] inscriptions formations chargées");
      setInscriptionsFormations(sanitizeList(toArray(data)));
    } catch (err) {
      logger.error("[Dashboard] Erreur inscriptions formations");
      setInscriptionsFormations([]);
    } finally {
      setLoadingFormations(false);
    }
  };

  // ── Déconnexion sécurisée ──────────────────────────────────
  const handleLogout = useCallback(() => {
    setConfirmLogout(false);
    logger.info?.("[SECURITY] Déconnexion manuelle depuis Dashboard");
    logout();
    navigate("/login", { replace: true });
  }, [logout, navigate]);

  if (authLoading) return null;
  if (!isAdmin) return null;

  const modules = [
    {
      title: "Relooking",
      description: "Inscrits, détails et gestion complète",
      icon: <Spa sx={{ fontSize: 22 }} />,
      color: C.pink,
      path: "/admin/inscriptions-relooking",
    },
    {
      title: "Commandes",
      description: "Suivi et détails des commandes",
      icon: <ReceiptLong sx={{ fontSize: 22 }} />,
      color: C.amber,
      path: "/admin/commandes",
    },
    {
      title: "Produits",
      description: "Catalogue et gestion boutique",
      icon: <Storefront sx={{ fontSize: 22 }} />,
      color: C.violet,
      path: "/admin/produits",
    },
    {
      title: "Événements",
      description: "Création et gestion des événements",
      icon: <Event sx={{ fontSize: 22 }} />,
      color: C.blue,
      path: "/admin/evenements",
    },
    {
      title: "Formations",
      description: "Formations en ligne & inscriptions",
      icon: <VideoLibrary sx={{ fontSize: 22 }} />,
      color: C.emerald,
      path: "/admin/formations",
    },
  ];

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: C.bg }}>
      <Sidebar
        open={sidebarOpen}
        navigate={navigate}
        location={location}
        user={user}
        onLogout={() => setConfirmLogout(true)}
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
          onRefresh={fetchInscriptions}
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
          {/* Modules */}
          <Box sx={{ mb: 4.5 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                mb: 2.25,
                animation: `${fadeSlideUp} 0.4s ease both`,
              }}
            >
              <TrendingUp sx={{ fontSize: 18, color: C.indigo }} />
              <Typography
                sx={{
                  fontWeight: 700,
                  color: C.text,
                  fontSize: "1rem",
                  letterSpacing: "-0.02em",
                }}
              >
                Modules
              </Typography>
            </Box>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "1fr 1fr",
                  md: "repeat(3, 1fr)",
                  lg: "repeat(5, 1fr)",
                },
                gap: 2,
              }}
            >
              {modules.map((mod, i) => (
                <ModuleCard
                  key={mod.title}
                  title={mod.title}
                  description={mod.description}
                  icon={mod.icon}
                  color={mod.color}
                  onClick={() => navigate(mod.path)}
                  delay={i * 80}
                />
              ))}
            </Box>
          </Box>

          {/* Inscriptions récentes */}
          <Box>
            <Typography
              sx={{
                fontWeight: 700,
                color: C.text,
                fontSize: "1rem",
                letterSpacing: "-0.02em",
                mb: 2.5,
                animation: `${fadeSlideUp} 0.4s ease 0.15s both`,
              }}
            >
              Inscriptions récentes
            </Typography>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
                gap: 3,
              }}
            >
              <InscriptionsSection
                title="Événements"
                icon={<Event sx={{ fontSize: 18 }} />}
                iconColor={C.blue}
                loading={loadingEvenements}
                data={inscriptionsEvenements}
                type="evenement"
                delay={200}
                onViewAll={() => navigate("/admin/participants-evenements")}
                onViewItem={() => navigate("/admin/participants-evenements")}
              />

              <InscriptionsSection
                title="Formations"
                icon={<VideoLibrary sx={{ fontSize: 18 }} />}
                iconColor={C.emerald}
                loading={loadingFormations}
                data={inscriptionsFormations}
                type="formation"
                delay={320}
                onViewAll={() => navigate("/admin/inscriptions-formations")}
                onViewItem={() => navigate("/admin/inscriptions-formations")}
              />
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Dialog confirmation déconnexion */}
      <Dialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        PaperProps={{ sx: { borderRadius: 3, minWidth: 340 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 1 }}>
          <Security sx={{ color: C.danger, fontSize: 22 }} />
          Confirmer la déconnexion
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Vous allez quitter le panneau d'administration. Toute action non sauvegardée sera perdue.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setConfirmLogout(false)} sx={{ textTransform: "none" }}>
            Annuler
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleLogout}
            sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
          >
            Se déconnecter
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Dashboard;