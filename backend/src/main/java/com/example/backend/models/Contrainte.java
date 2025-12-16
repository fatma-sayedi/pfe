package com.example.backend.models;

import javax.persistence.*;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotNull;

@Entity
@Table(name = "contraintes")
public class Contrainte {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @Min(value = 12, message = "Le temps minimum de repos doit être d'au moins 12 heures")

    private Integer reposMinimum; // en heures

    @NotNull
    @Min(value = 1, message = "Le nombre maximum de gardes par mois doit être d'au moins 1")

    private Integer maxGardesMois;

    @NotNull
    @Min(value = 1, message = "Le nombre maximum de jours consécutifs doit être d'au moins 1")

    private Integer joursMaxConsecutifs;

    @NotNull
    @Min(value = 1, message = "La durée maximale d'une garde doit être d'au moins 1 heure")

    private Integer dureeMaxGarde; // en heures

    // Constructeurs
    public Contrainte() {
    }

    public Contrainte(Integer reposMinimum, Integer maxGardesMois,
                      Integer joursMaxConsecutifs, Integer dureeMaxGarde) {
        this.reposMinimum = reposMinimum;
        this.maxGardesMois = maxGardesMois;
        this.joursMaxConsecutifs = joursMaxConsecutifs;
        this.dureeMaxGarde = dureeMaxGarde;
    }

    // Getters & Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Integer getReposMinimum() {
        return reposMinimum;
    }

    public void setReposMinimum(Integer reposMinimum) {
        this.reposMinimum = reposMinimum;
    }

    public Integer getMaxGardesMois() {
        return maxGardesMois;
    }

    public void setMaxGardesMois(Integer maxGardesMois) {
        this.maxGardesMois = maxGardesMois;
    }

    public Integer getJoursMaxConsecutifs() {
        return joursMaxConsecutifs;
    }

    public void setJoursMaxConsecutifs(Integer joursMaxConsecutifs) {
        this.joursMaxConsecutifs = joursMaxConsecutifs;
    }

    public Integer getDureeMaxGarde() {
        return dureeMaxGarde;
    }

    public void setDureeMaxGarde(Integer dureeMaxGarde) {
        this.dureeMaxGarde = dureeMaxGarde;
    }
}