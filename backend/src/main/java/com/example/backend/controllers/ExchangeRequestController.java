package com.example.backend.controllers;

import com.example.backend.models.ExchangeRequest;
import com.example.backend.models.Garde;
import com.example.backend.models.User;
import com.example.backend.repository.DisponibiliteRepository;
import com.example.backend.repository.ExchangeRequestRepository;
import com.example.backend.repository.GardeRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.security.services.NotificationService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.jpa.repository.Query;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.HashMap;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:8081")
@RestController
@RequestMapping("/api/exchange-requests")
public class ExchangeRequestController {

    @Autowired
    private ExchangeRequestRepository exchangeRequestRepository;

    @Autowired
    private GardeRepository gardeRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DisponibiliteRepository disponibiliteRepository;

    @Autowired
    private NotificationService notificationService;

    @GetMapping
    public ResponseEntity<List<ExchangeRequest>> getAllRequests() {
        return ResponseEntity.ok(exchangeRequestRepository.findAllWithDetails());
    }

    @GetMapping("/{id}")
    public ExchangeRequest getRequestById(@PathVariable Long id) {
        return exchangeRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exchange request not found"));
    }

    // Create new request
    @PostMapping
    public ExchangeRequest createRequest(@RequestBody ExchangeRequest request) {
        request.setToMedecinStatus("EN ATTENTE");
        request.setModeratorStatus("EN ATTENTE");

        // Sauvegarder la demande
        ExchangeRequest savedRequest = exchangeRequestRepository.save(request);

        // 🔔 Envoyer les notifications
        notificationService.createExchangeRequestNotifications(savedRequest);

        return savedRequest;
    }

    // 1️⃣ To-Medecin responds
    @PutMapping("/{id}/respond")
    public ResponseEntity<?> respondToRequest(@PathVariable Long id,
                                              @RequestParam String response) {
        try {
            // 1. Find the request
            ExchangeRequest request = exchangeRequestRepository.findById(id)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Exchange request not found with id: " + id));

            // 2. Validate response
            response = response.toUpperCase();
            if (!"ACCEPTÉE".equals(response) && !"REFUSÉE".equals(response)) {
                return ResponseEntity.badRequest()
                        .body("Invalid response. Must be 'ACCEPTÉE' or 'REFUSÉE'");
            }

            // 3. Check if already responded
            if (!"EN ATTENTE".equals(request.getToMedecinStatus())) {
                // Create response map manually if Map.of() isn't available
                Map<String, String> responseBody = new HashMap<>();
                responseBody.put("message", "Request already " + request.getToMedecinStatus());
                responseBody.put("currentStatus", request.getToMedecinStatus());
                return ResponseEntity.ok(responseBody);
            }

            // 4. Update status
            request.setToMedecinStatus(response);
            ExchangeRequest updatedRequest = exchangeRequestRepository.save(request);

            // 5. Return success
            return ResponseEntity.ok(updatedRequest);

        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Error processing request: " + e.getMessage());
        }
    }

    @GetMapping("/available-doctors/{gardeId}")
    public ResponseEntity<List<User>> getAvailableDoctors(@PathVariable Long gardeId) {
        return gardeRepository.findById(gardeId)
                .map(garde -> Optional.ofNullable(garde.getMedecin())
                        .map(gardingUser -> {
                            List<User> availableUsers = userRepository.findBySpeciality(gardingUser.getSpeciality())
                                    .stream()
                                    .filter(user -> !user.getId().equals(gardingUser.getId()))
                                    .filter(user -> isAvailable(user, garde.getDate()))
                                    .collect(Collectors.toList());
                            return ResponseEntity.ok(availableUsers);
                        })
                        .orElse(ResponseEntity.badRequest().build()))
                .orElse(ResponseEntity.notFound().build());
    }

    private boolean isAvailable(User user, LocalDate date) {
        return !disponibiliteRepository
                .findByMedecinAndStartDateLessThanEqualAndEndDateGreaterThanEqual(user, date, date)
                .isEmpty();
    }

    // 2️⃣ Moderator final decision
    @PutMapping("/{id}/moderator-approve")
    public ResponseEntity<?> approveRequestByModerator(@PathVariable Long id,
                                                       @RequestParam String decision) {
        try {
            ExchangeRequest request = exchangeRequestRepository.findById(id)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Exchange request not found"));

            validateStatus(decision, "ACCEPTÉE", "REFUSÉE");

            if (!"EN ATTENTE".equals(request.getModeratorStatus())) {
                return ResponseEntity.badRequest()
                        .body("Request already " + request.getModeratorStatus());
            }

            if ("ACCEPTÉE".equals(decision) && !"ACCEPTÉE".equals(request.getToMedecinStatus())) {
                return ResponseEntity.badRequest()
                        .body("Doctor must accept first");
            }

            request.setModeratorStatus(decision);

            if ("ACCEPTÉE".equals(decision)) {
                Garde garde = request.getGarde();
                garde.setMedecin(request.getToMedecin());
                gardeRepository.save(garde);
            }

            ExchangeRequest savedRequest = exchangeRequestRepository.save(request);

            // 🔔 Envoyer notification au demandeur
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String currentUsername = authentication.getName();
            Optional<User> currentModerator = userRepository.findByUsername(currentUsername);

            if (currentModerator.isPresent()) {
                notificationService.createExchangeValidationNotification(
                        savedRequest,
                        decision,
                        currentModerator.get()
                );
            }

            return ResponseEntity.ok(savedRequest);
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body("Error: " + e.getMessage());
        }
    }

    private void validateStatus(String status, String validStatus1, String validStatus2) {
        if (!status.equals(validStatus1) && !status.equals(validStatus2)) {
            throw new IllegalArgumentException("Invalid status. Must be '" +
                    validStatus1 + "' or '" + validStatus2 + "'");
        }
    }

    // 3️⃣ Get sent requests by fromMedecin ID
    @GetMapping("/sent/{medecinId}")
    public List<ExchangeRequest> getSentRequests(@PathVariable Long medecinId) {
        return exchangeRequestRepository.findByFromMedecinId(medecinId);
    }

    // 4️⃣ Get received requests by toMedecin ID
    @GetMapping("/received/{medecinId}")
    public List<ExchangeRequest> getReceivedRequests(@PathVariable Long medecinId) {
        return exchangeRequestRepository.findByToMedecinId(medecinId);
    }
}