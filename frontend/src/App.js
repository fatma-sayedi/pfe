import React, { Component } from "react";
import { Routes, Route, Link, Navigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";

import AuthService from "./services/auth.service";

import Login from "./components/login.component";
import Register from "./components/register.component";
import Home from "./components/home.component";
import Profile from "./components/profile.component";
import BoardUser from "./components/medecin/board-medecin.component";
import BoardModerator from "./components/board-moderator.component";
import BoardAdmin from "./components/admin/board-admin.component";
import Planning from "./components/medecin/Planning";

import Navbar from "./components/Navbar";
import GestionMedecins from "./components/admin/GestionMedecins";
import EventBus from "./common/EventBus";


import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import PlanningAdmin from "./components/admin/PlanningAdmin";
import DisponibiliteAdmin from "./components/admin/DisponibiliteAdmin";
import ExchangeGardeRequests from "./components/medecin/ExchangeGardeRequests";
import GardeChangementRequests from "./components/moderator/GardeChangementRequests";
import StatisticsPage from "./components/admin/StatisticsPage";
import Chatbot from "./components/medecin/Chatbot";
import Contrainte from "./components/moderator/ConstraintsManagement";
import GardeGeneration from "./components/admin/GardeGeneration.Component";
import Accueil from "./components/admin/Accueil.Component";
class App extends Component {
  constructor(props) {
    super(props);
    this.logOut = this.logOut.bind(this);

    this.state = {
      showModeratorBoard: false,
      showAdminBoard: false,
      currentUser: undefined,
    };
  }

  componentDidMount() {
    const user = AuthService.getCurrentUser();

    if (user) {
      this.setState({
        currentUser: user,
        showModeratorBoard: user.roles.includes("ROLE_MODERATOR"),
        showAdminBoard: user.roles.includes("ROLE_ADMIN"),
      });
    }

    EventBus.on("logout", () => {
      this.logOut();
    });
  }

  componentWillUnmount() {
    EventBus.remove("logout");
  }

  logOut() {
    AuthService.logout();
    this.setState({
      showModeratorBoard: false,
      showAdminBoard: false,
      currentUser: undefined,
    });
  }

  render() {
    const { currentUser, showModeratorBoard, showAdminBoard } = this.state;

    return (
      <div>
        <Navbar
          currentUser={currentUser}
          showModeratorBoard={showModeratorBoard}
          showAdminBoard={showAdminBoard}
          logOut={this.logOut}
        />

        <div className="container mt-3">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/home" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/user" element={<BoardUser /> } />
            <Route path="/changement-garde"element={<ExchangeGardeRequests />}/>
            <Route path="/contrainte" element={<Contrainte />}/>
            <Route path="/changement-garde-moderator" element={<GardeChangementRequests />}/>
            <Route path="/mod" element={<BoardModerator />} />
            <Route path="/admin" element={<BoardAdmin />} />
            <Route path="/planning" element={<Planning />} />
            <Route path="/gestionMedecins" element={<GestionMedecins />} />
            <Route path="/planningAdmin" element={<PlanningAdmin />} />
            <Route path="/disponibiliteAdmin" element={<DisponibiliteAdmin />} />
           
            <Route path="/statistics" element={<StatisticsPage />} />
          
            <Route path="/chatbot" element={<Chatbot />} />
             <Route path="/generate" element={<GardeGeneration />} />
              <Route path="/accueil" element={<Accueil />} />

          </Routes>
        </div>
        <ToastContainer position="top-right" autoClose={3000} />

     
      </div>
    );
  }
}

export default App;
