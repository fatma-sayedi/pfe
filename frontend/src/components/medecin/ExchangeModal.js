import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
} from "@mui/material";
import axios from "axios";
import authHeader from "../../services/auth-header";
import { toast } from "react-toastify";

const ExchangeModal = ({ open, onClose, garde, onSuccess }) => {
  const [availableDoctors, setAvailableDoctors] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (garde) fetchAvailableDoctors();
  }, [garde]);

  const fetchAvailableDoctors = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `http://localhost:8080/api/exchange-requests/available-doctors/${garde.id}`,
        { headers: authHeader() }
      );
      setAvailableDoctors(res.data);
    } catch (err) {
      toast.error("Erreur lors de la récupération des médecins disponibles");
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequest = async (toMedecinId) => {
    try {
      await axios.post(
        `http://localhost:8080/api/exchange-requests`,
        {
          fromGardeId: garde.id,
          toMedecinId: toMedecinId,
        },
        { headers: authHeader() }
      );
      toast.success("Demande d’échange envoyée !");
      onSuccess();
      onClose();
    } catch (err) {
      toast.error("Erreur lors de l’envoi de la demande");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogTitle>🔄 Échanger la Garde - {garde?.title}</DialogTitle>
      <DialogContent>
        {loading ? (
          <CircularProgress />
        ) : availableDoctors.length > 0 ? (
          <List>
            {availableDoctors.map((doc) => (
              <ListItem key={doc.id} divider>
                <ListItemText
                  primary={doc.username}
                  secondary={doc.speciality}
                />
                <Button
                  variant="contained"
                  onClick={() => handleSendRequest(doc.id)}
                >
                  Envoyer Requête
                </Button>
              </ListItem>
            ))}
          </List>
        ) : (
          <p>Aucun médecin disponible.</p>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fermer</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ExchangeModal;
