package com.achievehub.service;

import com.achievehub.dto.AchievementRequest;
import com.achievehub.dto.AchievementResponse;
import com.achievehub.entity.Achievement;
import com.achievehub.entity.FileMetadata;
import com.achievehub.entity.User;
import com.achievehub.repository.AchievementRepository;
import com.achievehub.repository.FileMetadataRepository;
import com.achievehub.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

/**
 * AchievementService
 * 
 * Business logic for managing achievements:
 * - Create, read, update, delete achievements
 * - Search achievements by various criteria
 * - Associate achievements with students
 * 
 * @Transactional ensures database operations are atomic
 * @RequiredArgsConstructor generates constructor for final fields (Lombok)
 */
@Service
@RequiredArgsConstructor
@Transactional
public class AchievementService {

    // Injected via constructor by Spring
    private final AchievementRepository achievementRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;
    private final FileMetadataRepository fileMetadataRepository;

    /**
     * Create a new achievement for a student
     * 
     * @param request Achievement details (title, description, category, etc.)
     * @param username Username of the student who earned the achievement
     * @return AchievementResponse with created achievement details
     * @throws RuntimeException if user not found
     */
    public AchievementResponse createAchievement(AchievementRequest request, String username) {
        // Find the user who owns this achievement
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        // Build achievement entity from request
        Achievement achievement = Achievement.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .category(Achievement.Category.valueOf(request.getCategory()))
                .level(request.getLevel() != null ? Achievement.Level.valueOf(request.getLevel()) : null)
                .achievementDate(request.getAchievementDate())
                .awardingOrganization(request.getAwardingOrganization())
                .position(request.getPosition())
                .notes(request.getNotes())
                .student(user)
                .build();

        // Save to database
        Achievement saved = achievementRepository.save(achievement);

        // Convert to response DTO and return
        return mapToResponse(saved);
    }

    /**
     * Get achievement by ID
     * 
     * @param id Achievement ID
     * @return AchievementResponse
     * @throws RuntimeException if achievement not found
     */
    public AchievementResponse getAchievementById(Long id) {
        Achievement achievement = achievementRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Achievement not found with id: " + id));
        return mapToResponse(achievement);
    }

    /**
     * Get all achievements in the system
     * Used by teachers/admins to view all student achievements
     * 
     * @return List of all achievements
     */
    public List<AchievementResponse> getAllAchievements() {
        return achievementRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get achievements for a specific student (by username)
     * Used by students to view their own achievements or teachers to view a student's profile
     * 
     * @param username Student username
     * @return List of achievements for that student
     */
    public List<AchievementResponse> getAchievementsByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));
        
        return achievementRepository.findByStudentOrderByAchievementDateDesc(user)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Update an existing achievement
     * 
     * @param id Achievement ID to update
     * @param request Updated achievement details
     * @param username Username of the person updating (for authorization check)
     * @return Updated AchievementResponse
     * @throws RuntimeException if achievement not found or unauthorized
     */
    public AchievementResponse updateAchievement(Long id, AchievementRequest request, String username) {
        // Find existing achievement
        Achievement achievement = achievementRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Achievement not found with id: " + id));

        // Authorization check: only the owner can update their achievement
        // (Teachers/admins would need additional role-based checks here)
        if (!achievement.getStudent().getUsername().equals(username)) {
            throw new RuntimeException("You can only update your own achievements");
        }

        // Update fields
        achievement.setTitle(request.getTitle());
        achievement.setDescription(request.getDescription());
        achievement.setCategory(Achievement.Category.valueOf(request.getCategory()));
        achievement.setLevel(request.getLevel() != null ? Achievement.Level.valueOf(request.getLevel()) : null);
        achievement.setAchievementDate(request.getAchievementDate());
        achievement.setAwardingOrganization(request.getAwardingOrganization());
        achievement.setPosition(request.getPosition());
        achievement.setNotes(request.getNotes());

        // Save updated achievement (JPA automatically updates in @Transactional context)
        Achievement updated = achievementRepository.save(achievement);

        return mapToResponse(updated);
    }

    /**
     * Delete an achievement
     * 
     * @param id Achievement ID to delete
     * @param username Username of the person deleting (for authorization check)
     * @throws RuntimeException if achievement not found or unauthorized
     */
    public void deleteAchievement(Long id, String username) {
        // Find achievement
        Achievement achievement = achievementRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Achievement not found with id: " + id));

        // Get the current user
        User currentUser = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Authorization check: owner can delete their achievement, teachers/admins can delete any
        boolean isOwner = achievement.getStudent().getUsername().equals(username);
        boolean isTeacherOrAdmin = currentUser.getRole() == User.Role.TEACHER || 
                                   currentUser.getRole() == User.Role.ADMIN;

        if (!isOwner && !isTeacherOrAdmin) {
            throw new RuntimeException("You can only delete your own achievements");
        }

        // Delete from database
        achievementRepository.delete(achievement);
    }

    /**
     * Search achievements by category
     * Used for queries like: "List all sports achievements"
     * 
     * @param category Achievement category (ACADEMIC, SPORTS, CULTURAL, etc.)
     * @return List of matching achievements
     */
    public List<AchievementResponse> searchByCategory(String category) {
        Achievement.Category categoryEnum = Achievement.Category.valueOf(category);
        return achievementRepository.findByCategory(categoryEnum)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Search achievements by date range
     * Used for queries like: "List students who won something in March 2025"
     * 
     * @param startDate Start of date range
     * @param endDate End of date range
     * @return List of achievements in that date range
     */
    public List<AchievementResponse> searchByDateRange(LocalDate startDate, LocalDate endDate) {
        return achievementRepository.findByAchievementDateBetween(startDate, endDate)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Search achievements by keyword (searches title and description)
     * Used for queries like: "List students who won a dance competition"
     * 
     * @param keyword Search term
     * @return List of matching achievements
     */
    public List<AchievementResponse> searchByKeyword(String keyword) {
        return achievementRepository.findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(keyword, keyword)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get students who have no achievements
     * Used for queries like: "List students who won nothing"
     * 
     * @return List of usernames of students with zero achievements
     */
    public List<String> getStudentsWithNoAchievements() {
        // Get all users with STUDENT role
        List<User> allStudents = userRepository.findAllByRole(User.Role.STUDENT);
        
        // Filter to find students with no achievements
        return allStudents.stream()
                .filter(student -> achievementRepository.findByStudent(student).isEmpty())
                .map(User::getUsername)
                .collect(Collectors.toList());
    }

    /**
     * Helper method to convert Achievement entity to AchievementResponse DTO
     * This separates internal data structure from API response
     * 
     * @param achievement Achievement entity
     * @return AchievementResponse DTO
     */
    private AchievementResponse mapToResponse(Achievement achievement) {
        return AchievementResponse.builder()
                .id(achievement.getId())
                .title(achievement.getTitle())
                .description(achievement.getDescription())
                .category(achievement.getCategory().name())
                .level(achievement.getLevel() != null ? achievement.getLevel().name() : null)
                .achievementDate(achievement.getAchievementDate())
                .awardingOrganization(achievement.getAwardingOrganization())
                .position(achievement.getPosition())
                .notes(achievement.getNotes())
                .username(achievement.getStudent().getUsername())
                .studentName(achievement.getStudent().getFullName())
                .status(achievement.getStatus().name())
                .fileId(achievement.getFile() != null ? achievement.getFile().getId() : null)
                .fileName(achievement.getFile() != null ? achievement.getFile().getFileName() : null)
                .createdAt(achievement.getCreatedAt())
                .build();
    }

    /**
     * Attach a file to an achievement
     * 
     * @param achievementId Achievement ID
     * @param file Uploaded file
     * @param username Username of the person attaching the file (for authorization)
     * @return Updated achievement
     * @throws IOException if file upload fails
     */
    public AchievementResponse attachFile(Long achievementId, MultipartFile file, String username) throws IOException {
        // Find achievement
        Achievement achievement = achievementRepository.findById(achievementId)
                .orElseThrow(() -> new RuntimeException("Achievement not found with id: " + achievementId));

        // Authorization check: only the owner can attach files
        if (!achievement.getStudent().getUsername().equals(username)) {
            throw new RuntimeException("You can only attach files to your own achievements");
        }

        // If achievement already has a file, delete the old one
        if (achievement.getFile() != null) {
            try {
                fileStorageService.deleteFile(achievement.getFile().getId());
            } catch (Exception e) {
                // Log error but continue - old file might not exist on disk
            }
        }

        // Store new file
        FileMetadata metadata = fileStorageService.storeFile(file, username);

        // Attach file to achievement
        achievement.setFile(metadata);
        Achievement updated = achievementRepository.save(achievement);

        return mapToResponse(updated);
    }

    /**
     * Remove file from achievement
     * 
     * @param achievementId Achievement ID
     * @param username Username of the person removing the file
     * @throws IOException if file deletion fails
     */
    public void detachFile(Long achievementId, String username) throws IOException {
        // Find achievement
        Achievement achievement = achievementRepository.findById(achievementId)
                .orElseThrow(() -> new RuntimeException("Achievement not found with id: " + achievementId));

        // Authorization check
        if (!achievement.getStudent().getUsername().equals(username)) {
            throw new RuntimeException("You can only detach files from your own achievements");
        }

        // Check if achievement has a file
        if (achievement.getFile() == null) {
            throw new RuntimeException("Achievement has no attached file");
        }

        // Delete file
        fileStorageService.deleteFile(achievement.getFile().getId());

        // Remove file reference from achievement
        achievement.setFile(null);
        achievementRepository.save(achievement);
    }
}
