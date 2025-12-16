package com.example.backend.repository;

import com.example.backend.models.Garde;
import com.example.backend.models.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface GardeRepository extends JpaRepository<Garde, Long> {
    List<Garde> findByMedecin(User medecin);

    boolean existsByDateAndMedecin(LocalDate date, User medecin);

    List<Garde> findByMedecinAndDate(User medecin, LocalDate date);

    @Query("SELECT g FROM Garde g WHERE g.medecin = :medecin AND g.date BETWEEN :start AND :end")
    List<Garde> findByMedecinAndDateBetween(
            @Param("medecin") User medecin,
            @Param("start") LocalDate start,
            @Param("end") LocalDate end);

    @Query("SELECT COUNT(g) FROM Garde g WHERE g.medecin = :medecin AND g.date BETWEEN :start AND :end")
    int countByMedecinAndDateBetween(
            @Param("medecin") User medecin,
            @Param("start") LocalDate start,
            @Param("end") LocalDate end);

    boolean existsByMedecinAndDate(User medecin, LocalDate date);

    List<Garde> findByDateBetween(LocalDate startDate, LocalDate endDate);



    @Query("SELECT g FROM Garde g LEFT JOIN FETCH g.medecin WHERE g.date BETWEEN :startDate AND :endDate ")
    List<Garde> findByDateBetweenWithMedecin(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT COUNT(g) FROM Garde g WHERE g.medecin.id = :medecinId AND FUNCTION('week', g.date) = :week AND YEAR(g.date) = :year")
    int countByMedecinAndWeek(@Param("medecinId") Long medecinId, @Param("week") int week, @Param("year") int year);
}