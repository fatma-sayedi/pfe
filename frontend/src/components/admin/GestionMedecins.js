import React, { useEffect, useState } from "react";
import {Typography,Paper,Table,TableBody,TableCell,TableContainer,TableHead,TableRow,Box,Button,CircularProgress,
  Alert,TextField,Dialog,DialogActions,DialogContent,DialogTitle,IconButton,Tooltip,Avatar,Chip,
  useTheme,styled,alpha,MenuItem,Select,TablePagination} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  MedicalServices as MedicalServicesIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  FirstPage as FirstPageIcon,
  LastPage as LastPageIcon
} from "@mui/icons-material";

import SearchIcon from '@mui/icons-material/Search';
import InputAdornment from '@mui/material/InputAdornment';

import AuthService from "../../services/auth.service";
import AdminService from "../../services/admin.service";
import axios from "axios";
import authHeader from "../../services/auth-header";
import { isEmail } from "validator";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { motion } from 'framer-motion';


const AnimatedPaper = motion(styled(Paper)(({ theme }) => ({
  borderRadius: '16px',
  boxShadow: `0 8px 32px ${alpha(theme.palette.primary.main, 0.1)}`,
  overflow: 'hidden',
  transition: 'transform 0.3s ease-in-out',
  '&:hover': {
    transform: 'translateY(-5px)'
  }
})));


const StyledTableCell = styled(TableCell)(({ theme }) => ({
  fontWeight: 600,
  color: theme.palette.text.secondary,
  borderBottom: `1px solid ${theme.palette.divider}`
}));


const GradientButton = styled(Button)(({ theme }) => ({
  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
  color: 'white',
  borderRadius: '12px',
  padding: '10px 20px',
  fontWeight: 600,
  textTransform: 'none',
  boxShadow: 'none',
  '&:hover': {
    boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`
  }
}));


const PaginationContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '16px 24px',
  backgroundColor: alpha(theme.palette.primary.main, 0.02),
  borderTop: `1px solid ${theme.palette.divider}`,
}));

const PaginationControls = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
}));

const PaginationButton = styled(IconButton)(({ theme }) => ({
  color: theme.palette.primary.main,
  backgroundColor: alpha(theme.palette.primary.main, 0.1),
  borderRadius: '8px',
  width: '40px',
  height: '40px',
  '&:hover': {
    backgroundColor: alpha(theme.palette.primary.main, 0.2),
  },
  '&:disabled': {
    color: theme.palette.text.disabled,
    backgroundColor: alpha(theme.palette.text.disabled, 0.1),
  }
}));

const PageInfo = styled(Typography)(({ theme }) => ({
  fontWeight: 600,
  color: theme.palette.text.primary,
  margin: '0 16px',
  minWidth: '120px',
  textAlign: 'center'
}));

function GestionMedecins() {
  const theme = useTheme();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [page, setPage] = useState(0);
  const [rowsPerPage] = useState(4);

  const [openDialog, setOpenDialog] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [editedData, setEditedData] = useState({
    username: "",
    email: "",
    speciality: ""
  });
  const [errors, setErrors] = useState({
    username: "",
    email: "",
    speciality: ""
  });

  
  const specialities = [
      "Cardiologie",
  "Pédiatrie",
  "Radiologie",
  "Chirurgie",
  "Médecine générale",
  "Urgences"
   
  ];

  const [disponibilites, setDisponibilites] = useState([]);
  const [loadingDispos, setLoadingDispos] = useState(false);
  const [openDispoDialog, setOpenDispoDialog] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await AuthService.getUsers();
        setUsers(response.data);
      } catch (error) {
        setError("Erreur lors de la récupération des utilisateurs.");
        console.error("Erreur:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchUsers();
  }, []);

  const filteredUsers = users.filter((user) => {
  const matchesSearch = 
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.speciality.toLowerCase().includes(searchTerm.toLowerCase());
  
  return matchesSearch;
});

  
  const paginatedUsers = filteredUsers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
const totalPages = Math.ceil(filteredUsers.length / rowsPerPage);
  

  const handleFirstPageButtonClick = () => {
    setPage(0);
  };

  const handleBackButtonClick = () => {
    setPage(page - 1);
  };

  const handleNextButtonClick = () => {
    setPage(page + 1);
  };

  const handleLastPageButtonClick = () => {
    setPage(Math.max(0, totalPages - 1));
  };

  const handleDelete = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce médecin ?")) {
      try {
        await AdminService.deleteUser(id);
        setUsers(users.filter((user) => user.id !== id));
        
      
        const newTotalPages = Math.ceil((users.length - 1) / rowsPerPage);
        if (page >= newTotalPages && newTotalPages > 0) {
          setPage(newTotalPages - 1);
        }
        
        toast.success('Médecin supprimé avec succès', {
          icon: '✅',
          style: {
            borderRadius: '12px',
            background: theme.palette.background.paper,
            color: theme.palette.text.primary,
            boxShadow: theme.shadows[4]
          }
        });
      } catch (error) {
        let errorMessage = 'Erreur lors de la suppression';
        
        if (error.response?.status === 409 || 
            error.response?.data?.message?.toLowerCase().includes('constraint') ||
            error.message.toLowerCase().includes('constraintviolation') ||
            error.response?.data?.message?.toLowerCase().includes('foreign key')) {
          errorMessage = 'Impossible de supprimer: ce médecin a des gardes programmées';
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        }
        
        toast.error(errorMessage, {
          icon: '❌',
          style: {
            borderRadius: '12px',
            background: theme.palette.error.light,
            color: theme.palette.error.contrastText,
            boxShadow: theme.shadows[4]
          }
        });
      }
    }
  };

  const handleEdit = (user) => {
    setCurrentUser(user);
    setEditedData({
      username: user.username,
      email: user.email,
      speciality: user.speciality
    });
    setErrors({
      username: "",
      email: "",
      speciality: ""
    });
    setOpenDialog(true);
  };

  const validateForm = () => {
    let valid = true;
    const newErrors = {
      username: "",
      email: "",
      speciality: ""
    };

    if (!editedData.username.trim()) {
      newErrors.username = "Le nom est requis";
      valid = false;
    }

    if (!editedData.email) {
      newErrors.email = "L'email est requis";
      valid = false;
    } else if (!isEmail(editedData.email)) {
      newErrors.email = "Veuillez entrer un email valide";
      valid = false;
    }

    if (!editedData.speciality) {
      newErrors.speciality = "La spécialité est requise";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleUpdate = async () => {
    if (!validateForm()) return;

    // Vérifier si des modifications ont été apportées
    if (
      editedData.username === currentUser.username &&
      editedData.email === currentUser.email &&
      editedData.speciality === currentUser.speciality
    ) {
      setOpenDialog(false);
      return;
    }

    try {
      await AdminService.updateUser(currentUser.id, editedData);
      setUsers(users.map((user) => 
        user.id === currentUser.id ? { ...user, ...editedData } : user
      ));
      setOpenDialog(false);
      toast.success('Médecin modifié avec succès', {
        icon: '✅',
        style: {
          borderRadius: '12px',
          background: theme.palette.success.light,
          color: theme.palette.success.contrastText,
          boxShadow: theme.shadows[4]
        }
      });
    } catch (error) {
      const msg = error.response?.data?.message || "Erreur lors de la modification";
      toast.error(msg, {
        icon: '❌',
        style: {
          borderRadius: '12px',
          background: theme.palette.error.light,
          color: theme.palette.error.contrastText,
          boxShadow: theme.shadows[4]
        }
      });
    }
  };

  const fetchDisponibilites = async (doctorId) => {
    setLoadingDispos(true);
    try {
      const response = await axios.get(
        "http://localhost:8080/api/disponibilites",
        { headers: authHeader() }
      );
      
      const filteredDispos = response.data.filter(
        dispo => dispo.medecin && dispo.medecin.id === doctorId
      );
      
      setDisponibilites(filteredDispos);
    } catch (error) {
      console.error("Erreur lors de la récupération des disponibilités:", error);
      toast.error("Erreur lors de la récupération des disponibilités", {
        icon: '❌',
        style: {
          borderRadius: '12px',
          background: theme.palette.error.light,
          color: theme.palette.error.contrastText,
          boxShadow: theme.shadows[4]
        }
      });
    } finally {
      setLoadingDispos(false);
    }
  };

  const handleViewDispos = (user) => {
    setSelectedDoctor(user);
    fetchDisponibilites(user.id);
    setOpenDispoDialog(true);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
      
    }).format(date);
  };

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '300px',
        backgroundColor: alpha(theme.palette.primary.main, 0.05),
        borderRadius: '16px'
      }}>
        <CircularProgress size={60} thickness={4} sx={{ color: theme.palette.primary.main }} />
      </Box>
    );
  }

  return (
    
    <Box sx={{ 
      padding: "24px",
      fontFamily: "'Poppins', 'Roboto', sans-serif",
      backgroundColor: theme.palette.background.default
    }}>
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        mb: 4
      }}>
        <MedicalServicesIcon sx={{ 
          fontSize: 40, 
          color: theme.palette.primary.main,
          backgroundColor: alpha(theme.palette.primary.main, 0.1),
          padding: 1,
          borderRadius: '12px'
        }} />
        <Typography variant="h4" sx={{ 
          fontWeight: 700,
          color: theme.palette.text.primary,
          letterSpacing: '-0.5px'
        }}>
          Gestion des Médecins
        </Typography>
      </Box>

          <TextField
        variant="outlined"
        placeholder="Rechercher un médecin..."
        value={searchTerm}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          setPage(0); // Reset à la première page lors d'une nouvelle recherche
        }}
        sx={{
          minWidth: '300px',
          '& .MuiOutlinedInput-root': {
            borderRadius: '12px',
            mb: 4,
          }
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: theme.palette.text.secondary }} />
            </InputAdornment>
          )
        }}
      />


      {error && (
        <Alert severity="error" sx={{ 
          marginBottom: "24px",
          borderRadius: '12px',
          boxShadow: theme.shadows[1]
        }}>
          {error}
        </Alert>
      )}

      <AnimatedPaper
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <TableContainer>
          <Table>
            <TableHead sx={{ 
              backgroundColor: alpha(theme.palette.primary.main, 0.05)
            }}>
              <TableRow>
                <StyledTableCell>Médecin</StyledTableCell>
                <StyledTableCell>Email</StyledTableCell>
                <StyledTableCell>Spécialité</StyledTableCell>
                <StyledTableCell>Disponibilités</StyledTableCell>
                <StyledTableCell>Modifier</StyledTableCell>
                <StyledTableCell>Supprimer</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((user) => (
                  <TableRow 
                    key={user.id}
                    hover
                    sx={{ 
                      '&:last-child td, &:last-child th': { border: 0 },
                      '&:hover': {
                        backgroundColor: alpha(theme.palette.primary.main, 0.03)
                      }
                    }}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box>
                          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                            {user.username}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <EmailIcon sx={{ 
                          color: theme.palette.text.secondary,
                          fontSize: 18
                        }} />
                        {user.email}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={user.speciality} 
                        size="small" 
                        sx={{ 
                          backgroundColor: alpha(theme.palette.secondary.main, 0.1),
                          color: theme.palette.secondary.dark
                        }} 
                      />
                    </TableCell>
                    <TableCell>
                      <Tooltip title="Voir les disponibilités" arrow>
                        <IconButton 
                          onClick={() => handleViewDispos(user)}
                          sx={{ 
                            color: theme.palette.primary.main,
                            '&:hover': {
                              backgroundColor: alpha(theme.palette.primary.main, 0.1),
                            }
                          }}
                        >
                          <ScheduleIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Tooltip title="Modifier" arrow>
                        <IconButton 
                          onClick={() => handleEdit(user)}
                          sx={{ 
                            color: theme.palette.info.main,
                            '&:hover': {
                              backgroundColor: alpha(theme.palette.info.main, 0.1),
                            }
                          }}
                        >
                          <EditIcon />
                        </IconButton> 
                      </Tooltip>
                    </TableCell>
                    <TableCell>
                      <Tooltip title="Supprimer" arrow>
                        <IconButton 
                          onClick={() => handleDelete(user.id)}
                          sx={{ 
                            color: theme.palette.info.main,
                            '&:hover': {
                              backgroundColor: alpha(theme.palette.error.main, 0.1),
                            }
                          }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Box sx={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center',
                      gap: 2
                    }}>
                      <MedicalServicesIcon sx={{ 
                        fontSize: 60, 
                        color: theme.palette.text.disabled,
                        opacity: 0.5
                      }} />
                      <Typography variant="h6" sx={{ 
                        color: theme.palette.text.disabled
                      }}>
                        Aucun médecin trouvé
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination personnalisée */}
        {users.length > 0 && (
          <PaginationContainer>
            <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
              {`Affichage de ${page * rowsPerPage + 1}-${Math.min((page + 1) * rowsPerPage, filteredUsers.length)} sur ${filteredUsers.length} médecins`}
            </Typography>
                        
            <PaginationControls>
              <PaginationButton
                onClick={handleFirstPageButtonClick}
                disabled={page === 0}
                title="Première page"
              >
                <FirstPageIcon />
              </PaginationButton>
              
              <PaginationButton
                onClick={handleBackButtonClick}
                disabled={page === 0}
                title="Page précédente"
              >
                <ChevronLeftIcon />
              </PaginationButton>
              
              <PageInfo>
                Page {page + 1} sur {totalPages}
              </PageInfo>
              
              <PaginationButton
                onClick={handleNextButtonClick}
                disabled={page >= totalPages - 1}
                title="Page suivante"
              >
                <ChevronRightIcon />
              </PaginationButton>
              
              <PaginationButton
                onClick={handleLastPageButtonClick}
                disabled={page >= totalPages - 1}
                title="Dernière page"
              >
                <LastPageIcon />
              </PaginationButton>
            </PaginationControls>
          </PaginationContainer>
        )}
      </AnimatedPaper>

      {/* Dialog pour modifier les informations */}
      <Dialog 
        open={openDialog} 
        onClose={() => setOpenDialog(false)}
        PaperProps={{
          sx: {
            borderRadius: '16px',
            padding: '16px',
            width: '500px',
            maxWidth: '90vw',
            background: theme.palette.background.paper,
            boxShadow: theme.shadows[10]
          }
        }}
      >
        <DialogTitle sx={{ 
          fontWeight: 600,
          color: theme.palette.primary.main,
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}>
          <EditIcon color="primary" />
          Modifier les informations du médecin
        </DialogTitle>
        <DialogContent>
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            gap: 3,
            mt: 2
          }}>
            <Box sx={{ 
              backgroundColor: alpha(theme.palette.primary.main, 0.05),
              borderRadius: '12px',
              padding: '16px'
            }}>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                ID: {currentUser?.id}
              </Typography>
            </Box>
            
            <TextField
              label="Nom du médecin"
              fullWidth
              variant="outlined"
              value={editedData.username}
              onChange={(e) => setEditedData({...editedData, username: e.target.value})}
              error={!!errors.username}
              helperText={errors.username}
              sx={{ 
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                }
              }}
              InputProps={{
                startAdornment: (
                  <PersonIcon sx={{ 
                    color: theme.palette.text.secondary,
                    mr: 1
                  }} />
                )
              }}
            />
            
            <TextField
              label="Email"
              type="email"
              fullWidth
              variant="outlined"
              value={editedData.email}
              onChange={(e) => setEditedData({...editedData, email: e.target.value})}
              error={!!errors.email}
              helperText={errors.email}
              sx={{ 
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                }
              }}
              InputProps={{
                startAdornment: (
                  <EmailIcon sx={{ 
                    color: theme.palette.text.secondary,
                    mr: 1
                  }} />
                )
              }}
            />
            
            <Select
              value={editedData.speciality}
              onChange={(e) => setEditedData({...editedData, speciality: e.target.value})}
              error={!!errors.speciality}
              displayEmpty
              fullWidth
              sx={{
                borderRadius: '12px',
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: errors.speciality ? theme.palette.error.main : undefined,
                }
              }}
              renderValue={(selected) => selected || "Sélectionnez une spécialité"}
            >
              <MenuItem disabled value="">
                <em>Sélectionnez une spécialité</em>
              </MenuItem>
              {specialities.map((speciality) => (
                <MenuItem key={speciality} value={speciality}>
                  {speciality}
                </MenuItem>
              ))}
            </Select>
            {errors.speciality && (
              <Typography variant="caption" color="error">
                {errors.speciality}
              </Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ 
          padding: '16px 24px',
          gap: 2
        }}>
          <Button 
            onClick={() => setOpenDialog(false)} 
            sx={{
              borderRadius: '12px',
              padding: '8px 20px',
              textTransform: 'none',
              fontWeight: 600,
              color: theme.palette.text.secondary
            }}
          >
            Annuler
          </Button>
          <GradientButton
            onClick={handleUpdate}
          >
            Enregistrer
          </GradientButton>
        </DialogActions>
      </Dialog>

      {/* Dialog pour afficher les disponibilités */}
      <Dialog 
        open={openDispoDialog} 
        onClose={() => setOpenDispoDialog(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '16px',
            background: theme.palette.background.paper,
            boxShadow: theme.shadows[10]
          }
        }}
      >
        <DialogTitle sx={{ 
          fontWeight: 600,
          color: theme.palette.primary.main,
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}>
          <ScheduleIcon color="primary" />
          Disponibilités de Dr. {selectedDoctor?.username}
        </DialogTitle>
        <DialogContent>
          {loadingDispos ? (
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center',
              minHeight: '200px'
            }}>
              <CircularProgress size={50} thickness={4} sx={{ color: theme.palette.primary.main }} />
            </Box>
          ) : (
            <AnimatedPaper
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <TableContainer>
                <Table>
                  <TableHead sx={{ 
                    backgroundColor: alpha(theme.palette.primary.main, 0.05)
                  }}>
                    <TableRow>
                      <StyledTableCell>Date de début</StyledTableCell>
                      <StyledTableCell>Date de fin</StyledTableCell>
                      <StyledTableCell>Statut</StyledTableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {disponibilites.length > 0 ? (
                      disponibilites.map((dispo) => (
                        <TableRow 
                          key={dispo.id}
                          hover
                          sx={{ 
                            '&:last-child td, &:last-child th': { border: 0 },
                            '&:hover': {
                              backgroundColor: alpha(theme.palette.primary.main, 0.03)
                            }
                          }}
                        >
                          <TableCell>{formatDate(dispo.startDate)}</TableCell>
                          <TableCell>{formatDate(dispo.endDate)}</TableCell>
                          <TableCell>
                            {new Date(dispo.endDate) > new Date() ? (
                              <Chip 
                                label="Active" 
                                size="small"
                                sx={{ 
                                  backgroundColor: alpha(theme.palette.success.main, 0.1),
                                  color: theme.palette.success.dark
                                }}
                              />
                            ) : (
                              <Chip 
                                label="Passée" 
                                size="small"
                                sx={{ 
                                  backgroundColor: alpha(theme.palette.grey[500], 0.1),
                                  color: theme.palette.grey[600]
                                }}
                              />
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                          <Box sx={{ 
                            display: 'flex', 
                            flexDirection: 'column', 
                            alignItems: 'center',
                            gap: 2
                          }}>
                            <ScheduleIcon sx={{ 
                              fontSize: 60, 
                              color: theme.palette.text.disabled,
                              opacity: 0.5
                            }} />
                            <Typography variant="h6" sx={{ 
                              color: theme.palette.text.disabled
                            }}>
                              Aucune disponibilité trouvée
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </AnimatedPaper>
          )}
        </DialogContent>
        <DialogActions sx={{ 
          padding: '16px 24px'
        }}>
          <GradientButton onClick={() => setOpenDispoDialog(false)}>
            Fermer
          </GradientButton>
        </DialogActions>
      </Dialog>
      
      <ToastContainer 
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={theme.palette.mode}
        toastStyle={{
          borderRadius: '12px',
          fontFamily: "'Poppins', 'Roboto', sans-serif"
        }}
      />
    </Box>
  );
}

export default GestionMedecins;