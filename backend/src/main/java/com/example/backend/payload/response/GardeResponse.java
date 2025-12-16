package com.example.backend.payload.response;

import com.example.backend.models.Garde;
import com.example.backend.models.User;

import java.time.LocalDate;
import java.time.LocalTime;

public class GardeResponse {

    private Long id;
    private LocalDate date;
    private LocalTime heureDebut;
    private LocalTime heureFin;
    private String service;

    private Long medecinId;
    private String medecinUsername;

    public GardeResponse(Garde garde) {
        this.id = garde.getId();
        this.date = garde.getDate();
        this.heureDebut = garde.getHeureDebut();
        this.heureFin = garde.getHeureFin();
        this.service = garde.getService();

        User medecin = garde.getMedecin();
        if (medecin != null) {
            this.medecinId = medecin.getId();
            this.medecinUsername = medecin.getUsername(); // assumes `getNom()` exists
        }
    }


    public Long getId() {
        return id;
    }

    public LocalDate getDate() {
        return date;
    }

    public LocalTime getHeureDebut() {
        return heureDebut;
    }

    public LocalTime getHeureFin() {
        return heureFin;
    }

    public String getService() {
        return service;
    }

    public Long getMedecinId() {
        return medecinId;
    }

    public String getMedecinUsername() {
        return medecinUsername;
    }

}
