import axios from "axios";
import React, { useEffect, useState } from "react";
import {
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Box,
  Button,
  CircularProgress,
  Alert,
  TextField,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Chip,
  IconButton,
  useTheme,
  styled,
  alpha
} from "@mui/material";
import {
  FirstPage as FirstPageIcon,
  LastPage as LastPageIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon
} from "@mui/icons-material";
import authHeader from "../../services/auth-header";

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

const DisponibiliteAdmin = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const theme = useTheme();
  
 
  const [page, setPage] = useState(0);
  const [rowsPerPage] = useState(4);
  const totalPages = Math.ceil(data.length / rowsPerPage);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        "http://localhost:8080/api/disponibilites",
        { headers: authHeader() }
      );
      setData(response.data);
    } catch (error) {
      setError("Erreur lors de la récupération des disponibilités");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

 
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
    <Box
      sx={{ 
        padding: "24px", 
        fontFamily: "'Poppins', 'Roboto', sans-serif",
        backgroundColor: theme.palette.background.default
      }}
    >
      <Typography variant="h4" gutterBottom sx={{ 
        fontWeight: 700,
        color: theme.palette.text.primary,
        mb: 4
      }}>
        Liste des disponibilités des médecins
      </Typography>

      {error && (
        <Alert severity="error" sx={{ 
          marginBottom: "24px",
          borderRadius: '12px',
          boxShadow: theme.shadows[1]
        }}>
          {error}
        </Alert>
      )}

      <TableContainer component={Paper} sx={{ 
        borderRadius: '16px',
        boxShadow: `0 8px 32px ${alpha(theme.palette.primary.main, 0.1)}`,
        overflow: 'hidden'
      }}>
        <Table>
          <TableHead sx={{ 
            backgroundColor: alpha(theme.palette.primary.main, 0.05)
          }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Nom</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Spécialité</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Date de début</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Date de fin</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Statut</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.length > 0 ? (
              data.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((dis) => (
                <TableRow key={dis.id} hover>
                  <TableCell>{`Dr. ${dis.medecin?.username || 'N/A'}`}</TableCell>
                  <TableCell>{dis.medecin?.speciality || 'N/A'}</TableCell>
                  <TableCell>{formatDate(dis.startDate)}</TableCell>
                  <TableCell>{formatDate(dis.endDate)}</TableCell>
                  <TableCell>
                    {new Date(dis.endDate) > new Date() ? (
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
                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                  <Box sx={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center',
                    gap: 2
                  }}>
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

        {/* Pagination */}
        {data.length > 0 && (
          <PaginationContainer>
            <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
              {`Affichage de ${page * rowsPerPage + 1}-${Math.min((page + 1) * rowsPerPage, data.length)} sur ${data.length} disponibilités`}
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
      </TableContainer>
    </Box>
  );
};

export default DisponibiliteAdmin;