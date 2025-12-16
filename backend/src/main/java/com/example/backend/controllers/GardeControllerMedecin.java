package com.example.backend.controllers;

import com.example.backend.models.Garde;
import com.example.backend.models.User;
import com.example.backend.payload.request.PasswordChangeRequest;
import com.example.backend.repository.GardeRepository;
import com.example.backend.payload.response.MessageResponse;
import com.example.backend.repository.RoleRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.security.services.UserDetailsImpl;
import com.example.backend.security.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@CrossOrigin(origins = "http://localhost:8081") // 👈 Ajoute cette ligne
@RestController
@RequestMapping("/api/medecin")
public class GardeControllerMedecin {


    @Autowired
    PasswordEncoder encoder;

    @Autowired
    UserService userService;



    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;


    @Autowired
    private GardeRepository gardeRepository;



    @GetMapping("/gardes")
    public ResponseEntity<?> getGardes(Authentication authentication) {
        try {

            String username = authentication.getName();
            User medecin = userRepository.findByUsername(username).orElse(null);
            if (medecin == null) {
                return ResponseEntity.badRequest().body(new MessageResponse("Médecin non trouvé"));
            }

            List<Garde> gardes = gardeRepository.findByMedecin(medecin);

            List<Map<String, Object>> response = gardes.stream().map(garde -> {
                Map<String, Object> gardeMap = new HashMap<>();
                gardeMap.put("id", garde.getId());
                gardeMap.put("date", garde.getDate().toString());
                gardeMap.put("heureDebut", garde.getHeureDebut().toString());
                gardeMap.put("heureFin", garde.getHeureFin().toString());
                gardeMap.put("service", garde.getService());
                return gardeMap;
            }).collect(Collectors.toList());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse("Erreur lors de la récupération des gardes"));
        }
    }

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

            if (!encoder.matches(passwordChangeRequest.getCurrentPassword(), user.getPassword())) {
                return ResponseEntity.badRequest()
                        .body(new MessageResponse("Erreur: Mot de passe actuel incorrect!"));
            }


            user.setPassword(encoder.encode(passwordChangeRequest.getNewPassword()));
            userRepository.save(user);

            return ResponseEntity.ok(new MessageResponse("Mot de passe modifié avec succès!"));

        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Erreur: " + e.getMessage()));
        }
    }


}
