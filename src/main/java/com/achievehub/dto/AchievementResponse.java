package com.achievehub.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * DTO for achievement response (don't expose entity directly)
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AchievementResponse {
    private Long id;
    private String title;
    private String description;
    private String category;
    private LocalDate achievementDate;
    private String studentName;
    private Long studentId;
    private String username;  // Added for student username
    private String verifiedByName;
    private String status;
    private String awardingOrganization;
    private String level;
    private String position;
    private String notes;  // Added notes field
    private Long fileId;
    private String fileName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
