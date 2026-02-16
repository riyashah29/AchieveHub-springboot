package com.achievehub.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * User Entity - Represents a user in the system (Student, Teacher, or Admin)
 * 
 * This class maps to the "users" table in the database.
 * Each instance represents one row in the table.
 * 
 * Annotations explained:
 * - @Entity: Marks this as a JPA entity (database table)
 * - @Table: Specifies table name and constraints
 * - @Data: Lombok - generates getters, setters, toString, equals, hashCode
 * - @Builder: Lombok - creates a builder pattern for object creation
 * - @NoArgsConstructor: Lombok - creates empty constructor (required by JPA)
 * - @AllArgsConstructor: Lombok - creates constructor with all fields
 */
@Entity
@Table(name = "users", 
       uniqueConstraints = {
           @UniqueConstraint(columnNames = "email"),
           @UniqueConstraint(columnNames = "username")
       })
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    /**
     * Primary key - auto-incremented ID
     * 
     * @Id: Marks this field as the primary key
     * @GeneratedValue: Auto-generate value using database sequence
     * GenerationType.IDENTITY: Use database auto-increment (PostgreSQL SERIAL)
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Username - unique identifier for login
     * 
     * @Column: Specifies column properties
     * - nullable = false: NOT NULL constraint
     * - unique = true: UNIQUE constraint
     * - length: VARCHAR length
     */
    @Column(nullable = false, unique = true, length = 50)
    private String username;

    /**
     * Email - unique email address
     */
    @Column(nullable = false, unique = true, length = 100)
    private String email;

    /**
     * Password - stored as BCrypt hash (never plain text!)
     * 
     * BCrypt hash is 60 characters long
     * Example: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
     */
    @Column(nullable = false, length = 100)
    private String password;

    /**
     * Full name of the user
     */
    @Column(nullable = false, length = 100)
    private String fullName;

    /**
     * User role - defines permissions
     * 
     * @Enumerated: Store enum as string in database
     * EnumType.STRING: Store "STUDENT", "TEACHER", "ADMIN" (readable)
     * Alternative: EnumType.ORDINAL stores 0, 1, 2 (not recommended - breaks if enum order changes)
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Role role;

    /**
     * Phone number (optional)
     */
    @Column(length = 15)
    private String phoneNumber;

    /**
     * Class/Grade (for students) or Department (for teachers)
     */
    @Column(length = 50)
    private String classOrDepartment;

    /**
     * Account status - active or inactive
     */
    @Column(nullable = false)
    @Builder.Default
    private Boolean active = true;

    /**
     * Account creation timestamp
     * 
     * @CreationTimestamp: Automatically set when entity is first saved
     * - Uses database current timestamp
     * - Cannot be manually set
     */
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    /**
     * Last update timestamp
     * 
     * @UpdateTimestamp: Automatically updated on every save
     */
    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    /**
     * Role enum - defines user types in the system
     * 
     * STUDENT: Can create achievements, upload files, view own data
     * TEACHER: Can create achievements, run queries, view all student data
     * ADMIN: Full access to all features and user management
     */
    public enum Role {
        STUDENT,
        TEACHER,
        ADMIN
    }

    /**
     * Helper method to check if user is a teacher or admin
     * Useful for authorization checks
     */
    public boolean isTeacherOrAdmin() {
        return role == Role.TEACHER || role == Role.ADMIN;
    }

    /**
     * Helper method to check if user is an admin
     */
    public boolean isAdmin() {
        return role == Role.ADMIN;
    }
}
