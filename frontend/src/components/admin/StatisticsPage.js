import React, { useState, useEffect } from "react";
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Divider,
  Box,
  Button,
  CircularProgress
} from "@mui/material";
import { PieChart, Pie, BarChart, Bar, Cell, Tooltip, Legend, ResponsiveContainer, XAxis, YAxis, CartesianGrid } from "recharts";
import { toast } from "react-toastify";
import { jsPDF } from "jspdf";
import autoTable from 'jspdf-autotable'; 
import AdminService from "../../services/admin.service";
import axios from "axios";
import authHeader from "../../services/auth-header";


const COLORS = [
  "#48dbfb", "#a55eea", "#fd79a8", "#e17055",
  "#1dd1a1", "#576574", "#fdcb6e", "#feca57",
  "#0984e3", "#ff6b6b"
];

const StatisticsPage = () => {
  const [stats, setStats] = useState(null);
  const [mostSolicitedDoctors, setMostSolicitedDoctors] = useState([]);
  const [doctorStats, setDoctorStats] = useState({
  totalDoctors: 0,
  availableDoctors: 0
});
  const [loading, setLoading] = useState(true);
const [pdfLoading, setPdfLoading] = useState(false);

// Nouvelle fonction pour calculer les médecins disponibles
const calculateAvailableDoctors = async () => {
  try {
    // Récupérer toutes les disponibilités
    const response = await axios.get("http://localhost:8080/api/disponibilites", {
      headers: authHeader()
    });
    
    const disponibilites = response.data;
    const currentDate = new Date();
    
    // Filtrer les disponibilités actives et extraire les médecins uniques
    const availableDoctors = disponibilites
      .filter(disp => new Date(disp.endDate) > currentDate)
      .reduce((uniqueDoctors, disp) => {
        if (!uniqueDoctors.some(doc => doc.id === disp.medecin.id)) {
          uniqueDoctors.push(disp.medecin);
        }
        return uniqueDoctors;
      }, []);
    
    return availableDoctors.length;
  } catch (error) {
    console.error("Erreur lors du calcul des médecins disponibles:", error);
    return 0;
  }
};


  const loadStats = async () => {
    try {
      setLoading(true);
      
      // Charger les statistiques par service
      const statsResponse = await AdminService.getGardeStatsByService();
      setStats(statsResponse);
      
      // Charger les médecins les plus sollicités
      const doctorsResponse = await AdminService.getMostSolicitedDoctors();
      setMostSolicitedDoctors(doctorsResponse);

      // Charger les statistiques des médecins
    const totalDoctors = await AdminService.getTotalDoctors();
     const availableDoctors = await calculateAvailableDoctors();
    
    setDoctorStats({
      totalDoctors,
      availableDoctors
    });
      
    } catch (error) {
      console.error("Erreur:", error);
      toast.error("Erreur lors du chargement des statistiques");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

 const SimpleStatsCard = ({ value, label }) => (
  <Card sx={{ 
    height: '100%',
    transition: 'all 0.3s ease',
    '&:hover': {
      transform: 'translateY(-5px)',
      boxShadow: '0 10px 20px rgba(0,0,0,0.1)'
    }
  }}>
    <CardContent sx={{ textAlign: 'center' }}>
      <Typography variant="h4" component="div" sx={{ 
        fontWeight: 'bold',
        color: '#2d3436',
        mb: 1
      }}>
        {value}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{
        fontSize: '0.9rem',
        color: '#636e72'
      }}>
        {label}
      </Typography>
    </CardContent>
  </Card>
);
  const prepareChartData = () => {
    if (!stats) return [];
    
    return Object.entries(stats)
      .filter(([key]) => key !== 'total')
      .map(([name, data]) => ({
        name,
        value: data.count,
        percentage: data.percentage
      }));
  };

  const prepareMedecinData = () => {
    if (!mostSolicitedDoctors || mostSolicitedDoctors.length === 0) return [];
    
    return mostSolicitedDoctors.map(medecin => ({
      name: `Dr. ${medecin.nom} `,
      value: medecin.nbGardes
    }));
  };

  
  
const generatePdfReport = () => {
  try {
    setPdfLoading(true);
    
    const doc = new jsPDF();
    const date = new Date().toLocaleDateString('fr-FR');
    
    // Titre
    doc.setFontSize(18);
    doc.text(`Rapport des gardes - ${date}`, 14, 20);
    
    
    // Statistiques
    doc.setFontSize(12);
    doc.text(`Total des gardes: ${stats?.total || 0}`, 14, 30);
    
    // Tableau des services
    doc.text("Répartition par service:", 14, 45);
    autoTable(doc, {  // Utilisation de autoTable directement
      startY: 50,
      head: [['Service', 'Nombre', 'Pourcentage']],
      body: prepareChartData().map(item => [item.name, item.value, `${item.percentage}%`]),
      headStyles: { fillColor: '#48dbfb' }
    });
    
    // Tableau des médecins
    doc.text("Médecins les plus sollicités:", 14, doc.lastAutoTable.finalY + 15);
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 20,
      head: [['#', 'Médecin', 'Nombre de gardes']],
      body: prepareMedecinData().map((item, index) => [index + 1, item.name, item.value]),
      headStyles: { fillColor: '#a55eea' }
    });
    
    // Pied de page
    doc.setFontSize(10);
    doc.text(`Généré le ${new Date().toLocaleString()}`, 105, 285, { align: 'center' });
    
    doc.save(`rapport-gardes-${date}.pdf`);
    toast.success("Rapport PDF généré avec succès");
    
  } catch (error) {
    toast.error("Erreur lors de la génération du PDF");
    console.error(error);
  } finally {
    setPdfLoading(false);
  }
};
  return (
    
    <Grid container spacing={3}>
    

  <Grid item xs={12} sm={6} md={3}>
    <SimpleStatsCard 
      value={doctorStats.totalDoctors} 
      label="Total des Médecins" 
    />
  </Grid>
  
  <Grid item xs={12} sm={6} md={3}>
    <SimpleStatsCard 
      value={doctorStats.availableDoctors} 
      label="Médecins disponibles" 
    />
  </Grid>
  
  <Grid item xs={12} sm={6} md={3}>
    <SimpleStatsCard 
      value={stats?.total || 0} 
      label="Total des gardes" 
    />
  </Grid>
  
 

      <Grid item xs={12} md={6}>
        <Card sx={{ height: '100%' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Répartition des gardes par service
            </Typography>
            
            {loading ? (
              <Box sx={{ 
                height: 400, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center' 
              }}>
                <CircularProgress />
              </Box>
            ) : stats ? (
              <>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Total: {stats.total || 0} gardes
                </Typography>
                <Divider sx={{ my: 2 }} />
                
                <ResponsiveContainer width="100%" height={400}>
                  <PieChart>
                    <Pie
                      data={prepareChartData()}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={120}
                      innerRadius={60}
                      label={({ name, percentage }) => `${name}: ${percentage}%`}
                      labelLine={false}
                    >
                      {prepareChartData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value, name) => [
                        `${value} gardes`, 
                        name
                      ]}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </>
            ) : (
              <Typography color="error">
                Aucune donnée disponible
              </Typography>
            )}
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card sx={{ height: '100%' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Médecins les plus sollicités
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Top {mostSolicitedDoctors?.length || 0} médecins
            </Typography>
            <Divider sx={{ my: 2 }} />
            
            {loading ? (
              <Box sx={{ height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CircularProgress />
              </Box>
            ) : mostSolicitedDoctors?.length > 0 ? (
              <ResponsiveContainer width="100%" height={400}>
                <BarChart
                  data={prepareMedecinData()}
                  layout="vertical"
                  margin={{ top: 20, right: 30, left: 20, bottom: 70 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis 
                    type="category" 
                    dataKey="name" 
                    width={120}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip 
                    formatter={(value) => [`${value} gardes`, 'Nombre']}
                    labelFormatter={(name) => `Médecin: ${name}`}
                  />
                  <Legend />
                  <Bar 
                    dataKey="value" 
                    name="Nombre de gardes"
                    animationDuration={1500}
                    radius={[0, 4, 4, 0]}
                  >
                    {prepareMedecinData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Typography color="error">Aucune donnée disponible</Typography>
            )}
          </CardContent>
        </Card>
      </Grid>
      
       <Grid item xs={12}>

        
      <Box sx={{
        display: 'flex',
        gap: 2, // Espacement de 16px entre les boutons
        alignItems: 'center' // Alignement vertical
      }}>
        {/* Bouton Actualiser */}
        <Button
          variant="contained"
          onClick={loadStats}
          disabled={loading}
          startIcon={loading && <CircularProgress size={20} />}
          sx={{
            py: 1.5, // Padding vertical constant
            px: 3, // Padding horizontal
            minWidth: 120 ,// Largeur minimale identique
            height: 40
          }}
        >
          {loading ? "Chargement..." : "Actualiser"}
        </Button>
        
        {/* Bouton PDF */}
        <Button 
          variant="contained" 
          onClick={generatePdfReport}
          disabled={pdfLoading || loading}
          startIcon={pdfLoading ? <CircularProgress size={20} /> : <span>📄</span>}
          sx={{
            py: 1.5, // Même padding vertical
            px: 3, // Même padding horizontal
            minWidth: 120,
            height: 40 , // Même largeur minimale
           
          }}
        >
          {pdfLoading ? "Génération..." : "PDF"}
        </Button>
      </Box>
</Grid>
      
    </Grid>
  );
};

export default StatisticsPage;