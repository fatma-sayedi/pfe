import React, { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Chip,
  Typography,
  CircularProgress,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from '@mui/material';
import axios from 'axios';
import { toast } from 'react-toastify';
import authHeader from '../../services/auth-header';

const GardeChangementRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [action, setAction] = useState('');
  const [processingId, setProcessingId] = useState(null);

  // Fetch all exchange requests
  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:8080/api/exchange-requests', {
        headers: authHeader()
      });
      setRequests(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Handle moderator decision
  const handleModeratorDecision = async (decision) => {
    try {
      setProcessingId(selectedRequest.id);
      await axios.put(
        `http://localhost:8080/api/exchange-requests/${selectedRequest.id}/moderator-approve?decision=${decision}`,
        {},
        { headers: authHeader() }
      );
      toast.success(`Demande ${decision.toLowerCase()} `);
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to process decision');
    } finally {
      setProcessingId(null);
      setOpenDialog(false);
    }
  };

  // Open confirmation dialog
  const handleOpenDialog = (request, action) => {
    setSelectedRequest(request);
    setAction(action);
    setOpenDialog(true);
  };

  // Close dialog
  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
         Liste des Échanges à modérer 
      </Typography>
      
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID de la demande</TableCell>
              <TableCell>Médecin demandeur</TableCell>
              <TableCell>Médecin remplaçant</TableCell>
              <TableCell>Service concerné</TableCell>
              <TableCell>Réponse du médecin</TableCell>
              <TableCell>Validation du responsable</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {requests.map((request) => (
              <TableRow key={request.id}>
                <TableCell>{request.id}</TableCell>
                <TableCell>{request.fromMedecin?.username}</TableCell>
                <TableCell>{request.toMedecin?.username}</TableCell>
                <TableCell>{request.garde?.service}</TableCell>
                <TableCell>
                  <Chip 
                    label={request.toMedecinStatus} 
                    color={
                      request.toMedecinStatus === 'ACCEPTÉE' ? 'success' : 
                      request.toMedecinStatus === 'REFUSÉE' ? 'error' : 'default'
                    } 
                  />
                </TableCell>
                <TableCell>
                  <Chip 
                    label={request.moderatorStatus} 
                    color={
                      request.moderatorStatus === 'ACCEPTÉE' ? 'success' : 
                      request.moderatorStatus === 'REFUSÉE' ? 'error' : 'default'
                    } 
                  />
                </TableCell>
                <TableCell>
                  {request.moderatorStatus === 'EN ATTENTE' && (
                    <>
                      <Button
                        variant="contained"
                        color="success"
                        size="small"
                        sx={{ mr: 1 }}
                        disabled={processingId === request.id}
                        onClick={() => handleOpenDialog(request, 'ACCEPTER')}
                      >
                        {processingId === request.id ? <CircularProgress size={24} /> : 'Accepter'}
                      </Button>
                      <Button
                        variant="contained"
                        color="error"
                        size="small"
                        disabled={processingId === request.id}
                        onClick={() => handleOpenDialog(request, 'REFUSER')}
                      >
                        {processingId === request.id ? <CircularProgress size={24} /> : 'Refuser'}
                      </Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Confirmation Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog}>
       
        <DialogContent>
          <DialogContentText>
            Êtes-vous sûr de vouloir {action.toLowerCase()}  cette demande d'échange ?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button 
            onClick={() => handleModeratorDecision(action === 'ACCEPTER' ? 'ACCEPTÉE' : 'REFUSÉE')}
            color={action === 'ACCEPTER' ? 'success' : 'error'}
            variant="contained"
          >
            Confirmer 
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default GardeChangementRequests;