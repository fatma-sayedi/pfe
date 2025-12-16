package com.example.backend.payload.request;

import java.time.LocalDate;
import java.time.LocalTime;

public class GardeRequest {
    private Long medecinId;
    private LocalDate date;
    private LocalTime heureDebut;
    private LocalTime heureFin;
    private String service;


    public Long getMedecinId() {
        return medecinId;
    }

    public void setMedecinId(Long medecinId) {
        this.medecinId = medecinId;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public LocalTime getHeureDebut() {
        return heureDebut;
    }

    public void setHeureDebut(LocalTime heureDebut) {
        this.heureDebut = heureDebut;
    }

    public LocalTime getHeureFin() {
        return heureFin;
    }

    public void setHeureFin(LocalTime heureFin) {
        this.heureFin = heureFin;
    }

    public String getService() {
        return service;
    }

    public void setService(String service) {
        this.service = service;
    }
}