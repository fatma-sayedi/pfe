package com.example.backend.repository;

import com.example.backend.models.Disponibilite;
import com.example.backend.models.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface DisponibiliteRepository extends JpaRepository<Disponibilite, Long> {
    List<Disponibilite> findByMedecin(User medecin);


    List<Disponibilite> findByStartDateLessThanEqualAndEndDateGreaterThanEqual(LocalDate date1, LocalDate date2);

    
    List<Disponibilite> findByMedecinAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            User medecin,
            LocalDate date1,
            LocalDate date2);

    boolean existsByMedecinAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
            User medecin, LocalDate date1, LocalDate date2);

    @Query("SELECT COUNT(DISTINCT d.medecin) FROM Disponibilite d WHERE d.endDate > :currentDate")
    Long countAvailableDoctors(@Param("currentDate") LocalDate currentDate);


}

