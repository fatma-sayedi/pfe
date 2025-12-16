package com.example.backend.controllers;

import com.example.backend.models.Disponibilite;
import com.example.backend.payload.request.DisponibiliteRequest;
import com.example.backend.models.User;
import com.example.backend.repository.DisponibiliteRepository;
import com.example.backend.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@CrossOrigin(origins = "http://localhost:8081")
@RestController
@RequestMapping("/api/disponibilites")
public class DisponibiliteController {

    @Autowired
    private DisponibiliteRepository disponibiliteRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public List<Disponibilite> getAllDisponibilites() {
        return disponibiliteRepository.findAll();
    }

    @GetMapping("/{id}")
    public Optional<Disponibilite> getDisponibiliteById(@PathVariable Long id) {
        return disponibiliteRepository.findById(id);
    }

    @PostMapping
    public Disponibilite createDisponibilite(@RequestBody DisponibiliteRequest request) {
        Disponibilite disponibilite = new Disponibilite();
        disponibilite.setStartDate(request.getStartDate());
        disponibilite.setEndDate(request.getEndDate());

        
        User medecin = userRepository.findById(request.getMedecinId())
                .orElseThrow(() -> new RuntimeException("Médecin non trouvé avec l'id : " + request.getMedecinId()));
        disponibilite.setMedecin(medecin);

        return disponibiliteRepository.save(disponibilite);
    }

    @PutMapping("/{id}")
    public Disponibilite updateDisponibilite(@PathVariable Long id, @RequestBody DisponibiliteRequest request) {
        Disponibilite disponibilite = disponibiliteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Disponibilité non trouvée avec l'id : " + id));

        disponibilite.setStartDate(request.getStartDate());
        disponibilite.setEndDate(request.getEndDate());
       
        
        if (!disponibilite.getMedecin().getId().equals(request.getMedecinId())) {
            User medecin = userRepository.findById(request.getMedecinId())
                    .orElseThrow(() -> new RuntimeException("Médecin non trouvé avec l'id : " + request.getMedecinId()));
            disponibilite.setMedecin(medecin);
        }

        return disponibiliteRepository.save(disponibilite);
    }

    @DeleteMapping("/{id}")
    public void deleteDisponibilite(@PathVariable Long id) {
        disponibiliteRepository.deleteById(id);
    }
}