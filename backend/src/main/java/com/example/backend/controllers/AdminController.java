package com.example.backend.controllers;

import com.example.backend.models.*;
import com.example.backend.payload.request.GardeRequest;
import com.example.backend.payload.request.GeneratePlanningRequest;
import com.example.backend.payload.response.GardeResponse;
import com.example.backend.payload.response.MessageResponse;
import com.example.backend.repository.*;
import com.example.backend.security.services.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@CrossOrigin(origins = "http://localhost:8081", maxAge = 3600)
@RestController
@RequestMapping("/api/admin")
public class AdminController {


    @Autowired
    private EmailService emailService;


    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GardeRepository gardeRepository;

    @Autowired
    private DisponibiliteRepository disponibiliteRepository;

    @Autowired
    private ContrainteRepository contrainteRepository;

    @PostMapping("/gardes")
    public ResponseEntity<?> addGarde(@RequestBody GardeRequest gardeRequest) {
        try {
            // Validate request
            if (gardeRequest.getMedecinId() == null || gardeRequest.getDate() == null ||
                    gardeRequest.getHeureDebut() == null || gardeRequest.getHeureFin() == null ||
                    gardeRequest.getService() == null) {
                return ResponseEntity.badRequest().body(new MessageResponse("Tous les champs sont requis"));
            }

            User medecin = userRepository.findById(gardeRequest.getMedecinId())
                    .orElseThrow(() -> new RuntimeException("Médecin non trouvé"));

            // Check if doctor is available
            boolean isAvailable = disponibiliteRepository
                    .findByMedecinAndStartDateLessThanEqualAndEndDateGreaterThanEqual(medecin, gardeRequest.getDate(),
                            gardeRequest.getDate())
                    .isEmpty();
            if (!isAvailable) {
                return ResponseEntity.badRequest()
                        .body(new MessageResponse("Le médecin n'est pas disponible à cette date"));
            }

            Garde garde = new Garde();
            garde.setDate(gardeRequest.getDate());
            garde.setHeureDebut(gardeRequest.getHeureDebut());
            garde.setHeureFin(gardeRequest.getHeureFin());
            garde.setService(gardeRequest.getService());
            garde.setMedecin(medecin);

            gardeRepository.save(garde);
            return ResponseEntity.ok(new MessageResponse("Garde ajoutée avec succès"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse("Erreur: " + e.getMessage()));
        }
    }

    @GetMapping("/gardes/{id}")
    public ResponseEntity<?> getGardeById(@PathVariable Long id) {
        try {
            Garde garde = gardeRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Garde non trouvée avec l'id: " + id));

            GardeResponse response = new GardeResponse(garde);

            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(new MessageResponse(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new MessageResponse("Erreur serveur: " + e.getMessage()));
        }
    }

    // Supprimer une garde
    @DeleteMapping("/gardes/{id}")
    public ResponseEntity<?> deleteGarde(@PathVariable Long id) {
        try {
            // Récupérer la garde avant suppression
            Garde garde = gardeRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Garde non trouvée avec l'id: " + id));

            // Récupérer le médecin concerné
            User medecin = garde.getMedecin();

            // Supprimer la garde
            gardeRepository.deleteById(id);

            // Envoyer l'email de notification
            emailService.sendGardeCancellationNotification(
                    medecin.getEmail(),
                    garde.getDate(),
                    garde.getService()
            );

            return ResponseEntity.ok(new MessageResponse("Garde supprimée avec succès"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Erreur lors de la suppression: " + e.getMessage()));
        }
    }  

    //  Supprimer un utilisateur par ID
    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try {
            if (!userRepository.existsById(id)) {
                return ResponseEntity.badRequest()
                        .body(new MessageResponse("Utilisateur non trouvé"));
            }
            userRepository.deleteById(id);

            return ResponseEntity.ok(new MessageResponse("Médecin supprimé avec succès"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Erreur: " + e.getMessage()));
        }
    }


    @PatchMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateUser(
            @PathVariable Long id,
            @RequestBody Map<String, String> request
    ) {
        try {
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

            // Valider et mettre à jour le nom
            if (request.containsKey("username")) {
                String newUsername = request.get("username");
                if (newUsername == null || newUsername.trim().isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(new MessageResponse("Le nom ne peut pas être vide"));
                }
                user.setUsername(newUsername.trim());
            }

            // Valider et mettre à jour l'email
            if (request.containsKey("email")) {
                String newEmail = request.get("email");
                if (newEmail == null || newEmail.trim().isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(new MessageResponse("L'email ne peut pas être vide"));
                }

                user.setEmail(newEmail.trim());
            }

            // Valider et mettre à jour la spécialité
            if (request.containsKey("speciality")) {
                String newSpeciality = request.get("speciality");
                if (newSpeciality == null || newSpeciality.trim().isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(new MessageResponse("La spécialité ne peut pas être vide"));
                }
                user.setSpeciality(newSpeciality.trim());
            }

            userRepository.save(user);

            return ResponseEntity.ok(new MessageResponse("Médecin mis à jour avec succès"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("Erreur: " + e.getMessage()));
        }
    }






    @PostMapping("/gardes/generate")
    public ResponseEntity<?> generateAutoPlanning(@RequestBody GeneratePlanningRequest request) {
        try {
            Long idContrainte = request.getIdContrainte();
            Contrainte contrainte = contrainteRepository.findById(idContrainte)
                    .orElseThrow(() -> new RuntimeException("Constraint not found with ID: " + idContrainte));

            // Validate request
            if (request.getStartDate() == null || request.getEndDate() == null ||
                    request.getSpecialityNeeds() == null || request.getSpecialityNeeds().isEmpty()) {
                return ResponseEntity.badRequest().body(new MessageResponse("Invalid planning data"));
            }

            List<Garde> generatedGardes = new ArrayList<>();
            List<String> warningMessages = new ArrayList<>();

            System.out.println("\n=== Starting planning generation ===");
            System.out.println("Period: " + request.getStartDate() + " to " + request.getEndDate());
            System.out.println("Constraints: " + contrainte.toString());


            Map<Long, List<LocalDate>> doctorAssignments = new HashMap<>();

            Map<Long, Integer> doctorMonthlyCount = new HashMap<>();


            LocalDate firstDayOfMonth = request.getStartDate().withDayOfMonth(1);
            LocalDate lastDayOfMonth = request.getEndDate().withDayOfMonth(request.getEndDate().lengthOfMonth());


            List<User> allDoctors = userRepository.findAll();
            for (User doctor : allDoctors) {
                int existingGardesCount = gardeRepository.countByMedecinAndDateBetween(
                        doctor, firstDayOfMonth, lastDayOfMonth);
                doctorMonthlyCount.put(doctor.getId(), existingGardesCount);
            }

            for (LocalDate date = request.getStartDate(); !date.isAfter(request.getEndDate()); date = date.plusDays(1)) {
                final LocalDate currentDate = date;
                System.out.println("\n--- Processing date: " + currentDate + " ---");

                for (Map.Entry<String, Integer> entry : request.getSpecialityNeeds().entrySet()) {
                    String speciality = entry.getKey();
                    int neededCount = entry.getValue();

                    System.out.println("\nSpeciality: " + speciality + " | Needed: " + neededCount);

                    // Get all doctors with the required speciality
                    List<User> allSpecialityDoctors = userRepository.findBySpeciality(speciality);
                    System.out.println("Total doctors with speciality: " + allSpecialityDoctors.size());

                    // Filter available doctors considering constraints
                    List<User> availableDoctors = allSpecialityDoctors.stream()
                            .filter(doctor -> {
                                System.out.println("\nChecking doctor ID " + doctor.getId());

                                // 1. Check disponibilité
                                List<Disponibilite> doctorDisponibilites = disponibiliteRepository
                                        .findByMedecin(doctor);

                                if (!doctorDisponibilites.isEmpty()) {
                                    for (Disponibilite dispo : doctorDisponibilites) {
                                        if ((currentDate.isBefore(dispo.getStartDate())) ||
                                                currentDate.isAfter(dispo.getEndDate())) {
                                            System.out.println("❌ Unavailable (disponibilite)");
                                            return false;
                                        }
                                    }
                                } else {
                                    System.out.println("No disponibilite records found");
                                    return false;
                                }

                                // 2. Check existing gardes in database AND in current generation
                                boolean hasExistingGarde = !gardeRepository.findByMedecinAndDate(doctor, currentDate).isEmpty() ||
                                        doctorAssignments.getOrDefault(doctor.getId(), Collections.emptyList()).contains(currentDate);
                                if (hasExistingGarde) {
                                    System.out.println("❌ Already has garde (in DB or current generation)");
                                    return false;
                                }

                                // 3. Check consecutive days constraint (including existing gardes)
                                List<Garde> existingGardes = gardeRepository.findByMedecinAndDateBetween(
                                        doctor, currentDate.minusDays(contrainte.getJoursMaxConsecutifs()), currentDate);

                                // Check if adding this garde would exceed consecutive days limit
                                int consecutiveCount = 1;
                                LocalDate checkDate = currentDate.minusDays(1);
                                while (consecutiveCount < contrainte.getJoursMaxConsecutifs()) {
                                    final LocalDate currentCheckDate = checkDate; // Copie finale pour la lambda
                                    boolean hasGardeOnDate = existingGardes.stream().anyMatch(g -> g.getDate().equals(currentCheckDate)) ||
                                            doctorAssignments.getOrDefault(doctor.getId(), Collections.emptyList()).contains(currentCheckDate);

                                    if (hasGardeOnDate) {
                                        consecutiveCount++;
                                        checkDate = checkDate.minusDays(1);
                                    } else {
                                        break;
                                    }
                                }

                                if (consecutiveCount >= contrainte.getJoursMaxConsecutifs()) {
                                    System.out.println("❌ Would exceed max consecutive days (" +
                                            contrainte.getJoursMaxConsecutifs() + ")");
                                    return false;
                                }

                                // 4. Check monthly limit (including existing gardes)
                                int monthlyCount = doctorMonthlyCount.getOrDefault(doctor.getId(), 0);
                                if (monthlyCount >= contrainte.getMaxGardesMois()) {
                                    System.out.println("❌ Would exceed monthly limit (" +
                                            contrainte.getMaxGardesMois() + ")");
                                    return false;
                                }


                                LocalDate previousDate = currentDate.minusDays(1);
                                List<Garde> previousGardes = gardeRepository.findByMedecinAndDate(doctor, previousDate);
                                if (!previousGardes.isEmpty()) {
                                    Garde lastGarde = previousGardes.get(0);
                                    LocalTime endTime = lastGarde.getHeureFin();
                                    LocalTime startTime = LocalTime.MIDNIGHT; // heure début de la garde actuelle

                                    long hoursBetween = Duration.between(
                                            endTime.atDate(previousDate),
                                            startTime.atDate(currentDate)
                                    ).toHours();

                                    if (hoursBetween < contrainte.getReposMinimum()) {
                                        System.out.println("❌ Would violate minimum rest time (" +
                                                contrainte.getReposMinimum() + " hours)");
                                        return false;
                                    }
                                }

                                System.out.println("✅ Available");
                                return true;
                            })
                            .sorted((d1, d2) -> {

                                int count1 = doctorMonthlyCount.getOrDefault(d1.getId(), 0) +
                                        doctorAssignments.getOrDefault(d1.getId(), new ArrayList<>()).size();
                                int count2 = doctorMonthlyCount.getOrDefault(d2.getId(), 0) +
                                        doctorAssignments.getOrDefault(d2.getId(), new ArrayList<>()).size();
                                return Integer.compare(count1, count2);
                            })
                            .collect(Collectors.toList());

                    System.out.println("Available doctors: " + availableDoctors.size());

                    // Assign doctors to garde
                    int assignedCount = 0;
                    for (User doctor : availableDoctors) {
                        if (assignedCount >= neededCount) break;

                        Garde garde = new Garde();
                        garde.setDate(currentDate);
                        garde.setHeureDebut(LocalTime.MIDNIGHT); // Début à minuit
                        garde.setHeureFin(LocalTime.of(23, 59, 59)); // Fin à 23:59:59
                        garde.setService(speciality);
                        garde.setMedecin(doctor);

                        gardeRepository.save(garde);
                        generatedGardes.add(garde);
// Envoyer un email au médecin
                        doctorAssignments.computeIfAbsent(doctor.getId(), k -> new ArrayList<>()).add(currentDate);
                        doctorMonthlyCount.merge(doctor.getId(), 1, Integer::sum);
                        emailService.sendGardeNotification(doctor.getEmail(), currentDate, speciality);

                        assignedCount++;
                        System.out.println("Assigned doctor ID " + doctor.getId());
                    }

                    if (assignedCount < neededCount) {
                        String warning = String.format(
                                "Only %d/%d doctors available for %s on %s",
                                assignedCount, neededCount, speciality, currentDate);
                        warningMessages.add(warning);
                        System.out.println("⚠️ " + warning);
                    }
                }
            }

            System.out.println("\n=== Planning generation completed ===");
            System.out.println("Total gardes generated: " + generatedGardes.size());

            return buildPlanningResponse(generatedGardes, warningMessages);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: " + e.getMessage()));
        }
    }

    @PostMapping("/gardes/exchange")
    public ResponseEntity<?> requestGardeExchange(@RequestBody Map<String, Long> request) {
        try {
            Long currentGardeId = request.get("currentGardeId");
            Long requestedDoctorId = request.get("requestedDoctorId");

            if (currentGardeId == null || requestedDoctorId == null) {
                return ResponseEntity.badRequest().body(new MessageResponse("ID de garde ou médecin manquant"));
            }

            Garde garde = gardeRepository.findById(currentGardeId)
                    .orElseThrow(() -> new RuntimeException("Garde introuvable"));
            User newDoctor = userRepository.findById(requestedDoctorId)
                    .orElseThrow(() -> new RuntimeException("Médecin introuvable"));

            // Verify same speciality
            if (!newDoctor.getSpeciality().equals(garde.getService())) {
                return ResponseEntity.badRequest()
                        .body(new MessageResponse("Le médecin doit avoir la même spécialité"));
            }

            // Verify availability
            LocalDate weekStart = garde.getDate().with(DayOfWeek.MONDAY);
            LocalDate weekEnd = weekStart.plusDays(6);

            boolean isAvailable = disponibiliteRepository
                    .findByMedecinAndStartDateLessThanEqualAndEndDateGreaterThanEqual(newDoctor, garde.getDate(),
                            garde.getDate())
                    .isEmpty()
                    && gardeRepository.findByMedecinAndDateBetween(newDoctor, weekStart, weekEnd).isEmpty();

            if (!isAvailable) {
                return ResponseEntity.badRequest()
                        .body(new MessageResponse("Le médecin n'est pas disponible cette semaine"));
            }

            // Perform exchange
            garde.setMedecin(newDoctor);
            gardeRepository.save(garde);

            return ResponseEntity.ok(new MessageResponse("Échange effectué avec succès"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse("Erreur: " + e.getMessage()));
        }
    }

    @GetMapping("/doctors/{doctorId}/availability")
    public ResponseEntity<?> checkDoctorAvailability(
            @PathVariable Long doctorId,
            @RequestParam("startDate") String startDateStr,
            @RequestParam("endDate") String endDateStr) {
        try {
            User doctor = userRepository.findById(doctorId)
                    .orElseThrow(() -> new RuntimeException("Médecin introuvable"));

            LocalDate startDate = LocalDate.parse(startDateStr);
            LocalDate endDate = LocalDate.parse(endDateStr);

            // Replace datesUntil with Java 8 compatible approach
            List<LocalDate> datesInRange = new ArrayList<>();
            LocalDate currentDate = startDate;
            while (!currentDate.isAfter(endDate)) {
                datesInRange.add(currentDate);
                currentDate = currentDate.plusDays(1);
            }

            for (LocalDate date : datesInRange) {
                boolean notAvailable = !disponibiliteRepository
                        .findByMedecinAndStartDateLessThanEqualAndEndDateGreaterThanEqual(doctor, date, date).isEmpty()
                        || !gardeRepository.findByMedecinAndDateBetween(doctor, date, date).isEmpty();
                if (notAvailable) {
                    return ResponseEntity.ok(false);
                }
            }

            return ResponseEntity.ok(true);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new MessageResponse("Erreur lors de la vérification de disponibilité: " + e.getMessage()));
        }
    }

    private boolean checkDoctorAvailability(User doctor, LocalDate date, LocalDate weekStart,
            LocalDate weekEnd, Map<Long, LocalDate> doctorWeeklyAssignments) {
        return disponibiliteRepository
                .findByMedecinAndStartDateLessThanEqualAndEndDateGreaterThanEqual(doctor, date, date).isEmpty()
                && gardeRepository.findByMedecinAndDateBetween(doctor, weekStart, weekEnd).isEmpty()
                && (!doctorWeeklyAssignments.containsKey(doctor.getId())
                        || !doctorWeeklyAssignments.get(doctor.getId()).equals(weekStart));
    }

    private void assignDoctorsToGarde(List<User> availableDoctors, LocalDate date, String speciality,
            int neededCount, List<Garde> generatedGardes,
            Map<Long, LocalDate> doctorWeeklyAssignments, List<String> warningMessages) {
        int assignedCount = 0;
        LocalDate weekStart = date.with(DayOfWeek.MONDAY);

        for (User doctor : availableDoctors) {
            if (assignedCount >= neededCount)
                break;

            Garde garde = new Garde();
            garde.setDate(date);
            garde.setHeureDebut(LocalTime.of(8, 0));
            garde.setHeureFin(LocalTime.of(18, 0));
            garde.setService(speciality);
            garde.setMedecin(doctor);

            gardeRepository.save(garde);
            generatedGardes.add(garde);
            doctorWeeklyAssignments.put(doctor.getId(), weekStart);
            assignedCount++;
        }

        if (assignedCount < neededCount) {
            warningMessages.add(String.format(
                    "Seulement %d/%d médecins disponibles pour %s le %s",
                    assignedCount, neededCount, speciality, date.toString()));
        }
    }


    private ResponseEntity<?> buildPlanningResponse(List<Garde> gardes, List<String> warnings) {
        Map<String, Object> response = new HashMap<>();
        response.put("gardes", gardes);
        response.put("totalGardes", gardes.size());

        if (!warnings.isEmpty()) {
            response.put("warnings", warnings);
            response.put("message", "Planning généré avec certains postes non pourvus");
        } else {
            response.put("message", "Planning généré avec succès");
        }

        return ResponseEntity.ok(response);
    }

    @GetMapping("/gardes/stats/service")
    public ResponseEntity<?> getGardeStatsByService(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        try {
            List<Garde> gardes;

            if (startDate != null && endDate != null) {

                gardes = gardeRepository.findByDateBetween(startDate, endDate);
            } else {

                gardes = gardeRepository.findAll();
            }

            Map<String, Long> stats = gardes.stream()
                    .collect(Collectors.groupingBy(
                            Garde::getService,
                            Collectors.counting()
                    ));

            long total = gardes.size();
            Map<String, Object> response = new LinkedHashMap<>();

            stats.entrySet().stream()
                    .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                    .forEachOrdered(entry -> {
                        Map<String, Object> serviceStats = new HashMap<>();
                        serviceStats.put("count", entry.getValue());
                        serviceStats.put("percentage", total > 0 ?
                                Math.round(entry.getValue() * 100.0 / total) : 0);

                        response.put(entry.getKey(), serviceStats);
                    });

            response.put("total", total);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new MessageResponse("Erreur lors du calcul des statistiques: " + e.getMessage()));
        }
    }

    @GetMapping("/gardes/stats/medecins")
    public ResponseEntity<?> getMostSolicitedDoctors(
            @RequestParam(defaultValue = "5") int limit,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        try {
            List<Garde> gardes;

            if (startDate != null && endDate != null) {
                gardes = gardeRepository.findByDateBetween(startDate, endDate);
            } else {
                gardes = gardeRepository.findAll();
            }

            Map<User, Long> doctorStats = gardes.stream()
                    .collect(Collectors.groupingBy(
                            Garde::getMedecin,
                            Collectors.counting()
                    ));

            List<Map<String, Object>> result = doctorStats.entrySet().stream()
                    .sorted(Map.Entry.<User, Long>comparingByValue().reversed())
                    .limit(limit)

                    .map(entry -> {
                        Map<String, Object> doctorInfo = new HashMap<>();
                        doctorInfo.put("id", entry.getKey().getId());
                        doctorInfo.put("nom", entry.getKey().getUsername());

                        doctorInfo.put("specialite", entry.getKey().getSpeciality());
                        doctorInfo.put("nbGardes", entry.getValue());
                        return doctorInfo;
                    })
                    .collect(Collectors.toList());

            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new MessageResponse("Erreur lors du calcul des statistiques: " + e.getMessage()));
        }
    }



    @GetMapping("/doctors/count")
    public ResponseEntity<?> getTotalDoctorsCount() {
        try {
            List<User> doctors = userRepository.findUsersByRoleName(ERole.ROLE_USER);
            return ResponseEntity.ok(Collections.singletonMap("total", doctors.size()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new MessageResponse("Erreur lors du comptage des médecins: " + e.getMessage()));
        }
    }
//staistiques des medecins disponibles

    @GetMapping("/api/admin/doctors/available")
    public ResponseEntity<?> getAvailableDoctorsCount() {
        try {
            LocalDate currentDate = LocalDate.now();
            Long availableDoctorsCount = disponibiliteRepository.countAvailableDoctors(currentDate);

            Map<String, Object> response = new HashMap<>();
            response.put("count", availableDoctorsCount);
            response.put("date", currentDate);

            return ResponseEntity.ok(response);

        } catch (Exception e) {

            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Erreur lors du calcul des médecins disponibles: " + e.getMessage());

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(errorResponse);
        }
    }





}