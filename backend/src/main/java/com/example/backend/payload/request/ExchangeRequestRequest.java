package com.example.backend.payload.request;

import com.example.backend.models.Garde;
import com.example.backend.models.User;

public class ExchangeRequestRequest {
    private Long id;
    private User fromMedecin;
    private User toMedecin;
    private Garde garde;
    private String toMedecinStatus;
    private String moderatorStatus;


    public Long getId() {
        return id;
    }

    public User getFromMedecin() {
        return fromMedecin;
    }

    public User getToMedecin() {
        return toMedecin;
    }

    public Garde getGarde() {
        return garde;
    }

    public String getToMedecinStatus() {
        return toMedecinStatus;
    }

    public String getModeratorStatus() {
        return moderatorStatus;
    }

    // Setters
    public void setId(Long id) {
        this.id = id;
    }

    public void setFromMedecin(User fromMedecin) {
        this.fromMedecin = fromMedecin;
    }

    public void setToMedecin(User toMedecin) {
        this.toMedecin = toMedecin;
    }

    public void setGarde(Garde garde) {
        this.garde = garde;
    }

    public void setToMedecinStatus(String toMedecinStatus) {
        this.toMedecinStatus = toMedecinStatus;
    }

    public void setModeratorStatus(String moderatorStatus) {
        this.moderatorStatus = moderatorStatus;
    }
}