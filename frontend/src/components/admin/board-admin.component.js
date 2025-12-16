import React, { Component } from "react";
import { Grid, Paper, Typography } from "@mui/material";
import UserService from "../../services/user.service";
import EventBus from "../../common/EventBus";
import Sidebar from "./Sidebar";
import GestionMedecins from "./GestionMedecins";
import PlanningAdmin from "./PlanningAdmin";
import DisponibiliteAdmin from "./DisponibiliteAdmin";
import StatisticsPage from "./StatisticsPage";
import GardeGeneration from "./GardeGeneration.Component";
import Accueil from "./Accueil.Component";

export default class BoardAdmin extends Component {
  constructor(props) {
    super(props);
    this.state = {
      content: "",
      dashboardData: {},
      currentView: "dashboard"
    };
  }

  componentDidMount() {
    UserService.getAdminBoard().then(
      (response) => {
        this.setState({
          content: response.data,
        });
        this.fetchDashboardData();
      },
      (error) => {
        this.setState({
          content:
            (error.response &&
              error.response.data &&
              error.response.data.message) ||
            error.message ||
            error.toString(),
        });

        if (error.response && error.response.status === 401) {
          EventBus.dispatch("logout");
        }
      }
    );
  }

  fetchDashboardData = () => {
    const dashboardData = {
   
    };
    this.setState({ dashboardData });
  };

  changeView = (view) => {
    this.setState({ currentView: view });
  };


renderView() {
  const { currentView} = this.state;

  switch(currentView) {
    case "dashboard":
      return (
        <>
          
          <Accueil /> 
         
        </>
      );
    case "gestionMedecins":
      return <GestionMedecins />;
      case "generate":
      return <GardeGeneration/>;
    case "planning":
      return <PlanningAdmin />;
    case "disponibilite":
      return <div><DisponibiliteAdmin /></div>; 
      case "statistics":
      return <div><StatisticsPage /> </div>;
      case "accueil":
      return <div><Accueil /> </div>;
     
    default:
      return <div>Vue non trouvée</div>;
  }
}


render() {
  return (
    <Grid container sx={{ backgroundColor: "#f4f4f4", minHeight: "100vh" }}>
      <Grid item xs={2} sx={{ backgroundColor: "#f8f9fa" }}>
        <Sidebar changeView={this.changeView} />
      </Grid>

      <Grid item xs={10} sx={{ padding: "30px" }}>
        {this.renderView()}
      </Grid>
    </Grid>
  );
}
}