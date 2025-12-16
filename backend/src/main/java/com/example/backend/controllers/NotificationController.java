package com.example.backend.controllers;

import com.example.backend.models.Notification;
import com.example.backend.models.User;
import com.example.backend.repository.NotificationRepository;
import com.example.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    // Create a notification
    @PostMapping
    public ResponseEntity<Notification> createNotification(@RequestBody Notification notification) {
        Notification saved = notificationRepository.save(notification);
        return ResponseEntity.ok(saved);
    }

    // Get ALL notifications for a user (read and unread) - MODIFIÉ
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Notification>> getUserNotifications(@PathVariable Long userId) {
        // First find the user
        Optional<User> user = userRepository.findById(userId);
        if (!user.isPresent()) {
            return ResponseEntity.notFound().build();
        }

        // Get ALL notifications for this user (not just unread ones)
        List<Notification> notifications = notificationRepository.findByRecipientOrderByCreatedAtDesc(user.get());
        return ResponseEntity.ok(notifications);
    }

    // Get count of unread notifications for a user - NOUVEAU ENDPOINT
    @GetMapping("/user/{userId}/count")
    public ResponseEntity<Long> getUnreadCount(@PathVariable Long userId) {
        Optional<User> user = userRepository.findById(userId);
        if (!user.isPresent()) {
            return ResponseEntity.notFound().build();
        }

        Long count = notificationRepository.countByRecipientAndIsReadFalse(user.get());
        return ResponseEntity.ok(count);
    }

    // Mark a notification as read
    @PutMapping("/{id}/read")
    public ResponseEntity<?> markAsRead(@PathVariable Long id) {
        Optional<Notification> notification = notificationRepository.findById(id);
        if (!notification.isPresent()) {
            return ResponseEntity.notFound().build();
        }
        notification.get().setIsRead(true);
        notificationRepository.save(notification.get());
        return ResponseEntity.ok().build();
    }

    // Mark all notifications as read for a user
    @PutMapping("/user/{userId}/read-all")
    public ResponseEntity<?> markAllAsRead(@PathVariable Long userId) {
        Optional<User> user = userRepository.findById(userId);
        if (!user.isPresent()) {
            return ResponseEntity.notFound().build();
        }
        notificationRepository.markAllAsReadByRecipient(user.get());
        return ResponseEntity.ok().build();
    }
}