package com.example.backend.repository;

import com.example.backend.models.ExchangeRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ExchangeRequestRepository extends JpaRepository<ExchangeRequest, Long> {

       @Query("SELECT DISTINCT er FROM ExchangeRequest er " +
                     "LEFT JOIN FETCH er.fromMedecin " +
                     "LEFT JOIN FETCH er.toMedecin " +
                     "LEFT JOIN FETCH er.garde")
       List<ExchangeRequest> findAllWithDetails();

       @Query("SELECT er FROM ExchangeRequest er " +
                     "LEFT JOIN FETCH er.fromMedecin " +
                     "LEFT JOIN FETCH er.toMedecin " +
                     "LEFT JOIN FETCH er.garde " +
                     "WHERE er.fromMedecin.id = :medecinId")
       List<ExchangeRequest> findByFromMedecinId(@Param("medecinId") Long medecinId);

       @Query("SELECT er FROM ExchangeRequest er " +
                     "LEFT JOIN FETCH er.fromMedecin " +
                     "LEFT JOIN FETCH er.toMedecin " +
                     "LEFT JOIN FETCH er.garde " +
                     "WHERE er.toMedecin.id = :medecinId")
       List<ExchangeRequest> findByToMedecinId(@Param("medecinId") Long medecinId);
}