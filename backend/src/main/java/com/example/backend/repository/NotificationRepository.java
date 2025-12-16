package com.example.backend.repository;

import com.example.backend.models.Notification;
import com.example.backend.models.User;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {


    List<Notification> findByRecipientAndIsReadFalseOrderByCreatedAtDesc(User recipient);



    // Pour récupérer TOUTES les notifications (lues et non lues)
    List<Notification> findByRecipientOrderByCreatedAtDesc(User recipient);

    // Pour compter les notifications non lues
    Long countByRecipientAndIsReadFalse(User recipient);

    // Pour marquer toutes les notifications comme lues
    @Modifying
    @Transactional
    @Query("UPDATE Notification n SET n.isRead = true WHERE n.recipient = ?1 AND n.isRead = false")
    void markAllAsReadByRecipient(User recipient);
}