import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Avatar,
  alpha,
  useTheme
} from '@mui/material';
import {
  SwapHoriz,
  ArrowForward,Rule
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import hospitalImage from '../assets/images/hospital.webp';
import { useNavigate } from 'react-router-dom';


const FeatureCard = ({ icon, title, description, color, onClick }) => {
  const theme = useTheme();
   

  return (
    <Card 
      component={motion.div}
      whileHover={{ y: -5, boxShadow: theme.shadows[6] }}
      sx={{ 
        height: '100%', 
        cursor: 'pointer',
        background: `linear-gradient(135deg, ${alpha(color, 0.1)} 0%, ${alpha(theme.palette.background.paper, 1)} 100%)`
      }}
      onClick={onClick}
    >
      <CardContent sx={{ textAlign: 'center', p: 3 }}>
        <Avatar sx={{ bgcolor: color, width: 56, height: 56, mb: 2, mx: 'auto' }}>
          {icon}
        </Avatar>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
        <Button 
          size="small" 
          endIcon={<ArrowForward />} 
          sx={{ mt: 2, color: color }}
        >
          Accéder
        </Button>
      </CardContent>
    </Card>
  );
};



const BoardModerator = () => {
  const [stats, setStats] = useState({
    
  });

  const navigate = useNavigate();

  const handleNavigateEchanges = () => navigate('/changement-garde-moderator');
  const handleNavigateRegles = () => navigate('/contrainte');
  const theme = useTheme();

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1600, mx: 'auto' }}>
      {/* Hero Section */}
      <Box 
        sx={{ 
          position: 'relative',
          borderRadius: 2,
          overflow: 'hidden',
          mb: 4,
          height: 300,
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${hospitalImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white'
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
       
        </motion.div>
      </Box>

  

      {/* Main Features */}
   
      <Grid container spacing={3} sx={{ mb: 4 }}>
        
        <Grid item xs={12} md={4}>
          <FeatureCard
            icon={<SwapHoriz />}
            title="Échanges de gardes"
            description="Approuvez ou refusez les demandes d'échange entre médecins"
            color={theme.palette.info.main}
              onClick={handleNavigateEchanges}
          />
        </Grid>
         <Grid item xs={12} md={4}>
          <FeatureCard
            icon={<Rule />}  
            title="Règles de planification"
            description="Configurez les règles et contraintes pour la planification automatique"
            color={theme.palette.info.main}
            onClick={handleNavigateRegles}
          />
        </Grid>
       
      </Grid>

  

    
    </Box>
  );
};

export default BoardModerator;