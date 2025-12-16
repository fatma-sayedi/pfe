import React, { useState, useEffect } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Button,
  TextField,
  Box,
  Typography,
  Alert,
  CircularProgress
} from '@mui/material';
import ContrainteService from '../../services/contrainte.service';
import EventBus from '../../common/EventBus';

const ConstraintsManagement = () => {
  const [constraints, setConstraints] = useState(ContrainteService.getDefaultConstraints());
  const [editing, setEditing] = useState(false);
  const [tempConstraints, setTempConstraints] = useState({});
  const [contrainteId, setContrainteId] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadConstraints();
  }, []);

  const loadConstraints = async () => {
    try {
      setLoading(true);
      const data = await ContrainteService.getConstraints();
      setConstraints(data);
      setContrainteId(data.id || null);
    } catch (error) {
      setError(
        (error.response && error.response.data && error.response.data.message) ||
        error.message ||
        error.toString()
      );

      if (error.response && error.response.status === 401) {
        EventBus.dispatch("logout");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setTempConstraints(prev => ({
      ...prev,
      [name]: parseInt(value)
    }));
  };

  const toggleEdit = () => {
    setEditing(!editing);
    setTempConstraints({ ...constraints });
  };

  const saveConstraints = async () => {
    const constraintsData = {
      reposMinimum: tempConstraints.reposMinimum,
      maxGardesMois: tempConstraints.maxGardesMois,
      joursMaxConsecutifs: tempConstraints.joursMaxConsecutifs,
      dureeMaxGarde: tempConstraints.dureeMaxGarde
    };

    try {
      const response = contrainteId
        ? await ContrainteService.updateConstraints(contrainteId, constraintsData)
        : await ContrainteService.createConstraints(constraintsData);

      setConstraints(response.data);
      setContrainteId(response.data.id);
      setEditing(false);
      setMessage("Contraintes sauvegardées avec succès!");
    } catch (error) {
      setMessage("Erreur lors de la sauvegarde: " + 
        (error.response?.data?.message || error.message));
    }
  };

  const renderConstraintForm = () => (
    <Card sx={{ mt: 3 }}>
      <CardHeader title="Modifier les contraintes" />
      <CardContent>
        <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Temps minimum de repos (heures)"
            type="number"
            name="reposMinimum"
            value={tempConstraints.reposMinimum || ""}
            onChange={handleInputChange}
            inputProps={{ min: "12", max: "48" }}
            fullWidth
          />

          <TextField
            label="Durée maximale d'une garde (heures)"
            type="number"
            name="dureeMaxGarde"
            value={tempConstraints.dureeMaxGarde || ""}
            onChange={handleInputChange}
            inputProps={{ min: "1", max: "36" }}
            fullWidth
          />

          <TextField
            label="Nombre maximal de gardes par mois"
            type="number"
            name="maxGardesMois"
            value={tempConstraints.maxGardesMois || ""}
            onChange={handleInputChange}
            inputProps={{ min: "1", max: "15" }}
            fullWidth
          />

          <TextField
            label="Jours de garde consécutifs maximum"
            type="number"
            name="joursMaxConsecutifs"
            value={tempConstraints.joursMaxConsecutifs || ""}
            onChange={handleInputChange}
            inputProps={{ min: "1", max: "7" }}
            fullWidth
          />

          {message && (
            <Alert severity="info">{message}</Alert>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            <Button variant="outlined" onClick={toggleEdit}>
              Annuler
            </Button>
            <Button variant="contained" onClick={saveConstraints}>
              Enregistrer
            </Button>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  const renderConstraintsView = () => (
    <Card sx={{ mt: 3 }}>
      <CardHeader 
        
        action={
          <Button variant="outlined" size="small" onClick={toggleEdit}>
            Modifier
          </Button>
        }
      />
      <CardContent>
        <List>
          <ListItem>
            <ListItemText 
              primary="Temps minimum de repos" 
              secondary={`${constraints.reposMinimum} heures`} 
            />
          </ListItem>
          <ListItem>
            <ListItemText 
              primary="Durée maximale d'une garde" 
              secondary={`${constraints.dureeMaxGarde} heures`} 
            />
          </ListItem>
          <ListItem>
            <ListItemText 
              primary="Nombre maximal de gardes par mois" 
              secondary={constraints.maxGardesMois} 
            />
          </ListItem>
          <ListItem>
            <ListItemText 
              primary="Jours de garde consécutifs maximum" 
              secondary={constraints.joursMaxConsecutifs} 
            />
          </ListItem>
        </List>
      </CardContent>
    </Card>
  );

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
      
      {editing ? renderConstraintForm() : renderConstraintsView()}
    </Box>
  );
};

export default ConstraintsManagement;