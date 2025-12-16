import React, { useRef } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion } from "framer-motion";
import medicalIllustration from "../assets/images/medical-illustration.svg";

import { FaHeartbeat, FaChild, FaXRay, FaClinicMedical, FaUserMd, FaAmbulance } from "react-icons/fa";

const notify = (text) => toast(text);

const Home = () => {
  const servicesRef = useRef(null);

  const scrollToServices = () => {
    servicesRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  
  const medicalServices = [
    {
      name: "Cardiologie",
      icon: <FaHeartbeat className="service-icon" />,
      color: "#ff6b6b"
    },
    {
      name: "Pédiatrie",
      icon: <FaChild className="service-icon" />,
      color: "#4ecdc4"
    },
    {
      name: "Radiologie",
      icon: <FaXRay className="service-icon" />,
      color: "#45aaf2"
    },
    {
      name: "Chirurgie",
      icon: <FaClinicMedical className="service-icon" />,
      color: "#a55eea"
    },
    {
      name: "Médecine générale",
      icon: <FaUserMd className="service-icon" />,
      color: "#26de81"
    },
    {
      name: "Urgences",
      icon: <FaAmbulance className="service-icon" />,
      color: "#fc5c65"
    }
  ];

  return (
    <>
      <div className="medical-website">
        {/* Section hero avec image et texte */}
        <section className="hero-section">
          <motion.div
            className="hero-image"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <img 
              src={medicalIllustration} 
              alt="Illustration médicale professionnelle" 
            />
          </motion.div>
          

          <div className="hero-content">
            <motion.h1
            className="large-text"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              Votre organisation des gardes, notre mission essentielle.
            </motion.h1>
         
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
              className="hero-buttons"
            >
              <button 
                className="secondary-btn"
                onClick={scrollToServices}
              >
                Nos services Médicaux
              </button>
            </motion.div>
          </div>
        </section>

        {/* Section Services */}
        <section className="services-section" ref={servicesRef}>
          <h2>Services </h2>
          <div className="services-grid">
            {medicalServices.map((service, index) => (
              <motion.div 
                key={service.name}
                className="service-card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                style={{ borderTop: `4px solid ${service.color}` }}
              >
                <div className="icon-container" style={{ color: service.color }}>
                  {service.icon}
                </div>
                <h3>{service.name}</h3>
              </motion.div>
            ))}
          </div>
        </section>
      </div>

      <ToastContainer />
      
   
    </>
  );
};

export default Home;