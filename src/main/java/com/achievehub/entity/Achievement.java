package com.achievehub.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Achievement Entity - Represents a student achievement (award, certificate, project, etc.)
 * 
 * This class maps to the "achievements" table in the database.
 * Each achievement is linked to a student and optionally verified by a teacher.
 * 
 * Examples:
 * - Certificate in Science Olympiad
 * - First Prize in Dance Competition
 * - Project: "AI Chatbot Development"
 * - Sports Achievement: District Level Cricket
 */
@Entity
@Table(name = "achievements")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Achievement {

    /**
     * Primary key - auto-incremented ID
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Title of the achievement
     * Example: "First Prize in National Science Exhibition"
     */
    @Column(nullable = false, length = 200)
    private String title;

    /**
     * Detailed description of the achievement
     * Example: "Developed a solar-powered water purification system..."
     */
    @Column(columnDefinition = "TEXT")
    private String description;

    /**
     * Category of achievement
     * 
     * @Enumerated(EnumType.STRING): Store as readable string in database
     * Examples: ACADEMIC, SPORTS, CULTURAL, PROJECT, etc.
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private Category category;

    /**
     * Date when the achievement was earned
     * 
     * @Column(nullable = false): This field is required
     * LocalDate: Only date, no time (YYYY-MM-DD)
     */
    @Column(nullable = false)
    private LocalDate achievementDate;

    /**
     * Student who earned this achievement
     * 
     * @ManyToOne: Many achievements can belong to one student
     * @JoinColumn: Specifies foreign key column name (student_id)
     * fetch = FetchType.LAZY: Don't load student data until accessed (performance)
     * 
     * In database: This creates a foreign key student_id referencing users(id)
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    /**
     * Teacher who verified/approved this achievement (optional)
     * 
     * Some achievements might be self-reported and need teacher approval
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "verified_by")
    private User verifiedBy;

    /**
     * Achievement status
     * 
     * PENDING: Waiting for teacher verification
     * APPROVED: Verified and approved by teacher
     * REJECTED: Not approved by teacher
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private Status status = Status.PENDING;

    /**
     * Institution or organization that awarded this achievement
     * Example: "Indian Institute of Science", "District Sports Authority"
     */
    @Column(length = 200)
    private String awardingOrganization;

    /**
     * Level of achievement
     * Example: SCHOOL, DISTRICT, STATE, NATIONAL, INTERNATIONAL
     */
    @Enumerated(EnumType.STRING)
    @Column(length = 30)
    private Level level;

    /**
     * Position/Rank (if applicable)
     * Example: "First Prize", "Gold Medal", "Participant"
     */
    @Column(length = 50)
    private String position;

    /**
     * File attachment ID (certificate, photo, etc.)
     * 
     * Links to FileMetadata entity (one achievement can have one main file)
     * orphanRemoval = true: Delete file metadata if achievement is deleted
     */
    @OneToOne(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "file_id")
    private FileMetadata file;

    /**
     * Additional notes or comments
     */
    @Column(columnDefinition = "TEXT")
    private String notes;

    /**
     * Record creation timestamp (auto-set)
     */
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * Last update timestamp (auto-updated)
     */
    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    /**
     * Achievement Category Enum
     * Defines the type/category of achievement
     */
    public enum Category {
        ACADEMIC,        // Academic excellence, scholarships, subject awards
        SPORTS,          // Sports competitions, athletics, games
        CULTURAL,        // Dance, music, drama, art competitions
        TECHNICAL,       // Coding competitions, hackathons, tech projects
        SOCIAL,          // Social service, volunteering, community work
        LEADERSHIP,      // Student council, club president, team captain
        PROJECT,         // Research projects, science exhibitions
        COMPETITION,     // General competitions (quiz, debate, etc.)
        CERTIFICATION,   // Professional certifications, courses completed
        OTHER            // Other achievements not fitting above categories
    }

    /**
     * Achievement Status Enum
     * Tracks approval workflow
     */
    public enum Status {
        PENDING,   // Submitted, waiting for teacher verification
        APPROVED,  // Verified and approved by teacher
        REJECTED   // Not approved (invalid or insufficient proof)
    }

    /**
     * Achievement Level Enum
     * Indicates the scope/scale of achievement
     */
    public enum Level {
        SCHOOL,          // School-level achievement
        INTER_SCHOOL,    // Inter-school competition
        DISTRICT,        // District-level
        STATE,           // State-level
        NATIONAL,        // National-level
        INTERNATIONAL,   // International-level
        ONLINE           // Online competitions/certifications
    }

    /**
     * Helper method to check if achievement is approved
     */
    public boolean isApproved() {
        return this.status == Status.APPROVED;
    }

    /**
     * Helper method to check if achievement is pending
     */
    public boolean isPending() {
        return this.status == Status.PENDING;
    }
}
