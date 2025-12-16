import React, { useEffect, useState } from "react";
import axios from "axios";
import authHeader from "../../services/auth-header";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  CircularProgress,
  Button,
  Chip,
} from "@mui/material";
import { toast } from "react-toastify";

const ExchangeGardeRequests = () => {
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user && user.id) {
      setUserId(user.id);
    }
  }, []);

  const fetchSentRequests = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `http://localhost:8080/api/exchange-requests/sent/${userId}`,
        { headers: authHeader() }
      );

      if (response.status === 200) {
        setSentRequests(response.data);
      }
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to fetch sent requests";
      setError(errorMsg);
      console.error("Error fetching sent requests:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReceivedRequests = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `http://localhost:8080/api/exchange-requests/received/${userId}`,
        { headers: authHeader() }
      );

      if (response.status === 200) {
        setReceivedRequests(response.data);
      }
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to fetch received requests";
      setError(errorMsg);
      console.error("Error fetching received requests:", error);
    } finally {
      // fetchReceivedRequests();
      setLoading(false);
    }
  };

  const fetchRequests = async () => {
    Promise.all([fetchSentRequests(), fetchReceivedRequests()]).catch(
      (error) => {
        setError("Failed to load requests");
        console.error("Error loading requests:", error);
      }
    );
  };
  // Replace your useEffect with:
  useEffect(() => {
    if (userId) {
      fetchRequests();
    }
  }, [userId]);

  const handleDeleteRequest = async (id) => {
    try {
      await axios.delete(`http://localhost:8080/api/exchange-requests/${id}`, {
        headers: authHeader(),
      });
      fetchRequests();
      toast.success("Requête supprimée avec succès");
    } catch (error) {
      setError("Erreur lors de la suppression.");
    }
  };

  const handleRespond = async (id, response) => {
    try {
      const res = await axios.put(
        `http://localhost:8080/api/exchange-requests/${id}/respond?response=${response}`,
        {},
        { headers: authHeader() }
      );

      // Handle success cases
      if (res.status === 200) {
        if (res.data.message) {
          // Already processed case
          toast.info(res.data.message);
        } else {
          // Successful update case
          toast.success(`Demande d'échange ${response.toLowerCase()} `);
        }
      }
    } catch (error) {
      // Handle error cases
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data ||
        error.message ||
        "Failed to respond to request";

      toast.error(`Error: ${errorMessage}`);

      // Log full error for debugging
      console.error("Error responding to request:", {
        error: error.response?.data,
        status: error.response?.status,
        config: error.config,
      });
    } finally {
      fetchReceivedRequests(); // Refresh the list
    }
  };
  const getStatusChip = (status) => {
    let color;
    switch (status) {
      case "EN ATTENTE":
        color = "default";
        break;
      case "ACCEPTÉE":
        color = "success";
        break;
      case "REFUSÉE":
        color = "error";
        break;
      default:
        color = "default";
    }
    return <Chip label={status} color={color} />;
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", padding: "20px" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ padding: "20px" }}>
     

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Received Requests */}
      <Typography variant="h5" gutterBottom sx={{ mt: 3 }}>
        📥 Requêtes Reçues
      </Typography>
      <TableContainer component={Paper} sx={{ mb: 4 }}>
        <Table>
          <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
            <TableRow>
              <TableCell>
                <strong>Médecin demandeur</strong>
              </TableCell>
              <TableCell>
                <strong>Service concerné</strong>
              </TableCell>
              <TableCell>
                <strong>Date de la garde</strong>
              </TableCell>
              <TableCell>
                <strong>Réponse personnelle</strong>
              </TableCell>
              <TableCell>
                <strong>Validation responsable</strong>
              </TableCell>
              <TableCell align="center">
                <strong>Actions</strong>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {receivedRequests.length > 0 ? (
              receivedRequests.map((req) => (
                <TableRow key={req.id}>
                  <TableCell>
                    {req.fromMedecin?.username || "Inconnu"}
                  </TableCell>
                  <TableCell>{req.garde?.service || "Non spécifié"}</TableCell>
                  <TableCell>{req.garde?.date || "Date inconnue"}</TableCell>
                  <TableCell>{getStatusChip(req.toMedecinStatus)}</TableCell>
                  <TableCell>{getStatusChip(req.moderatorStatus)}</TableCell>
                  <TableCell align="center">
                    {req.toMedecinStatus === "EN ATTENTE" && (
                      <>
                        <Button
                          variant="contained"
                          color="success"
                          onClick={() => handleRespond(req.id, "ACCEPTÉE")}
                          sx={{ mr: 1 }}
                        >
                          Accepter
                        </Button>
                        <Button
                          variant="outlined"
                          color="error"
                          onClick={() => handleRespond(req.id, "REFUSÉE")}
                        >
                          Refuser
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  Aucune requête reçue
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Sent Requests */}
      <Typography variant="h5" gutterBottom>
        📤 Requêtes Envoyées
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
            <TableRow>
              <TableCell>
                <strong>Médecin remplaçant</strong>
              </TableCell>
              <TableCell>
                <strong>Service concerné</strong>
              </TableCell>
              <TableCell>
                <strong>Date de la garde</strong>
              </TableCell>
              <TableCell>
                <strong>Réponse du Médecin remplaçant</strong>
              </TableCell>
              <TableCell>
                <strong>Validation responsable </strong>
              </TableCell>
              <TableCell align="center">
                <strong>Actions</strong>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sentRequests.length > 0 ? (
              sentRequests.map((req) => (
                <TableRow key={req.id}>
                  <TableCell>{req.toMedecin?.username || "Inconnu"}</TableCell>
                  <TableCell>{req.garde?.service || "Non spécifié"}</TableCell>
                  <TableCell>{req.garde?.date || "Date inconnue"}</TableCell>
                  <TableCell>{getStatusChip(req.toMedecinStatus)}</TableCell>
                  <TableCell>{getStatusChip(req.moderatorStatus)}</TableCell>
                  <TableCell align="center">
                  
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  Aucune requête envoyée
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default ExchangeGardeRequests;
