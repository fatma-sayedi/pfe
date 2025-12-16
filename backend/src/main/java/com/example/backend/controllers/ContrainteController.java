package com.example.backend.controllers;

import com.example.backend.models.Contrainte;
import com.example.backend.models.ERole;
import com.example.backend.models.Notification;
import com.example.backend.models.User;
import com.example.backend.repository.ContrainteRepository;
import com.example.backend.repository.NotificationRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.security.services.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/contraintes")
@CrossOrigin(origins = "*")
public class ContrainteController {

    @Autowired
    private ContrainteRepository contrainteRepository;

    @Autowired
    private NotificationRepository notificationRepository;
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    // 🔹 GET All
    @GetMapping
    public List<Contrainte> getAllContraintes() {
        return contrainteRepository.findAll();
    }

    // 🔹 GET by ID
    @GetMapping("/{id}")
    public ResponseEntity<Contrainte> getContrainteById(@PathVariable Long id) {
        Optional<Contrainte> contrainte = contrainteRepository.findById(id);
        return contrainte.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    // 🔹 CREATE
    @PostMapping
    public ResponseEntity<Contrainte> createContrainte(@Valid @RequestBody Contrainte contrainte) {
        Contrainte saved = contrainteRepository.save(contrainte);
        return ResponseEntity.ok(saved);
    }

    // 🔹 UPDATE
    @PutMapping("/{id}")
    public ResponseEntity<Contrainte> updateContrainte(
            @PathVariable Long id,
            @Valid @RequestBody Contrainte contrainteDetails) {

        Optional<Contrainte> optionalContrainte = contrainteRepository.findById(id);

        if (!optionalContrainte.isPresent()) {
            return ResponseEntity.notFound().build();
        }

        Contrainte contrainte = optionalContrainte.get();
        contrainte.setReposMinimum(contrainteDetails.getReposMinimum());
        contrainte.setMaxGardesMois(contrainteDetails.getMaxGardesMois());
        contrainte.setJoursMaxConsecutifs(contrainteDetails.getJoursMaxConsecutifs());
        contrainte.setDureeMaxGarde(contrainteDetails.getDureeMaxGarde());

        Contrainte updated = contrainteRepository.save(contrainte);

        // Get the currently authenticated user
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String currentUsername = authentication.getName();

        // Find the user in repository
        Optional<User> currentUser = userRepository.findByUsername(currentUsername);

        if (currentUser.isPresent()) {
            // Send notification to admins
            notificationService.createContrainteUpdateNotification(currentUser.get());

        }

        return ResponseEntity.ok(updated);
    }
    // 🔹 DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteContrainte(@PathVariable Long id) {
        if (!contrainteRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        contrainteRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
