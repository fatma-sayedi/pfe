package com.example.backend.controllers;

import com.example.backend.models.Garde;
import com.example.backend.models.User;
import com.example.backend.repository.GardeRepository;
import com.example.backend.payload.response.MessageResponse;
import com.example.backend.repository.RoleRepository;
import com.example.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "http://localhost:8081")
@RestController
@RequestMapping("/api/admin")
public class GardeController {
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private GardeRepository gardeRepository;

    @GetMapping("/gardes")
    public ResponseEntity<?> getGardes() {
        try {
            List<Garde> gardes = gardeRepository.findAll();

            List<Map<String, Object>> response = new ArrayList<>();
            for (Garde garde : gardes) {
                Map<String, Object> gardeMap = new HashMap<>();
                gardeMap.put("id", garde.getId());
                gardeMap.put("date", garde.getDate().toString());
                gardeMap.put("heureDebut", garde.getHeureDebut().toString());
                gardeMap.put("heureFin", garde.getHeureFin().toString());
                gardeMap.put("service", garde.getService());

                if (garde.getMedecin() != null) {
                    Map<String, Object> medecinMap = new HashMap<>();
                    medecinMap.put("id", garde.getMedecin().getId());
                    medecinMap.put("username", garde.getMedecin().getUsername());
                    gardeMap.put("medecin", medecinMap);
                }

                response.add(gardeMap);
            }

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Server error");
            errorResponse.put("details", e.getMessage());
            return ResponseEntity.status(500).body(errorResponse);
        }
    }

}