import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Users, AlertTriangle, CheckCircle, X, Plus, Minus } from 'lucide-react';

const GardeGeneration = ({ onGenerate, onCancel, medecins = [] }) => {
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    specialityNeeds: {}
  });

  const [specialities] = useState([
    'Cardiologie',
    
    'Pédiatrie',

    'Radiologie',
    'Chirurgie',
    'Médecine générale',
    'Urgences'
  ]);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [errors, setErrors] = useState([]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setErrors([]);
  };

  const handleSpecialityNeedChange = (speciality, count) => {
    setFormData(prev => ({
      ...prev,
      specialityNeeds: {
        ...prev.specialityNeeds,
        [speciality]: Math.max(0, count)
      }
    }));
  };

  const addSpecialityNeed = (speciality) => {
    if (!formData.specialityNeeds[speciality]) {
      handleSpecialityNeedChange(speciality, 1);
    }
  };

  const removeSpecialityNeed = (speciality) => {
    const newNeeds = { ...formData.specialityNeeds };
    delete newNeeds[speciality];
    setFormData(prev => ({
      ...prev,
      specialityNeeds: newNeeds
    }));
  };

  const validateForm = () => {
    const newErrors = [];
    
    if (!formData.startDate) {
      newErrors.push('Veuillez sélectionner une date de début');
    }
    
    if (!formData.endDate) {
      newErrors.push('Veuillez sélectionner une date de fin');
    }
    
    if (formData.startDate && formData.endDate && new Date(formData.startDate) >= new Date(formData.endDate)) {
      newErrors.push('La date de fin doit être postérieure à la date de début');
    }
    
    if (Object.keys(formData.specialityNeeds).length === 0) {
      newErrors.push('Veuillez ajouter au moins une spécialité');
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }
    
    setIsGenerating(true);
    
    try {
      // Formatter les données pour l'API
      const formattedNeeds = {};
      Object.entries(formData.specialityNeeds).forEach(([service, count]) => {
        if (count > 0) formattedNeeds[service] = count;
      });

      const generationData = {
        startDate: formData.startDate,
        endDate: formData.endDate,
        specialityNeeds: formattedNeeds,
        idContrainte: 2
      };

      await onGenerate(generationData);
    } catch (error) {
      console.error('Erreur lors de la génération:', error);
    } finally {
      setIsGenerating(false);
    }
  };
  const calculateTotalDays = () => {
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    }
    return 0;
  };

 

  return (
    <div style={{
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      maxWidth: '800px',
      margin: '0 auto',
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{
       
      
        padding: '24px',
        textAlign: 'center'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          marginBottom: '8px'
        }}>
          <Calendar size={28} />
          <h1 style={{
            margin: 0,
            fontSize: '24px',
            fontWeight: '700'
          }}>
            Génération Automatique des Gardes
          </h1>
        </div>
        <p style={{
          margin: 0,
          opacity: 0.9,
          fontSize: '16px'
        }}>
          Configurez les paramètres pour générer automatiquement le planning des gardes
        </p>
      </div>
 {(formData.startDate && formData.endDate && Object.keys(formData.specialityNeeds).length > 0) && (
          <div style={{
            backgroundColor: '#f8fafc',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '24px',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '16px'
            }}>
         
             
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '16px'
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#3b82f6' }}>
                  {calculateTotalDays()}
                </div>
                <div style={{ fontSize: '14px', color: '#64748b' }}>
                  Jours
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#10b981' }}>
                  {Object.keys(formData.specialityNeeds).length}
                </div>
                <div style={{ fontSize: '14px', color: '#64748b' }}>
                  Services
                </div>
              </div>
              
            </div>
          </div>
        )}
      <div style={{ padding: '24px' }}>
        {/* Période */}
        <div style={{
          backgroundColor: '#f8fafc',
          borderRadius: '8px',
          padding: '20px',
          marginBottom: '24px',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '16px'
          }}>
            <Clock size={20} style={{ color: '#3b82f6' }} />
            <h2 style={{
              margin: 0,
              fontSize: '18px',
              fontWeight: '600',
              color: '#1e293b'
            }}>
              Veuillez sélectionner la période souhaitée
            </h2>
          </div>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px'
          }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '6px'
              }}>
                Date de début
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => handleInputChange('startDate', e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  backgroundColor: 'white',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '6px'
              }}>
                Date de fin
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => handleInputChange('endDate', e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  fontSize: '14px',
                  backgroundColor: 'white',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>
        </div>

        {/* Besoins par spécialité */}
        <div style={{
          backgroundColor: '#f8fafc',
          borderRadius: '8px',
          padding: '20px',
          marginBottom: '24px',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '16px'
          }}>
            <Users size={20} style={{ color: '#10b981' }} />
            <h2 style={{
              margin: 0,
              fontSize: '18px',
              fontWeight: '600',
              color: '#1e293b'
            }}>
              Vos Besoins par spécialité
            </h2>
          </div>
          
          {/* Spécialités ajoutées */}
          <div style={{ marginBottom: '16px' }}>
            {Object.entries(formData.specialityNeeds).map(([speciality, count]) => (
              <div
                key={speciality}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: 'white',
                  padding: '12px',
                  marginBottom: '8px',
                  borderRadius: '6px',
                  border: '1px solid #e2e8f0'
                }}
              >
                <span style={{
                  fontWeight: '500',
                  color: '#374151'
                }}>
                  {speciality}
                </span>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <button
                    type="button"
                    onClick={() => handleSpecialityNeedChange(speciality, count - 1)}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      border: '1px solid #d1d5db',
                      backgroundColor: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      color: '#6b7280'
                    }}
                  >
                    <Minus size={16} />
                  </button>
                  <span style={{
                    minWidth: '24px',
                    textAlign: 'center',
                    fontWeight: '600',
                    color: '#1f2937'
                  }}>
                    {count}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSpecialityNeedChange(speciality, count + 1)}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      border: '1px solid #d1d5db',
                      backgroundColor: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      color: '#6b7280'
                    }}
                  >
                    <Plus size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSpecialityNeed(speciality)}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      border: '1px solid #ef4444',
                      backgroundColor: '#fee2e2',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      color: '#ef4444',
                      marginLeft: '4px'
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Ajouter une spécialité */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px'
          }}>
            {specialities
              .filter(spec => !formData.specialityNeeds[spec])
              .map(speciality => (
                <button
                  key={speciality}
                  type="button"
                  onClick={() => addSpecialityNeed(speciality)}
                  style={{
                    padding: '8px 12px',
                    border: '2px dashed #d1d5db',
                    borderRadius: '6px',
                    backgroundColor: 'transparent',
                    cursor: 'pointer',
                    fontSize: '14px',
                    color: '#6b7280',
                    transition: 'all 0.2s',
                    ':hover': {
                      borderColor: '#3b82f6',
                      color: '#3b82f6'
                    }
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.borderColor = '#3b82f6';
                    e.target.style.color = '#3b82f6';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.borderColor = '#d1d5db';
                    e.target.style.color = '#6b7280';
                  }}
                >
                  + {speciality}
                </button>
              ))}
          </div>
        </div>

        {/* Erreurs */}
        {errors.length > 0 && (
          <div style={{
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '24px'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '8px'
            }}>
              <AlertTriangle size={20} style={{ color: '#ef4444' }} />
              <h3 style={{
                margin: 0,
                fontSize: '16px',
                fontWeight: '600',
                color: '#dc2626'
              }}>
                Erreurs de validation
              </h3>
            </div>
            <ul style={{
              margin: 0,
              paddingLeft: '20px',
              color: '#dc2626'
            }}>
              {errors.map((error, index) => (
                <li key={index} style={{ marginBottom: '4px' }}>
                  {error}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Boutons d'action */}
        <div style={{
          display: 'flex',
          gap: '12px',
          justifyContent: 'flex-end'
        }}>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              style={{
                padding: '12px 24px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                backgroundColor: 'white',
                color: '#374151',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#f9fafb';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'white';
              }}
            >
              Annuler
            </button>
          )}
          
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isGenerating}
            style={{
              padding: '12px 24px',
              border: 'none',
              borderRadius: '8px',
              background: isGenerating 
                ? 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)'
                : 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              color: 'white',
              fontSize: '14px',
              fontWeight: '600',
              cursor: isGenerating ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.2s',
              opacity: isGenerating ? 0.7 : 1
            }}
          >
            {isGenerating ? (
              <>
                <div style={{
                  width: '16px',
                  height: '16px',
                  border: '2px solid transparent',
                  borderTop: '2px solid white',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }} />
                Génération en cours...
                <style>
                  {`
                    @keyframes spin {
                      0% { transform: rotate(0deg); }
                      100% { transform: rotate(360deg); }
                    }
                  `}
                </style>
              </>
            ) : (
              <>
                <CheckCircle size={20} />
                Générer le planning
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GardeGeneration;