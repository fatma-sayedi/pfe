import React, { useState } from 'react';
import { Drawer, Button, Select, DatePicker, Space, message } from 'antd';
import axios from 'axios';
import authHeader from '../../services/auth-header';
import { LoadingOutlined } from '@ant-design/icons';

const { RangePicker } = DatePicker;
const { Option } = Select;

const DisponibiliteModal = ({ visible, onClose, onSuccess, currentUser }) => {
  const [loading, setLoading] = useState(false);
  const [dates, setDates] = useState([]);
  
  const [creneaux, setCreneaux] = useState([]);

  const handleSubmit = async () => {
    try {
      // Validation
      if (!dates || dates.length === 0) {
        message.error('Veuillez sélectionner une période');
        return;
      }

      const [startDate, endDate] = dates;

      setLoading(true);
      
      await axios.post(
        'http://localhost:8080/api/disponibilites',
        {
          startDate: startDate.format('YYYY-MM-DD'),
          endDate: endDate.format('YYYY-MM-DD'),
         
          creneaux: creneaux,
          medecinId: currentUser.id
        },
        { headers: authHeader() }
      );
      
      message.success('Disponibilité créée avec succès');
      onSuccess();
      onClose();
      resetForm();
    } catch (error) {
      message.error(error.response?.data?.message || 'Erreur lors de la création');
      console.error('Error creating disponibilite:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setDates([]);
    
    setCreneaux([]);
  };

  return (
    <Drawer
      title="Ajouter une disponibilité"
      placement="right"
      width={500}
      onClose={onClose}
      
      open={visible}
      footer={
        <Space>
          <Button onClick={onClose}>Annuler</Button>
          <Button 
            type="primary" 
            onClick={handleSubmit}
            icon={loading ? <LoadingOutlined /> : null}
            disabled={loading}
          >
            {loading ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </Space>
      }
    >
      <div style={{ padding: '10px' }}>
        <h4 style={{ marginTop: '20px', color: '#1890ff' }}>Période de disponibilité</h4>
        <RangePicker 
          style={{ width: '100%' }} 
          value={dates}
          onChange={setDates}
        />
        
        
        
        {/*<h4 style={{ marginTop: '20px', color: '#1890ff' }}>Créneaux horaires</h4>
        <Select
          mode="multiple"
          style={{ width: '100%' }}
          placeholder="Sélectionnez vos créneaux"
          value={creneaux}
          onChange={setCreneaux}
        >
          <Option value="matin">Matin (8h-12h)</Option>
          <Option value="aprem">Après-midi (13h-17h)</Option>
          <Option value="soir">Soir (17h-21h)</Option>
          <Option value="nuit">Nuit (21h-8h)</Option>
        </Select>*/}
      </div>
    </Drawer>
  );
};

export default DisponibiliteModal;