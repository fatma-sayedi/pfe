import React, { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import frLocale from "@fullcalendar/core/locales/fr";
import axios from "axios";

import MedecinService from "../../services/MedecinService";
import DisponibiliteModal from "./DisponibiliteModal";

import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Box,
  CircularProgress,
  ListItem,
  ListItemText,
} from "@mui/material";
import { List } from "antd";
import authHeader from "../../services/auth-header";

const Planning = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [exchangeModalVisible, setExchangeModalVisible] = useState(false);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [selectedGarde, setSelectedGarde] = useState(null);
  const [availableDoctors, setAvailableDoctors] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [disponibiliteModalVisible, setDisponibiliteModalVisible] =
    useState(false);

 
  const handleAddDisponibiliteSuccess = () => {
    toast.success("Disponibilité ajoutée avec succès !");
    fetchGardes();
    setDisponibiliteModalVisible(false);
  };
  const fetchGardes = async () => {
    setLoading(true);
    try {
      const data = await MedecinService.getGardes();
      const formattedEvents = data.map((garde) => ({
        id: garde.id,
        title: garde.service,
        start: `${garde.date}T${garde.heureDebut}`,
        end: `${garde.date}T${garde.heureFin}`,
        backgroundColor: "#3788d8",
        extendedProps: {
          type: "garde",
          medecinId: garde.medecinId,
          service: garde.service,
          date: garde.date,
        },
      }));
      setEvents(formattedEvents);
    } catch (error) {
      toast.error("Erreur lors du chargement des gardes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user) {
      setCurrentUser(user);
    }
    fetchGardes();
  }, []);

  const handleDeleteClick = (event) => {
    setSelectedGarde(event);
    setDeleteDialogVisible(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await axios.delete(
        `http://localhost:8080/api/medecin/gardes/${selectedGarde.id}`
      );
      toast.success("Garde supprimée !");
      fetchGardes();
    } catch (err) {
      toast.error("Erreur lors de la suppression");
      console.error("Suppression erreur:", err);
    } finally {
      setDeleteDialogVisible(false);
    }
  };

  const handleAdddisponibiliteSuccess = () => {
    toast.success("disponibilité ajoutée avec succès !");
    fetchGardes();
  };

  const handleChangerClick = async (event) => {
    setSelectedGarde({
      id: event.id,
      title: event.title,
      date: event.extendedProps.date,
      medecinId: event.extendedProps.medecinId,
    });
    setExchangeModalVisible(true);
    await fetchAvailableDoctors(event.id);
  };

  const fetchAvailableDoctors = async (gardeId) => {
    setModalLoading(true);
    try {
      const res = await axios.get(
        `http://localhost:8080/api/exchange-requests/available-doctors/${gardeId}`,
        { headers: authHeader() }
      );
      setAvailableDoctors(res.data);
    } catch (err) {
      toast.error("Erreur lors de la récupération des médecins disponibles");
    } finally {
      setModalLoading(false);
    }
  };

  const handleSendRequest = async (toMedecinId) => {
    try {
      await axios.post(
        `http://localhost:8080/api/exchange-requests`,
        {
          garde: { id: selectedGarde.id },
          fromMedecin: { id: currentUser.id },
          toMedecin: { id: toMedecinId },
          toMedecinStatus: "EN ATTENTE",
          moderatorStatus: "EN ATTENTE",
        },
        { headers: authHeader() }
      );
      toast.success("Demande d'échange envoyée !");
      setExchangeModalVisible(false);
      fetchGardes();
    } catch (err) {
      toast.error("Erreur lors de l'envoi de la requête");
      console.error("Error sending request:", err);
    }
  };

  return (
    <Box sx={{ padding: 3 }}>
  

      {/* Buttons */}
      <Box sx={{ display: "flex", gap: 2, mb: 3 }}>
        <Button
          variant="contained"
          onClick={() => setDisponibiliteModalVisible(true)}
         style={{
    backgroundColor: '#F9FAFB',
    color: '#4A5568',
    borderRadius: '8px',
    padding: '12px 24px',
    fontSize: '14px',
    fontWeight: 500,
    textTransform: 'none',
    transition: 'all 0.3s ease',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    '&:hover': {
      backgroundColor: '#40a9ff',
      transform: 'translateY(-1px)',
    },
    '&:active': {
      backgroundColor: '#096dd9',
      transform: 'translateY(0)'
    }
  }}
        >
          Déclarer une disponibilité
        </Button>
      
      </Box>

      {/* Calendar */}
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="timeGridWeek"
        locale={frLocale}
        events={events}
        height="auto"
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,timeGridWeek",
        }}
        eventContent={(eventInfo) => {
          const isIndispo =
            eventInfo.event.extendedProps.type === "indisponibilite";
          return (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                height: "100%",
                p: 0.5,
              }}
            >
              <Box
                sx={{
                  backgroundColor: isIndispo ? "grey.300" : "primary.main",
                  color: "white",
                  borderRadius: 1,
                  p: 0.5,
                  mb: 0.5,
                }}
              >
                {eventInfo.event.title}
              </Box>
              {!isIndispo && (
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}
                >
                  <Button
                    size="small"
                    variant="contained"
                    sx={{
                      backgroundColor: "white",
                      color: "primary.main",
                      "&:hover": { backgroundColor: "grey.100" },
                    }}
                    onClick={() => handleChangerClick(eventInfo.event)}
                  >
                    Echanger
                  </Button>
                
                </Box>
              )}
            </Box>
          );
        }}
      />

      {/* Exchange Modal */}
      <Dialog
        open={exchangeModalVisible}
        onClose={() => setExchangeModalVisible(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          🔄 Échanger la Garde - {selectedGarde?.title} ({selectedGarde?.date})
        </DialogTitle>
        <DialogContent>
          {modalLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
              <CircularProgress />
            </Box>
          ) : availableDoctors.length > 0 ? (
            <List>
              {availableDoctors.map((doctor) => (
                <ListItem key={doctor.id} divider>
                  <ListItemText
                    primary={`Dr. ${doctor.username}`}
                    secondary={`Spécialité: ${doctor.speciality}`}
                  />
                  <Button
                    variant="contained"
                    onClick={() => handleSendRequest(doctor.id)}
                  >
                    Confirmer
                  </Button>
                </ListItem>
              ))}
            </List>
          ) : (
            <Typography sx={{ p: 2 }}>
              Aucun médecin disponible pour cette date.
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExchangeModalVisible(false)}>Fermer</Button>
        </DialogActions>
      </Dialog>

      {/* Keep your other modals and dialogs */}
      <DisponibiliteModal
        visible={disponibiliteModalVisible}
        onClose={() => setDisponibiliteModalVisible(false)}
        onSuccess={handleAddDisponibiliteSuccess}
        currentUser={currentUser}
      />

      <Dialog
        open={deleteDialogVisible}
        onClose={() => setDeleteDialogVisible(false)}
      >
        <DialogTitle>Confirmer la suppression</DialogTitle>
        <DialogContent>
          <Typography>
            Êtes-vous sûr de vouloir supprimer cette garde :{" "}
            <strong>{selectedGarde?.title}</strong> ?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogVisible(false)}>Annuler</Button>
          <Button
            onClick={handleConfirmDelete}
            color="error"
            variant="contained"
          >
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>

      <ToastContainer />
    </Box>
  );
};

export default Planning;
