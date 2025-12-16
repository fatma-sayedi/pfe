package com.example.backend.models;

import javax.persistence.*;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class ExchangeRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Garde to be given up
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "garde_id")
    private Garde garde;

    // Medecin who wants to give up the garde
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "from_medecin_id")
    private User fromMedecin;

    // Medecin to whom the garde is proposed
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "to_medecin_id")
    private User toMedecin;

    // Responded by toMedecin: PENDING, ACCEPTED, REJECTED
    private String toMedecinStatus = "EN ATTENTE";

    // Approved by moderator: PENDING, ACCEPTED, REJECTED
    private String moderatorStatus = "EN ATTENTE";

    // Getters and setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Garde getGarde() {
        return garde;
    }

    public void setGarde(Garde garde) {
        this.garde = garde;
    }

    public User getFromMedecin() {
        return fromMedecin;
    }

    public void setFromMedecin(User fromMedecin) {
        this.fromMedecin = fromMedecin;
    }

    public User getToMedecin() {
        return toMedecin;
    }

    public void setToMedecin(User toMedecin) {
        this.toMedecin = toMedecin;
    }

    public String getToMedecinStatus() {
        return toMedecinStatus;
    }

    public void setToMedecinStatus(String status) {
        this.toMedecinStatus = status;
    }

    public String getModeratorStatus() {
        return moderatorStatus;
    }

    public void setModeratorStatus(String status) {
        this.moderatorStatus = status;
    }
}
