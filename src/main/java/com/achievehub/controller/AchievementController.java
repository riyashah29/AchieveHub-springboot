package com.achievehub.controller;

import com.achievehub.dto.AchievementRequest;
import com.achievehub.dto.AchievementResponse;
import com.achievehub.service.AchievementService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.Valid;
import java.io.IOException;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * AchievementController
 * 
 * REST API endpoints for managing achievements:
 * - POST /api/achievements - Create new achievement
 * - GET /api/achievements - Get all achievements (teachers/admins)
 * - GET /api/achievements/{id} - Get achievement by ID
 * - GET /api/achievements/my - Get current user's achievements
 * - PUT /api/achievements/{id} - Update achievement
 * - DELETE /api/achievements/{id} - Delete achievement
 * - GET /api/achievements/search - Search achievements with various filters
 * 
 * Authentication required for all endpoints (JWT token in Authorization header)
 * 
 * @RestController combines @Controller + @ResponseBody (returns JSON by default)
 * @RequestMapping sets base path for all endpoints in this controller
 * @RequiredArgsConstructor generates constructor for dependency injection
 */
@RestController
@RequestMapping("/api/achievements")
@RequiredArgsConstructor
public class AchievementController {

    // Injected via constructor
    private final AchievementService achievementService;

    /**
     * Create a new achievement
     * 
     * POST /api/achievements
     * Body: AchievementRequest JSON
     * Headers: Authorization: Bearer <JWT_TOKEN>
     * 
     * Any authenticated user can create achievements
     * The achievement is automatically associated with the logged-in user
     * 
     * @param request Achievement details
     * @param authentication Spring Security authentication object (auto-injected)
     * @return Created achievement with HTTP 201 status
     */
    @PostMapping
    public ResponseEntity<AchievementResponse> createAchievement(
            @Valid @RequestBody AchievementRequest request,
            Authentication authentication) {
        
        // Get username from JWT token (authentication.getName() returns the username)
        String username = authentication.getName();
        
        // Create achievement
        AchievementResponse response = achievementService.createAchievement(request, username);
        
        // Return 201 Created status
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /**
     * Get all achievements
     * 
     * GET /api/achievements
     * Headers: Authorization: Bearer <JWT_TOKEN>
     * 
     * Only TEACHER and ADMIN roles can access this
     * Students can only see their own achievements via /api/achievements/my
     * 
     * @return List of all achievements in the system
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<List<AchievementResponse>> getAllAchievements() {
        List<AchievementResponse> achievements = achievementService.getAllAchievements();
        return ResponseEntity.ok(achievements);
    }

    /**
     * Get achievement by ID
     * 
     * GET /api/achievements/{id}
     * Headers: Authorization: Bearer <JWT_TOKEN>
     * 
     * @param id Achievement ID (from URL path)
     * @return Achievement details
     */
    @GetMapping("/{id}")
    public ResponseEntity<AchievementResponse> getAchievementById(@PathVariable Long id) {
        AchievementResponse achievement = achievementService.getAchievementById(id);
        return ResponseEntity.ok(achievement);
    }

    /**
     * Get current user's achievements
     * 
     * GET /api/achievements/my
     * Headers: Authorization: Bearer <JWT_TOKEN>
     * 
     * Students use this to view their own achievements
     * 
     * @param authentication Auto-injected by Spring Security
     * @return List of achievements belonging to the logged-in user
     */
    @GetMapping("/my")
    public ResponseEntity<List<AchievementResponse>> getMyAchievements(Authentication authentication) {
        String username = authentication.getName();
        List<AchievementResponse> achievements = achievementService.getAchievementsByUsername(username);
        return ResponseEntity.ok(achievements);
    }

    /**
     * Get achievements for a specific student (by username)
     * 
     * GET /api/achievements/user/{username}
     * Headers: Authorization: Bearer <JWT_TOKEN>
     * 
     * Only TEACHER and ADMIN can view other users' achievements
     * 
     * @param username Student username
     * @return List of achievements for that student
     */
    @GetMapping("/user/{username}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<List<AchievementResponse>> getAchievementsByUsername(@PathVariable String username) {
        List<AchievementResponse> achievements = achievementService.getAchievementsByUsername(username);
        return ResponseEntity.ok(achievements);
    }

    /**
     * Update an achievement
     * 
     * PUT /api/achievements/{id}
     * Body: AchievementRequest JSON
     * Headers: Authorization: Bearer <JWT_TOKEN>
     * 
     * Users can only update their own achievements
     * Service layer handles authorization check
     * 
     * @param id Achievement ID to update
     * @param request Updated achievement data
     * @param authentication Current user
     * @return Updated achievement
     */
    @PutMapping("/{id}")
    public ResponseEntity<AchievementResponse> updateAchievement(
            @PathVariable Long id,
            @Valid @RequestBody AchievementRequest request,
            Authentication authentication) {
        
        String username = authentication.getName();
        AchievementResponse updated = achievementService.updateAchievement(id, request, username);
        return ResponseEntity.ok(updated);
    }

    /**
     * Delete an achievement
     * 
     * DELETE /api/achievements/{id}
     * Headers: Authorization: Bearer <JWT_TOKEN>
     * 
     * Users can only delete their own achievements
     * 
     * @param id Achievement ID to delete
     * @param authentication Current user
     * @return 200 OK with success message
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteAchievement(
            @PathVariable Long id,
            Authentication authentication) {
        
        String username = authentication.getName();
        achievementService.deleteAchievement(id, username);
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Achievement deleted successfully");
        return ResponseEntity.ok(response);
    }

    /**
     * Search achievements by category
     * 
     * GET /api/achievements/search/category?category=SPORTS
     * Headers: Authorization: Bearer <JWT_TOKEN>
     * 
     * Only TEACHER and ADMIN roles
     * 
     * @param category Achievement category (ACADEMIC, SPORTS, CULTURAL, etc.)
     * @return List of matching achievements
     */
    @GetMapping("/search/category")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<List<AchievementResponse>> searchByCategory(@RequestParam String category) {
        List<AchievementResponse> achievements = achievementService.searchByCategory(category);
        return ResponseEntity.ok(achievements);
    }

    /**
     * Search achievements by date range
     * 
     * GET /api/achievements/search/date?startDate=2025-03-01&endDate=2025-03-31
     * Headers: Authorization: Bearer <JWT_TOKEN>
     * 
     * Used for queries like: "List students who won something in March 2025"
     * Only TEACHER and ADMIN roles
     * 
     * @param startDate Start date (format: yyyy-MM-dd)
     * @param endDate End date (format: yyyy-MM-dd)
     * @return List of achievements in that date range
     */
    @GetMapping("/search/date")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<List<AchievementResponse>> searchByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        
        List<AchievementResponse> achievements = achievementService.searchByDateRange(startDate, endDate);
        return ResponseEntity.ok(achievements);
    }

    /**
     * Search achievements by keyword
     * 
     * GET /api/achievements/search/keyword?keyword=dance
     * Headers: Authorization: Bearer <JWT_TOKEN>
     * 
     * Searches in title and description
     * Used for queries like: "List students who won a dance competition"
     * Only TEACHER and ADMIN roles
     * 
     * @param keyword Search term
     * @return List of matching achievements
     */
    @GetMapping("/search/keyword")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<List<AchievementResponse>> searchByKeyword(@RequestParam String keyword) {
        List<AchievementResponse> achievements = achievementService.searchByKeyword(keyword);
        return ResponseEntity.ok(achievements);
    }

    /**
     * Get students with no achievements
     * 
     * GET /api/achievements/search/no-achievements
     * Headers: Authorization: Bearer <JWT_TOKEN>
     * 
     * Used for queries like: "List students who won nothing"
     * Only TEACHER and ADMIN roles
     * 
     * @return List of usernames of students with zero achievements
     */
    @GetMapping("/search/no-achievements")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<List<String>> getStudentsWithNoAchievements() {
        List<String> students = achievementService.getStudentsWithNoAchievements();
        return ResponseEntity.ok(students);
    }

    /**
     * Attach file to achievement
     * 
     * POST /api/achievements/{id}/file
     * Content-Type: multipart/form-data
     * Headers: Authorization: Bearer <JWT_TOKEN>
     * Form field: file
     * 
     * Upload a certificate, photo, or document and attach to achievement
     * 
     * @param id Achievement ID
     * @param file Uploaded file
     * @param authentication Current user
     * @return Updated achievement with file info
     */
    @PostMapping("/{id}/file")
    public ResponseEntity<?> attachFile(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {
        try {
            String username = authentication.getName();
            AchievementResponse response = achievementService.attachFile(id, file, username);
            return ResponseEntity.ok(response);
        } catch (IOException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "File upload failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    /**
     * Remove file from achievement
     * 
     * DELETE /api/achievements/{id}/file
     * Headers: Authorization: Bearer <JWT_TOKEN>
     * 
     * Detach and delete the file attached to achievement
     * 
     * @param id Achievement ID
     * @param authentication Current user
     * @return Success message
     */
    @DeleteMapping("/{id}/file")
    public ResponseEntity<Map<String, String>> detachFile(
            @PathVariable Long id,
            Authentication authentication) {
        try {
            String username = authentication.getName();
            achievementService.detachFile(id, username);
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "File removed from achievement successfully");
            return ResponseEntity.ok(response);
        } catch (IOException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "File deletion failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }
}
