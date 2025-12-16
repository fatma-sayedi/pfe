import React from "react";
import EventBus from "../../common/EventBus";
import { Drawer, List, ListItem, ListItemText, Typography, Box,Avatar  } from "@mui/material";
import {
 
  CalendarToday as PlanningIcon,
  Person as DoctorIcon,
  BarChart as StatsIcon,
  EventAvailable as AvailabilityIcon,
  AutoAwesome as GenerateIcon,
  Logout as LogoutIcon 

} from "@mui/icons-material";
import adm from "../../assets/images/admin.webp";
import HomeIcon from '@mui/icons-material/Home';


const listItemStyle = {
  padding: "12px 20px",
  fontSize: "14px",
  "&:hover": {
    backgroundColor: "#e3f2fd",
  }
};

function Sidebar({ changeView }) {
  return (
    <Drawer
      variant="permanent"
     sx={{
        "& .MuiDrawer-paper": {
          width: 260,
          backgroundColor: "#f8f9fa",
          height: "100%",
          borderRight: "none",
          boxShadow: "1px 0 5px rgba(0,0,0,0.1)",
          position: "relative", 
          overflowY: "auto", 
          marginLeft: "-200px",
          height: "100%", 
          minHeight: "100vh", 
         
        },
      }}
    >
  <Box 
  sx={{
    padding: "10px 8px", 
    textAlign: "center",
    marginBottom: "10px", 
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px", 
    background: "linear-gradient(to bottom, #f8f9fa 0%, #e9ecef 100%)",
    borderRadius: "0 0 10px 10px",
    height: "min-content", 
    minHeight: "fit-content" 
  }}
>
  <Avatar 
    alt="Admin" 
    src={adm} 
    sx={{ 
      width: 64, 
      height: 64, 
      boxShadow: 2, 
      "&:hover": {
        transform: "scale(1.04)", 
        transition: "transform 0.2s ease"
      }
    }}
  />
  <Typography 
    variant="subtitle1" 
    component="div" 
    sx={{ 
      fontWeight: 600, 
      color: "primary.dark",
      textTransform: "uppercase",
      letterSpacing: "0.8px", 
      fontSize: "0.95rem", 
      lineHeight: 1.2 
    }}
  >
    Admin
  </Typography>
</Box>
      <List>

        <ListItem 
          button 
          onClick={() => changeView("dashboard")} 
          sx={listItemStyle}
        >
          <HomeIcon color="primary" sx={{ mr: 2 }} />
          <ListItemText primary="Accueil" />
        </ListItem>

        <ListItem 
          button 
          onClick={() => changeView("statistics")} 
          sx={listItemStyle}
        >
          <StatsIcon color="primary" sx={{ mr: 2 }} />
          <ListItemText primary="Statistiques" />
        </ListItem>


        


        <ListItem 
          button 
          onClick={() => changeView("gestionMedecins")} 
          sx={listItemStyle}
        >
          <DoctorIcon color="primary" sx={{ mr: 2 }} />
          <ListItemText primary="Gestion des médecins" />
        </ListItem>

          <ListItem 
          button 
          onClick={() => changeView("generate")} 
          sx={listItemStyle}
        >
          <GenerateIcon color="primary" sx={{ mr: 2 }} />
          <ListItemText primary="Génerer" />
        </ListItem>

        <ListItem 
          button 
          onClick={() => changeView("planning")} 
          sx={listItemStyle}
        >
          <PlanningIcon color="primary" sx={{ mr: 2 }} />
          <ListItemText primary="Planning" />
        </ListItem>

        <ListItem 
          button 
          onClick={() => changeView("disponibilite")} 
          sx={listItemStyle}
        >
          <AvailabilityIcon color="primary" sx={{ mr: 2 }} />
          <ListItemText primary="Disponibilités" />
        </ListItem>

        <ListItem 
          button 
          onClick={() => {
            EventBus.dispatch("logout");
            window.location.href = '/login'; 
          }} 
          sx={listItemStyle}
        >
          <LogoutIcon color="primary" sx={{ mr: 2 }} />
          <ListItemText primary="LogOut" />
        </ListItem>
        

      </List>
    </Drawer>
  );
}

export default Sidebar;