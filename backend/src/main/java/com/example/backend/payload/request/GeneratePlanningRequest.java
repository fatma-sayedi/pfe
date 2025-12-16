package com.example.backend.payload.request;

import java.time.LocalDate;
import java.util.Map;

public class GeneratePlanningRequest {
    private LocalDate startDate;
    private LocalDate endDate;
    private Map<String, Integer> specialityNeeds;
    private  Long idContrainte;
    
    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public Map<String, Integer> getSpecialityNeeds() {
        return specialityNeeds;
    }

    public void setSpecialityNeeds(Map<String, Integer> specialityNeeds) {
        this.specialityNeeds = specialityNeeds;
    }

    public Long getIdContrainte() {
        return idContrainte;
    }

    public void setIdContrainte(Long idContrainte) {
        this.idContrainte = idContrainte;
    }
}