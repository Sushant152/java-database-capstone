
// 1. Set Up the Controller Class:
//    - Annotate the class with `@RestController` to define it as a REST API controller for patient-related operations.
//    - Use `@RequestMapping("/patient")` to prefix all endpoints with `/patient`, grouping all patient functionalities under a common route.


// 2. Autowire Dependencies:
//    - Inject `PatientService` to handle patient-specific logic such as creation, retrieval, and appointments.
//    - Inject the shared `Service` class for tasks like token validation and login authentication.


// 3. Define the `getPatient` Method:
//    - Handles HTTP GET requests to retrieve patient details using a token.
//    - Validates the token for the `"patient"` role using the shared service.
//    - If the token is valid, returns patient information; otherwise, returns an appropriate error message.


// 4. Define the `createPatient` Method:
//    - Handles HTTP POST requests for patient registration.
//    - Accepts a validated `Patient` object in the request body.
//    - First checks if the patient already exists using the shared service.
//    - If validation passes, attempts to create the patient and returns success or error messages based on the outcome.


// 5. Define the `login` Method:
//    - Handles HTTP POST requests for patient login.
//    - Accepts a `Login` DTO containing email/username and password.
//    - Delegates authentication to the `validatePatientLogin` method in the shared service.
//    - Returns a response with a token or an error message depending on login success.


// 6. Define the `getPatientAppointment` Method:
//    - Handles HTTP GET requests to fetch appointment details for a specific patient.
//    - Requires the patient ID, token, and user role as path variables.
//    - Validates the token using the shared service.
//    - If valid, retrieves the patient's appointment data from `PatientService`; otherwise, returns a validation error.


// 7. Define the `filterPatientAppointment` Method:
//    - Handles HTTP GET requests to filter a patient's appointments based on specific conditions.
//    - Accepts filtering parameters: `condition`, `name`, and a token.
//    - Token must be valid for a `"patient"` role.
//    - If valid, delegates filtering logic to the shared service and returns the filtered result.



package com.project.back_end.controllers;

import com.project.back_end.DTO.Login;
import com.project.back_end.models.Patient;
import com.project.back_end.services.PatientService;
import com.project.back_end.services.ServiceM;
import com.project.back_end.services.TokenService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/patient")
public class PatientController {

    private final PatientService patientService;
    private final ServiceM commonService;
    private final TokenService tokenService;

    // -------------------------------------------------
    // 2. Constructor Injection for Dependencies
    // -------------------------------------------------
    public PatientController(PatientService patientService, ServiceM commonService, TokenService tokenService) {
        this.patientService = patientService;
        this.commonService = commonService;
        this.tokenService = tokenService;
    }

    // -------------------------------------------------
    // 3. Get Patient Details (Authenticated Patient)
    // -------------------------------------------------
    @GetMapping("/{token}")
    public ResponseEntity<Map<String, Object>> getPatient(@PathVariable String token) {
        Map<String, Object> response = new HashMap<>();

        // Validate token for patient role
        if (!tokenService.validateToken(token, "patient")) {
            response.put("error", "Unauthorized: Invalid or expired token.");
            return new ResponseEntity<>(response, HttpStatus.UNAUTHORIZED);
        }

        // Fetch patient details
        return patientService.getPatientDetails(token);
    }

    // -------------------------------------------------
    // 4. Register / Create New Patient
    // -------------------------------------------------
    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> createPatient(@RequestBody Patient patient) {
        Map<String, String> response = new HashMap<>();

        // Check if patient already exists (by email)
        if (commonService.validatePatient(patient)) {
            response.put("error", "Patient already exists with this email.");
            return new ResponseEntity<>(response, HttpStatus.CONFLICT);
        }

        int result = patientService.createPatient(patient);
        if (result == 1) {
            response.put("message", "Patient registered successfully.");
            return new ResponseEntity<>(response, HttpStatus.CREATED);
        } else {
            response.put("error", "Failed to register patient. Please try again.");
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // -------------------------------------------------
    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(@RequestBody Login login) {
        return commonService.validatePatientLogin(login);
    }

    // -------------------------------------------------
    // 6. Get Patient Appointments (Authorized)
    // -------------------------------------------------
    @GetMapping("/appointments/{id}/{token}")
    public ResponseEntity<Map<String, Object>> getPatientAppointment(
            @PathVariable Long id,
            @PathVariable String token) {

        // Validate token for patient role
        if (!tokenService.validateToken(token, "patient")) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Unauthorized: Invalid or expired token.");
            return new ResponseEntity<>(errorResponse, HttpStatus.UNAUTHORIZED);
        }

        return patientService.getPatientAppointment(id, token);
    }

    // -------------------------------------------------
    // 7. Filter Patient Appointments (By condition / doctor)
    // -------------------------------------------------
    @GetMapping("/appointments/filter/{condition}/{name}/{id}/{token}")
    public ResponseEntity<Map<String, Object>> filterPatientAppointment(
            @PathVariable String condition,
            @PathVariable String name,
            @PathVariable Long id,
            @PathVariable String token) {

        // Validate token for patient role
        if (!tokenService.validateToken(token, "patient")) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Unauthorized: Invalid or expired token.");
            return new ResponseEntity<>(errorResponse, HttpStatus.UNAUTHORIZED);
        }

        // If both condition and name are provided
        if (name != null && !name.isEmpty() && condition != null && !condition.isEmpty()) {
            return patientService.filterByDoctorAndCondition(condition, name, id);
        }

        // If only doctor name provided
        if (name != null && !name.isEmpty()) {
            return patientService.filterByDoctor(name, id);
        }

        // If only condition provided
        if (condition != null && !condition.isEmpty()) {
            return patientService.filterByCondition(condition, id);
        }

        // Invalid input case
        Map<String, Object> response = new HashMap<>();
        response.put("error", "Please provide at least one valid filter (doctor name or condition).");
        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }
}



