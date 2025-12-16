import React, { useState, useEffect } from 'react';
import { Badge, Popover, List, ListItem, ListItemText, Typography, Link as MuiLink } from '@mui/material';
import { FaBell } from 'react-icons/fa';
import NotificationService from '../services/NotificationService';
import AuthService from '../services/auth.service';
import { Link } from 'react-router-dom';
import moment from 'moment';
import 'moment/locale/fr'; // pour les dates en français

const NotificationIcon = () => {
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
   const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const user = AuthService.getCurrentUser();
    setCurrentUser(user);
  }, []);

  useEffect(() => {
    if (!currentUser) return;

    const fetchAll = () => {
      fetchUnreadCount();
      fetchNotifications();
    };

    fetchAll(); // appel initial

    const interval = setInterval(fetchAll, 30000); // appel toutes les 30s

    return () => clearInterval(interval); // évite les fuites
  }, [currentUser]);

  const fetchUnreadCount = () => {
    NotificationService.getUnreadCount(currentUser.id)
      .then(response => {
        setUnreadCount(response.data);
      })
      .catch(console.error);
  };

  const fetchNotifications = () => {
    NotificationService.getUserNotifications(currentUser.id)
      .then(response => {
        setNotifications(response.data);
      })
      .catch(console.error);
  };

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
    // Marquer comme lues quand on ouvre le popover
    if (unreadCount > 0) {
      NotificationService.markAllAsRead(currentUser.id)
        .then(() => {
          setUnreadCount(0);
          // Mettre à jour localement le statut des notifications
          setNotifications(notifications.map(n => ({...n, is_read: true})));
        })
        .catch(console.error);
    }
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

 

  const open = Boolean(anchorEl);
  const id = open ? 'notification-popover' : undefined;

  return (
    <>
      <MuiLink 
        component={Link}
        to="#"
        onClick={handleClick}
        className="nav-link position-relative"
        sx={{ display: 'flex', alignItems: 'center' }}
      >
        <FaBell size={20} />
        {unreadCount > 0 && (
          <Badge 
            badgeContent={unreadCount} 
            color="error"
            sx={{ 
              position: 'absolute',
              top: 0,
              right: -10,
            }}
          />
        )}
      </MuiLink>

      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <div style={{ width: 350, maxHeight: 400, overflow: 'auto' }}>
          <Typography variant="h6" sx={{ p: 2 }}>
            Notifications
          </Typography>
          
          {notifications.length === 0 ? (
            <Typography sx={{ p: 2 }}>Aucune notification</Typography>
          ) : (
            <List dense>
              {notifications.map((notification) => (
                <ListItem 
                  key={notification.id}
                  sx={{ 
                    bgcolor: notification.is_read ? 'background.paper' : 'action.selected',
                    borderBottom: '1px solid',
                    borderColor: 'divider'
                  }}
                >
                  <ListItemText
                    primary={notification.message}
                   
                    primaryTypographyProps={{
                      fontWeight: notification.is_read ? 'normal' : 'bold'
                    }}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </div>
      </Popover>
    </>
  );
};

export default NotificationIcon;