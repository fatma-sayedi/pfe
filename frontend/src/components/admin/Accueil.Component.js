import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Avatar,
  Stack,
  Divider,
  Paper,
  alpha,
  useTheme
} from '@mui/material';
import {
  MedicalServices,
  SwapHoriz,
  CalendarMonth,
  Notifications,
  Groups,
  CheckCircle,
  Warning,
  ArrowForward
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import teamImage from '../../assets/images/team.webp';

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



const Accueil = () => {
     const navigate = useNavigate();


  const theme = useTheme();

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1600, mx: 'auto' }}>
      

    

      {/* Main Features */}
      
      
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <FeatureCard
            icon={<CalendarMonth />}
            title="Planning des gardes"
            description="Visualisez et gérez le calendrier complet des gardes médicales"
            color={theme.palette.primary.main}
             onClick={() => navigate('/planningAdmin')} 
          />
        </Grid>
       
        <Grid item xs={12} md={4}>
          <FeatureCard
        icon={<Groups />}
        title="Gestion d'équipe"
        description="Consultez la disponibilité des médecins"
        color={theme.palette.info.main}
        onClick={() => navigate('/disponibiliteAdmin')} 
      />
        </Grid>
      </Grid>

     

      {/* Team Section */}
      <Card sx={{ mt: 4, p: 0, overflow: 'hidden' }}>
        <Grid container>
          <Grid item xs={12} md={6}>
            <Box sx={{ 
              height: '100%',
              minHeight: 300,
              backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.2)), url(${teamImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }} />
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ p: 4 }}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Votre équipe médicale
              </Typography>
              <Typography variant="body1" paragraph>
                Gérez efficacement les disponibilités et les compétences de votre équipe de médecins 
                pour une planification optimale des gardes.
              </Typography>
              <Button 
              onClick={() => navigate('/gestionMedecins')}
                variant="contained" 
                size="large" 
                endIcon={<ArrowForward />}
                sx={{ mt: 2 }}
              >
                Gérer l'équipe
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Card>
    </Box>
  );
};

export default Accueil;