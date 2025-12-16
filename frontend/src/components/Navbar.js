import React from "react";
import { Link } from "react-router-dom";
import NotificationIcon from "./NotificationIcon";
import logo from "../assets/images/Logo.png";
const Navbar = ({
  currentUser,
  showModeratorBoard,
  showAdminBoard,
  logOut,
}) => {

  return (
    <nav className="navbar navbar-expand ">
      <div className="d-flex align-items-center">
        <img src={logo} alt="Logo" style={{ height: "40px", marginRight: "10px" }} />
        <Link to="/" className="navbar-brand mb-0 h1">
          MediPlan
        </Link>
      </div>
      <div className="navbar-nav mr-auto">
        <li className="nav-item">
          <Link to={"/home"} className="nav-link">
           
          </Link>
        </li>

        {showModeratorBoard && (
          <li className="nav-item">
            <Link to={"/mod"} className="nav-link">
              Accueil
            </Link>
          </li>
        )}

        {showAdminBoard && (
          <li className="nav-item">
            <Link to={"/admin"} className="nav-link">
             
            </Link>
          </li>
          
        )}

        {currentUser &&
          currentUser.roles.includes("ROLE_USER") && ( //eliminer doctor de menu de admin et moder
            <li className="nav-item">
              <Link to={"/user"} className="nav-link">
                Accueil 
              </Link>
            </li>
          )}

        {currentUser &&
          currentUser.roles.includes("ROLE_USER") && ( //eliminer doctor de menu de admin et moder
            <li className="nav-item">
              <Link to={"/planning"} className="nav-link">
                Planning
              </Link>
            </li>
          )}

       
        {currentUser && currentUser.roles.includes("ROLE_USER") && (
          <li className="nav-item">
            <Link to={"/changement-garde"} className="nav-link">
              Échanges
            </Link>
          </li>
        )}

          {currentUser && currentUser.roles.includes("ROLE_USER") && (
          <li className="nav-item">
            <Link to="/chatbot" className="nav-link">Chatbot</Link>
          </li>
        )}  

         {currentUser && currentUser.roles.includes("ROLE_MODERATOR") && (
          <li className="nav-item">
            <Link to={"/contrainte"} className="nav-link">
            Contraintes
            </Link>
          </li>
        )}
        
        {currentUser && currentUser.roles.includes("ROLE_MODERATOR") && (
          <li className="nav-item">
            <Link to={"/changement-garde-moderator"} className="nav-link">
             Échanges
            </Link>
          </li>
        )}
      </div>

      

     {currentUser ? (
          <div className="navbar-nav ml-auto d-flex align-items-center">
          <li className="nav-item mr-2 ">
            <NotificationIcon />
          </li>
                

          
         {currentUser && currentUser.roles.includes("ROLE_USER") && (
          <li className="nav-item">
            <Link to={"/user"} className="nav-link">
              Dr. {currentUser.username}
            </Link>
          </li>
        )}

          

        {!currentUser.roles.includes("ROLE_ADMIN") && (
          <li className="nav-item">
            <a href="/login" className="nav-link" onClick={logOut}>
              LogOut
            </a>
          </li>
        )}
        </div>
      ) : (
        <div className="navbar-nav ml-auto">
          <li className="nav-item">
            <Link to={"/login"} className="nav-link">
              Se connecter
            </Link>
          </li>

          <li className="nav-item">
            <Link to={"/register"} className="nav-link">
              S'inscrire
            </Link>
          </li>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
