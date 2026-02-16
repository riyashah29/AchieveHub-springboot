package com.achievehub.service;

import com.achievehub.entity.FileMetadata;
import com.achievehub.entity.User;
import com.achievehub.repository.FileMetadataRepository;
import com.achievehub.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

/**
 * FileStorageService
 * 
 * Handles file upload/download/delete operations for achievement certificates, photos, etc.
 * Files are stored in local filesystem (can be switched to AWS S3 later)
 * 
 * Features:
 * - Save files to local storage with unique names
 * - Track file metadata in database
 * - Validate file types and sizes
 * - Delete files when achievements are deleted
 */
@Service
@RequiredArgsConstructor
public class FileStorageService {

    private final FileMetadataRepository fileMetadataRepository;
    private final UserRepository userRepository;

    /**
     * Upload directory path from application.properties
     * Default: "uploads" folder in project root
     */
    @Value("${app.storage.local.upload-dir:uploads}")
    private String uploadDir;

    /**
     * Storage type from application.properties
     * Values: "local" or "s3"
     */
    @Value("${app.storage.type:local}")
    private String storageType;

    /**
     * Store uploaded file to local filesystem
     * 
     * Steps:
     * 1. Validate file (not empty, valid extension)
     * 2. Generate unique filename (UUID + original extension)
     * 3. Create upload directory if doesn't exist
     * 4. Copy file to upload directory
     * 5. Save metadata to database
     * 
     * @param file Uploaded file (from multipart form data)
     * @param username Username of the user uploading the file
     * @return FileMetadata entity with file info
     * @throws IOException if file save fails
     */
    public FileMetadata storeFile(MultipartFile file, String username) throws IOException {
        // Validate file
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Cannot upload empty file");
        }

        // Get original filename and clean it
        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename());
        
        // Validate filename (security check - prevent directory traversal attacks)
        if (originalFilename.contains("..")) {
            throw new IllegalArgumentException("Invalid file path: " + originalFilename);
        }

        // Get file extension
        String extension = "";
        int lastDot = originalFilename.lastIndexOf('.');
        if (lastDot > 0) {
            extension = originalFilename.substring(lastDot); // includes the dot
        }

        // Validate file type (allow common document/image formats)
        if (!isValidFileType(extension)) {
            throw new IllegalArgumentException(
                "Invalid file type. Allowed: PDF, JPG, PNG, JPEG, DOC, DOCX"
            );
        }

        // Generate unique filename: UUID + extension
        // Example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890.pdf"
        String storedFilename = UUID.randomUUID().toString() + extension;

        // Create upload directory if it doesn't exist
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        // Full path where file will be stored
        Path targetLocation = uploadPath.resolve(storedFilename);

        // Copy file to target location
        // REPLACE_EXISTING: Overwrite if file exists (shouldn't happen with UUID)
        Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

        // Get user who uploaded the file
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        // Create and save file metadata to database
        FileMetadata metadata = FileMetadata.builder()
                .fileName(originalFilename)
                .storedFileName(storedFilename)
                .filePath(targetLocation.toString())
                .contentType(file.getContentType())
                .fileSize(file.getSize())
                .storageType(FileMetadata.StorageType.LOCAL)
                .uploadedBy(user)
                .build();

        return fileMetadataRepository.save(metadata);
    }

    /**
     * Get file by ID
     * 
     * @param fileId File metadata ID
     * @return FileMetadata entity
     * @throws RuntimeException if file not found
     */
    public FileMetadata getFile(Long fileId) {
        return fileMetadataRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File not found with id: " + fileId));
    }

    /**
     * Load file content as byte array for download
     * 
     * @param fileId File metadata ID
     * @return File content as bytes
     * @throws IOException if file read fails
     */
    public byte[] loadFileAsBytes(Long fileId) throws IOException {
        FileMetadata metadata = getFile(fileId);
        Path filePath = Paths.get(metadata.getFilePath());
        
        if (!Files.exists(filePath)) {
            throw new IOException("File not found on disk: " + metadata.getFileName());
        }
        
        return Files.readAllBytes(filePath);
    }

    /**
     * Delete file from filesystem and database
     * 
     * @param fileId File metadata ID
     * @throws IOException if file deletion fails
     */
    public void deleteFile(Long fileId) throws IOException {
        FileMetadata metadata = getFile(fileId);
        Path filePath = Paths.get(metadata.getFilePath());
        
        // Delete physical file
        if (Files.exists(filePath)) {
            Files.delete(filePath);
        }
        
        // Delete metadata from database
        fileMetadataRepository.delete(metadata);
    }

    /**
     * Validate file extension
     * 
     * Allowed file types:
     * - Documents: PDF, DOC, DOCX
     * - Images: JPG, JPEG, PNG
     * 
     * @param extension File extension (with dot, e.g., ".pdf")
     * @return true if valid, false otherwise
     */
    private boolean isValidFileType(String extension) {
        String ext = extension.toLowerCase();
        return ext.equals(".pdf") ||
               ext.equals(".jpg") ||
               ext.equals(".jpeg") ||
               ext.equals(".png") ||
               ext.equals(".doc") ||
               ext.equals(".docx");
    }

    /**
     * Get file metadata without loading file content
     * Useful for displaying file info in UI
     * 
     * @param fileId File metadata ID
     * @return FileMetadata entity
     */
    public FileMetadata getFileMetadata(Long fileId) {
        return fileMetadataRepository.findById(fileId)
                .orElseThrow(() -> new RuntimeException("File metadata not found with id: " + fileId));
    }
}
