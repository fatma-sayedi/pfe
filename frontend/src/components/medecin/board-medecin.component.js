import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Row, 
  Col, 
  Typography, 
  Avatar, 
  Button, 
  Space,
  Descriptions,
  Tabs,
  Form,
  Input,
  Select,
  message,
  List
} from 'antd';
import { 
  UserOutlined,
  MedicineBoxOutlined,
  MailOutlined,
  EditOutlined,
  LockOutlined,
  PlusOutlined
} from '@ant-design/icons';
import UserService from '../../services/user.service';
import AuthService from '../../services/auth.service';
import EventBus from '../../common/EventBus';
import axios from 'axios';
import authHeader from '../../services/auth-header';

const { Title, Text } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

const BoardMedecin = () => {
  const [userData, setUserData] = useState({});
  const [editMode, setEditMode] = useState(false);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserContent();
  }, []);

  const loadUserContent = async () => {
    try {
      const currentUser = await AuthService.getCurrentUser();
      console.log('Current User:', currentUser); 
      
      setUserData({
        username: currentUser.username,
        email: currentUser.email,
        speciality: currentUser.speciality,
        formations: currentUser.formations || [] // Add formations to user data
      });

      form.setFieldsValue({
        username: currentUser.username,
        email: currentUser.email,
        speciality: currentUser.speciality
      });

    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || error.toString();
      if (error.response?.status === 401) {
        EventBus.dispatch("logout");
      }
      message.error('Erreur lors du chargement des données');
      console.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (values) => {
    try {
      const currentUser = await AuthService.getCurrentUser();
      
      await axios.put(
        `http://localhost:8080/api/users/${currentUser.id}`,
        {
          username: values.username,
          email: values.email,
          speciality: values.speciality
        },
        { headers: authHeader() }
      );

      setUserData(values);
      setEditMode(false);
      message.success('Profil mis à jour avec succès');
    } catch (error) {
      message.error(error.response?.data?.message || 'Erreur lors de la mise à jour du profil');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '24px' }}>
        <Title level={4}>Chargement en cours...</Title>
      </div>
    );
  }

  const handleChangePassword = async (values) => {
  try {
    const currentUser = await AuthService.getCurrentUser();
    
    // Vérifier que les nouveaux mots de passe correspondent
    if (values.newPassword !== values.confirmPassword) {
      message.error('Les nouveaux mots de passe ne correspondent pas');
      return;
    }

    await axios.put(
      `http://localhost:8080/api/medecin/${currentUser.id}/change-password`,
      {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword
      },
      { headers: authHeader() }
    );

    message.success('Mot de passe modifié avec succès');
    form.resetFields(); // Réinitialiser le formulaire après succès
  } catch (error) {
    message.error(error.response?.data?.message || 'Erreur lors du changement de mot de passe');
  }
};

  return (
    <div className="board-medecin-container">
      <Row gutter={[16, 16]}>
        {/* En-tête */}
        <Col span={24}>
          <Card className="welcome-card">
            <Space size="large">
              <Avatar 
                size={64} 
                icon={<UserOutlined />} 
                style={{ cursor: 'pointer' }}
              />
              <div>
                <Title level={3} style={{ marginBottom: 0 }}>Bonjour {/*Dr. {userData.username}*/}</Title>
                {/*{userData.speciality && (
                  <Text type="secondary">{userData.speciality}</Text>
                )}*/}
              </div>
            </Space>
          </Card>
        </Col>

        {/* Section Profil */}
        <Col span={24}>
          <Card
            title="Mon Profil Professionnel"
             
          >
            <Tabs defaultActiveKey="1">
              <TabPane tab="Informations" key="1">
                {editMode ? (
                  <Form form={form} layout="vertical" onFinish={handleSaveProfile}>
                    <Form.Item
                      name="username"
                      label="Nom complet"
                      rules={[{ required: true, message: 'Ce champ est obligatoire' }]}
                    >
                      <Input prefix={<UserOutlined />} />
                    </Form.Item>

                    <Form.Item
                      name="email"
                      label="Email professionnel"
                      rules={[
                        { required: true, message: 'Ce champ est obligatoire' },
                        { type: 'email', message: 'Email invalide' }
                      ]}
                    >
                      <Input prefix={<MailOutlined />} />
                    </Form.Item>

                    <Form.Item
                      name="speciality"
                      label="Spécialité"
                      rules={[{ required: true, message: 'Ce champ est obligatoire' }]}
                    >
                      <Select>
                        <Option value="Cardiologie">Cardiologie</Option>
                        <Option value="Pédiatrie">Pédiatrie</Option>
                         <Option value="Pédiatrie">Radiologie</Option>
                        <Option value="Chirurgie">Chirurgie</Option>
                        <Option value="Médecine générale">Médecine générale</Option>
                        <Option value="Urgences">Urgences</Option>
                        
                      </Select>
                    </Form.Item>

                    <Form.Item>
                      <Button type="primary" htmlType="submit">
                        Enregistrer les modifications
                      </Button>
                    </Form.Item>
                  </Form>
                ) : (
                  <Descriptions column={1} bordered>
                    <Descriptions.Item label="Nom complet">
                      <Space><UserOutlined /> {userData.username}</Space>
                    </Descriptions.Item>
                    
                    <Descriptions.Item label="Spécialité">
                      <Space><MedicineBoxOutlined /> {userData.speciality}</Space>
                    </Descriptions.Item>

                    <Descriptions.Item label="Email professionnel">
                      <Space><MailOutlined /> {userData.email}</Space>
                    </Descriptions.Item>
                  </Descriptions>
                )}
              </TabPane>

         

              <TabPane tab="Sécurité" key="3">
  <Card title="Modifier le mot de passe" bordered={false}>
    <Form 
      layout="vertical"
      onFinish={handleChangePassword}
    >
      <Form.Item
        label="Mot de passe actuel"
        name="currentPassword"
        rules={[{ required: true, message: 'Ce champ est obligatoire' }]}
      >
        <Input.Password prefix={<LockOutlined />} />
      </Form.Item>
      <Form.Item
        label="Nouveau mot de passe"
        name="newPassword"
        rules={[
          { required: true, message: 'Ce champ est obligatoire' },
          { min: 6, message: 'Le mot de passe doit contenir au moins 6 caractères' }
        ]}
      >
        <Input.Password prefix={<LockOutlined />} />
      </Form.Item>
      <Form.Item
        label="Confirmer le nouveau mot de passe"
        name="confirmPassword"
        dependencies={['newPassword']}
        rules={[
          { required: true, message: 'Ce champ est obligatoire' },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue('newPassword') === value) {
                return Promise.resolve();
              }
              return Promise.reject(new Error('Les mots de passe ne correspondent pas'));
            },
          }),
        ]}
      >
        <Input.Password prefix={<LockOutlined />} />
      </Form.Item>
      <Form.Item>
        <Button type="primary" htmlType="submit">
          Mettre à jour le mot de passe
        </Button>
      </Form.Item>
    </Form>
  </Card>
</TabPane>
            </Tabs>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default BoardMedecin;