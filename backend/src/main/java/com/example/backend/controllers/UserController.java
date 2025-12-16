package com.example.backend.controllers;

import com.example.backend.models.User;
import com.example.backend.payload.request.PasswordChangeRequest;
import com.example.backend.payload.response.MessageResponse;
import com.example.backend.repository.UserRepository;
import com.example.backend.security.services.UserDetailsImpl;
import com.example.backend.security.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
public class UserController {
    @Autowired
    PasswordEncoder encoder;

    @Autowired
    UserService userService;

    @Autowired
    UserRepository userRepository;

    @PutMapping("/{id}")

    public ResponseEntity<?> updateUser(@PathVariable Long id,
                                        @RequestBody User userUpdateRequest,
                                        Authentication authentication) {
        try {
            UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

            // Vérifier que l'utilisateur ne peut modifier que ses propres données
            if (!userDetails.getId().equals(id)) {
                return ResponseEntity.badRequest()
                        .body(new MessageResponse("Erreur: Accès non autorisé!"));
            }

            Optional<User> userOptional = userRepository.findById(id);
            if (!userOptional.isPresent()) {
                return ResponseEntity.badRequest()
                        .body(new MessageResponse("Erreur: Utilisateur non trouvé!"));
            }

            User user = userOptional.get();

            // Mettre à jour les champs autorisés
            if (userUpdateRequest.getUsername() != null) {
                user.setUsername(userUpdateRequest.getUsername());
            }
            if (userUpdateRequest.getEmail() != null) {
                user.setEmail(userUpdateRequest.getEmail());
            }
            if (userUpdateRequest.getSpeciality() != null) {
                user.setSpeciality(userUpdateRequest.getSpeciality());
            }

            userRepository.save(user);

            return ResponseEntity.ok(new MessageResponse("Utilisateur mis à jour avec succès!"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Erreur: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}/change-password")

    public ResponseEntity<?> changePassword(@PathVariable Long id,
                                            @Valid @RequestBody PasswordChangeRequest passwordChangeRequest,
                                            Authentication authentication) {
        try {
            UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

            // Vérifier que l'utilisateur ne peut changer que son propre mot de passe
            if (!userDetails.getId().equals(id)) {
                return ResponseEntity.badRequest()
                        .body(new MessageResponse("Erreur: Accès non autorisé!"));
            }

            Optional<User> userOptional = userRepository.findById(id);
            if (!userOptional.isPresent()) {
                return ResponseEntity.badRequest()
                        .body(new MessageResponse("Erreur: Utilisateur non trouvé!"));
            }

            User user = userOptional.get();

            // Vérifier l'ancien mot de passe
            if (!encoder.matches(passwordChangeRequest.getCurrentPassword(), user.getPassword())) {
                return ResponseEntity.badRequest()
                        .body(new MessageResponse("Erreur: Mot de passe actuel incorrect!"));
            }

            // Mettre à jour avec le nouveau mot de passe encodé
            user.setPassword(encoder.encode(passwordChangeRequest.getNewPassword()));
            userRepository.save(user);

            return ResponseEntity.ok(new MessageResponse("Mot de passe modifié avec succès!"));

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Erreur: " + e.getMessage()));
        }
    }
}