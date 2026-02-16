package com.achievehub.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * FileMetadata Entity - Stores metadata about uploaded files
 * 
 * This class tracks information about files uploaded to the system.
 * The actual file content is stored in:
 * - Local filesystem (development): uploads/ directory
 * - AWS S3 (production): Cloud storage bucket
 * 
 * This entity stores metadata ONLY:
 * - File name, size, type
 * - Storage location/path
 * - Upload timestamp
 * - Who uploaded it
 * 
 * Separating metadata from file content allows:
 * - Fast database queries without loading large files
 * - Flexibility to change storage backend (local → S3)
 * - Better security and access control
 */
@Entity
@Table(name = "file_metadata")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FileMetadata {

    /**
     * Primary key - auto-incremented ID
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Original filename as uploaded by user
     * Example: "certificate.pdf", "award_photo.jpg"
     */
    @Column(nullable = false, length = 255)
    private String fileName;

    /**
     * Unique filename stored on disk/S3
     * 
     * Why unique? Prevents filename collisions
     * Format: [timestamp]_[uuid]_[originalName]
     * Example: "20250316_a1b2c3d4_certificate.pdf"
     */
    @Column(nullable = false, unique = true, length = 255)
    private String storedFileName;

    /**
     * File path in local storage OR S3 key
     * 
     * Local example: "uploads/2025/03/20250316_a1b2c3d4_certificate.pdf"
     * S3 example: "achievements/2025/03/20250316_a1b2c3d4_certificate.pdf"
     */
    @Column(nullable = false, length = 500)
    private String filePath;

    /**
     * MIME type / Content type
     * 
     * Examples:
     * - "image/jpeg" for JPG images
     * - "image/png" for PNG images
     * - "application/pdf" for PDF files
     * - "application/msword" for DOC files
     * 
     * Used for:
     * - Setting correct Content-Type header when downloading
     * - File type validation
     * - Browser display decisions
     */
    @Column(nullable = false, length = 100)
    private String contentType;

    /**
     * File size in bytes
     * 
     * Examples:
     * - 1024 bytes = 1 KB
     * - 1048576 bytes = 1 MB
     * - 10485760 bytes = 10 MB
     * 
     * Used for:
     * - Display to user ("2.5 MB")
     * - Validation (reject files > 10 MB)
     * - Storage quota tracking
     */
    @Column(nullable = false)
    private Long fileSize;

    /**
     * Storage location type
     * 
     * LOCAL: Stored in local filesystem (uploads/ directory)
     * S3: Stored in Amazon S3 bucket
     * 
     * Allows hybrid storage: some files local, some in S3
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StorageType storageType;

    /**
     * S3 bucket name (only if storageType = S3)
     * Example: "achievehub-files-prod"
     */
    @Column(length = 100)
    private String s3BucketName;

    /**
     * S3 region (only if storageType = S3)
     * Example: "us-east-1", "ap-south-1"
     */
    @Column(length = 50)
    private String s3Region;

    /**
     * User who uploaded this file
     * 
     * @ManyToOne: Many files can be uploaded by one user
     * FetchType.LAZY: Don't load user data until accessed (performance)
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "uploaded_by", nullable = false)
    private User uploadedBy;

    /**
     * Upload timestamp (auto-set on creation)
     */
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime uploadedAt;

    /**
     * File description or purpose (optional)
     * Example: "Certificate for Science Olympiad 2025"
     */
    @Column(columnDefinition = "TEXT")
    private String description;

    /**
     * Whether file is publicly accessible
     * 
     * true: Anyone with link can access
     * false: Only authenticated users with permission can access
     */
    @Column(nullable = false)
    @Builder.Default
    private Boolean isPublic = false;

    /**
     * Storage Type Enum
     */
    public enum StorageType {
        LOCAL,  // Stored in local filesystem (development/testing)
        S3      // Stored in AWS S3 (production)
    }

    /**
     * Helper method to get file extension
     * 
     * @return File extension (e.g., "pdf", "jpg", "png")
     */
    public String getFileExtension() {
        if (fileName == null || !fileName.contains(".")) {
            return "";
        }
        return fileName.substring(fileName.lastIndexOf(".") + 1).toLowerCase();
    }

    /**
     * Helper method to check if file is an image
     * 
     * @return true if contentType starts with "image/"
     */
    public boolean isImage() {
        return contentType != null && contentType.startsWith("image/");
    }

    /**
     * Helper method to check if file is a PDF
     * 
     * @return true if contentType is "application/pdf"
     */
    public boolean isPdf() {
        return "application/pdf".equals(contentType);
    }

    /**
     * Helper method to get human-readable file size
     * 
     * @return File size as string (e.g., "2.5 MB", "150 KB")
     */
    public String getFormattedFileSize() {
        if (fileSize == null) return "0 B";
        
        long bytes = fileSize;
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return String.format("%.2f KB", bytes / 1024.0);
        if (bytes < 1024 * 1024 * 1024) return String.format("%.2f MB", bytes / (1024.0 * 1024.0));
        return String.format("%.2f GB", bytes / (1024.0 * 1024.0 * 1024.0));
    }
}
