package com.example.backend.security.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.backend.models.ERole;
import com.example.backend.models.Notification;
import com.example.backend.models.User;
import com.example.backend.models.ExchangeRequest;
import com.example.backend.repository.NotificationRepository;
import com.example.backend.repository.UserRepository;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    public void createContrainteUpdateNotification(User sender) {
        try {
            List<User> admins = userRepository.findUsersByRoleName(ERole.ROLE_ADMIN);

            String message = String.format("Le responsable a mis à jour les règles de planification ",
                    sender.getUsername());

            // Créer une notification pour chaque admin
            for (User admin : admins) {
                Notification notification = new Notification(
                        message,
                        "CONTRAINTE_UPDATE",
                        admin,
                        sender
                );
                notificationRepository.save(notification);
            }
        } catch (Exception e) {
            System.err.println("Erreur lors de la création de la notification: " + e.getMessage());
        }
    }

    public void createGardeRequestNotification(User sender, String gardeDetails) {
        try {
            List<User> admins = userRepository.findUsersByRoleName(ERole.ROLE_ADMIN);

            String message = String.format("Nouvelle demande de garde de %s: %s",
                    sender.getUsername(), gardeDetails);

            for (User admin : admins) {
                Notification notification = new Notification(
                        message,
                        "GARDE_REQUEST",
                        admin,
                        sender
                );
                notificationRepository.save(notification);
            }
        } catch (Exception e) {
            System.err.println("Erreur lors de la création de la notification: " + e.getMessage());
        }
    }

    //  Nouvelle demande d'échange créée - Notifications
    public void createExchangeRequestNotifications(ExchangeRequest exchangeRequest) {
        try {
            // 1 Notification au médecin destinataire
            String messageToDestination = String.format("Vous avez une nouvelle demande d'échange de %s pour la garde du %s",
                    exchangeRequest.getFromMedecin().getUsername(),
                    exchangeRequest.getGarde().getDate().toString());

            Notification notificationToDestination = new Notification(
                    messageToDestination,
                    "EXCHANGE_REQUEST_RECEIVED",
                    exchangeRequest.getToMedecin(),
                    exchangeRequest.getFromMedecin()
            );
            notificationRepository.save(notificationToDestination);

            // 2 Notification aux responsables/admins
            List<User> admins = userRepository.findUsersByRoleName(ERole.ROLE_ADMIN);
            String messageToAdmin = String.format("Vous avez une demande d'échange à valider de %s vers %s pour la garde du %s",
                    exchangeRequest.getFromMedecin().getUsername(),
                    exchangeRequest.getToMedecin().getUsername(),
                    exchangeRequest.getGarde().getDate().toString());

            for (User admin : admins) {
                Notification notificationToAdmin = new Notification(
                        messageToAdmin,
                        "EXCHANGE_REQUEST_TO_VALIDATE",
                        admin,
                        exchangeRequest.getFromMedecin()
                );
                notificationRepository.save(notificationToAdmin);
            }

        } catch (Exception e) {
            System.err.println("Erreur lors de la création des notifications d'échange: " + e.getMessage());
        }
    }

    //  Validation finale par le responsable - Notification au demandeur
    public void createExchangeValidationNotification(ExchangeRequest exchangeRequest, String decision, User moderator) {
        try {
            String message;
            String type;

            if ("ACCEPTÉE".equals(decision)) {
                message = String.format("Votre demande d'échange pour la garde du %s a été acceptée",
                        exchangeRequest.getGarde().getDate().toString());
                type = "EXCHANGE_REQUEST_ACCEPTED";
            } else {
                message = String.format("Votre demande d'échange pour la garde du %s a été refusée",
                        exchangeRequest.getGarde().getDate().toString());
                type = "EXCHANGE_REQUEST_REJECTED";
            }

            Notification notification = new Notification(
                    message,
                    type,
                    exchangeRequest.getFromMedecin(),
                    moderator
            );
            notificationRepository.save(notification);

        } catch (Exception e) {
            System.err.println("Erreur lors de la création de la notification de validation: " + e.getMessage());
        }
    }

    public List<Notification> getUserNotifications(User user) {
        return notificationRepository.findByRecipientOrderByCreatedAtDesc(user);
    }

    public List<Notification> getUnreadNotifications(User user) {
        return notificationRepository.findByRecipientAndIsReadFalseOrderByCreatedAtDesc(user);
    }

    public long getUnreadCount(User user) {
        return notificationRepository.countByRecipientAndIsReadFalse(user);
    }

    public void markAsRead(Long notificationId) {
        notificationRepository.findById(notificationId).ifPresent(notification -> {
            notification.setIsRead(true);
            notificationRepository.save(notification);
        });
    }

    @Transactional
    public void markAllAsRead(User user) {
        notificationRepository.markAllAsReadByRecipient(user);
    }
}