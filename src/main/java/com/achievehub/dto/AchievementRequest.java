package com.achievehub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

/**
 * DTO for creating/updating achievements
 */
@Data
public class AchievementRequest {
    
    @NotBlank(message = "Title is required")
    private String title;
    
    private String description;
    
    @NotBlank(message = "Category is required")
    private String category; // ACADEMIC, SPORTS, etc.
    
    @NotNull(message = "Achievement date is required")
    private LocalDate achievementDate;
    
    private Long studentId; // For teachers creating achievement for students
    
    private String awardingOrganization;
    
    private String level; // SCHOOL, DISTRICT, STATE, etc.
    
    private String position;
    
    private String notes;
}
