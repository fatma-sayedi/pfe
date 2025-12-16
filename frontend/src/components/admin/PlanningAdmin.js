import React, { useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import frLocale from "@fullcalendar/core/locales/fr";
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Typography,
  Chip,
  Divider,
  Card,
  CardContent,
  Grid,
  Avatar,
  Tooltip,
  IconButton,
  Badge,
} from "@mui/material";
import {
  Delete as DeleteIcon,
  LocalHospital as HospitalIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
} from "@mui/icons-material";
import { toast } from "react-toastify";
import AuthService from "../../services/auth.service";
import AdminService from "../../services/admin.service";
import GardeGeneration from "./GardeGeneration.Component";

const SERVICES = [
  { name: "Cardiologie" ,color: "#e67e22",},


  { name: "Pédiatrie" ,color: "#3498db",},

  { name: "Radiologie"  , color: "#2ecc71", },
  { name: "Chirurgie" ,color: "#9b59b6",},
  { name: "Médecine générale", color: "#f39c12", },
  { name: "Urgences" ,color: "#e67e22",},
];

const PlanningAdmin = () => {
  const [events, setEvents] = useState([]);
  const [medecins, setMedecins] = useState([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventDetailsOpen, setEventDetailsOpen] = useState(false);

  const loadGardes = async () => {
    try {
      const gardesRes = await AdminService.getAllGardes();
      const formattedEvents = gardesRes.map((garde) => ({
        id: garde.id,
        title: `${garde.service}`,
        start: `${garde.date}T${garde.heureDebut}`,
        end: `${garde.date}T${garde.heureFin}`,
        backgroundColor: getColorForService(garde.service),
        borderColor: getColorForService(garde.service),
        extendedProps: {
          medecin: garde.medecin,
          service: garde.service,
          heureDebut: garde.heureDebut,
          heureFin: garde.heureFin,
        },
      }));
      setEvents(formattedEvents);
    } catch (error) {
      toast.error("Erreur lors du chargement des gardes");
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const usersRes = await AuthService.getUsers();
        const medecins = usersRes.data.filter((user) =>
          user.roles?.some((role) => role.name === "ROLE_USER")
        );
        setMedecins(medecins);
        await loadGardes();
      } catch (error) {
        console.error(error);
        toast.error("Erreur de chargement des données");
      }
    };
    fetchData();
  }, []);

  const getColorForService = (serviceName) => {
    const service = SERVICES.find((s) => s.name === serviceName);
    return service ? service.color : "#5f27cd";
  };

  const getServiceIcon = (serviceName) => {
    const service = SERVICES.find((s) => s.name === serviceName);
    return service ? service.icon : "🏥";
  };

  const handleEventDeleteClick = (event, e) => {
    e.stopPropagation();
    setEventToDelete({
      id: event.id,
      start: event.start,
      end: event.end,
      title: event.title,
      service: event.extendedProps.service,
      medecin: event.extendedProps.medecin,
    });
    setDeleteDialogOpen(true);
  };

  const handleEventClick = (clickInfo) => {
    clickInfo.jsEvent.preventDefault();
    setSelectedEvent({
      id: clickInfo.event.id,
      title: clickInfo.event.title,
      start: clickInfo.event.start,
      end: clickInfo.event.end,
      service: clickInfo.event.extendedProps.service,
      medecin: clickInfo.event.extendedProps.medecin,
      heureDebut: clickInfo.event.extendedProps.heureDebut,
      heureFin: clickInfo.event.extendedProps.heureFin,
    });
    setEventDetailsOpen(true);
  };

  const handleAutoGeneratePlanning = () => {
    setGenerateDialogOpen(true);
  };

  const handleGeneratePlanning = async (generationData) => {
    try {
      const res = await AdminService.generateAutoPlanning(generationData);

   

       await loadGardes(); 
      toast.success("Planning généré automatiquement !");
      setGenerateDialogOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "Erreur lors de la génération");
      console.error(error);
    }
  };

  const handleCancelGeneration = () => {
    setGenerateDialogOpen(false);
  };

  const handleDeleteGarde = async () => {
    setIsDeleting(true);
    try {
      await AdminService.deleteGarde(eventToDelete.id);
      toast.success("Garde supprimée avec succès");
      await loadGardes();
      setDeleteDialogOpen(false);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "??";
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Box component="main" sx={{ flexGrow: 1, p: 3, overflow: "auto" }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
          <Typography variant="h4" sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            
            Planning des Gardes
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={handleAutoGeneratePlanning}
            startIcon={<ScheduleIcon />}
            sx={{
              borderRadius: 2,
              px: 3,
              py: 1,
              boxShadow: 2,
              '&:hover': {
                boxShadow: 4,
              }
            }}
          >
            Planifier les gardes
          </Button>
        </Box>

       

        <Box sx={{ height: "calc(100vh - 300px)", minHeight: "600px" }}>
          <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                   initialView="timeGridWeek"
                   locale={frLocale}
                   events={events}
                    eventClick={handleEventClick}
                   height="auto"
                   headerToolbar={{
                     left: "prev,next today",
                     center: "title",
                     right: "dayGridMonth,timeGridWeek",
                   }}
            eventContent={(eventInfo) => (
              <Box
                sx={{
                  p: 1,
                  borderRadius: 2,
                  bgcolor: eventInfo.event.backgroundColor,
                  color: "white",
                  whiteSpace: "normal",
                  overflow: "hidden",
                  cursor: "pointer",
                  position: "relative",
                  boxShadow: 2,
                  border: `2px solid ${eventInfo.event.borderColor}`,
                  '&:hover': {
                    boxShadow: 4,
                    transform: 'translateY(-1px)',
                    transition: 'all 0.2s ease-in-out',
                  }
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                  <Typography variant="body2" sx={{ fontSize: "1.2em" }}>
                    {getServiceIcon(eventInfo.event.extendedProps.service)}
                  </Typography>
                  <Typography variant="body2" fontWeight="bold" sx={{ flex: 1 }}>
                    {eventInfo.event.title}
                  </Typography>
                </Box>
                
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                  <Avatar 
                    sx={{ 
                      width: 24, 
                      height: 24, 
                      fontSize: "0.7rem",
                      bgcolor: "rgba(255, 255, 255, 0.2)",
                      border: "1px solid rgba(255, 255, 255, 0.3)"
                    }}
                  >
                    {getInitials(eventInfo.event.extendedProps.medecin?.username)}
                  </Avatar>
                  <Typography variant="caption" sx={{ fontSize: "0.75rem" }}>
                    Dr {eventInfo.event.extendedProps.medecin?.username || "Inconnu"}
                  </Typography>
                </Box>

                <Typography variant="caption" sx={{ 
                  display: "block",
                  fontSize: "0.7rem",
                  opacity: 0.9,
                  mb: 1
                }}>
                  {eventInfo.timeText}
                </Typography>

                <Tooltip title="Supprimer cette garde">
                  <IconButton
                    size="small"
                    onClick={(e) => handleEventDeleteClick(eventInfo.event, e)}
                    sx={{
                      position: "absolute",
                      top: 4,
                      right: 4,
                      color: "white",
                      bgcolor: "rgba(255, 255, 255, 0.2)",
                      width: 20,
                      height: 20,
                      '&:hover': {
                        bgcolor: "rgba(255, 255, 255, 0.3)",
                      }
                    }}
                  >
                    <DeleteIcon sx={{ fontSize: "0.8rem" }} />
                  </IconButton>
                </Tooltip>
              </Box>
            )}
            eventDidMount={(info) => {
              // Ajouter une animation d'apparition
              info.el.style.animation = 'fadeInScale 0.3s ease-out';
            }}
          />
        </Box>

        {/* Dialog des détails de l'événement */}
        <Dialog
          open={eventDetailsOpen}
          onClose={() => setEventDetailsOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ 
            display: "flex", 
            alignItems: "center", 
            gap: 2,
            bgcolor: selectedEvent ? getColorForService(selectedEvent.service) : "primary.main",
            color: "white"
          }}>
            <Typography variant="h5">
              {selectedEvent ? getServiceIcon(selectedEvent.service) : "🏥"}
            </Typography>
            <Box>
              <Typography variant="h6">
                {selectedEvent?.service}
              </Typography>
              <Typography variant="subtitle2" sx={{ opacity: 0.9 }}>
                Détails de la garde
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ mt: 2 }}>
            {selectedEvent && (
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Card variant="outlined">
                    <CardContent>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
                        <Avatar sx={{ bgcolor: getColorForService(selectedEvent.service) }}>
                          <PersonIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="h6">
                            Dr {selectedEvent.medecin?.username || "Inconnu"}
                          </Typography>
                          
                        </Box>
                      </Box>
                      
                      <Divider sx={{ my: 2 }} />
                      
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Typography variant="subtitle2" color="text.secondary">
                            Date
                          </Typography>
                          <Typography variant="body1">
                            {selectedEvent.start?.toLocaleDateString('fr-FR', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="subtitle2" color="text.secondary">
                            Horaires
                          </Typography>
                          <Typography variant="body1">
                            {selectedEvent.heureDebut} - {selectedEvent.heureFin}
                          </Typography>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )}
          </DialogContent>
        </Dialog>

        {/* Dialog de suppression amélioré */}
        <Dialog
          open={deleteDialogOpen}
          onClose={() => setDeleteDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle sx={{ 
            display: "flex", 
            alignItems: "center", 
            gap: 2,
            color: "error.main"
          }}>
            <DeleteIcon />
            Confirmer la suppression
          </DialogTitle>
          <DialogContent>
            {eventToDelete && (
              <Card variant="outlined" sx={{ mt: 2 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ 
                    display: "flex", 
                    alignItems: "center", 
                    gap: 1 
                  }}>
                    {getServiceIcon(eventToDelete.service)}
                    {eventToDelete.service}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Dr {eventToDelete.medecin?.username || "Inconnu"}
                  </Typography>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="body2">
                    📅 Date: {eventToDelete.start?.toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </Typography>
                  <Typography variant="body2">
                    ⏰ Heure: {eventToDelete.start?.toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })} - {eventToDelete.end?.toLocaleTimeString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </Typography>
                </CardContent>
              </Card>
            )}
            
            <Box mt={3} display="flex" justifyContent="flex-end" gap={2}>
              <Button 
                variant="outlined" 
                onClick={() => setDeleteDialogOpen(false)}
              >
                Annuler
              </Button>
              <Button
                variant="contained"
                color="error"
                onClick={handleDeleteGarde}
                disabled={isDeleting}
                startIcon={<DeleteIcon />}
              >
                {isDeleting ? "Suppression..." : "Confirmer"}
              </Button>
            </Box>
          </DialogContent>
        </Dialog>

        {/* Modal de génération avec overlay personnalisé */}
        {generateDialogOpen && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1300,
              padding: '16px'
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                handleCancelGeneration();
              }
            }}
          >
            <div
              style={{
                maxHeight: '90vh',
                overflowY: 'auto',
                width: '100%',
                maxWidth: '800px'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <GardeGeneration
                onGenerate={handleGeneratePlanning}
                onCancel={handleCancelGeneration}
                medecins={medecins}
              />
            </div>
          </div>
        )}
      </Box>

      <style jsx>{`
        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </Box>
  );
};

export default PlanningAdmin;