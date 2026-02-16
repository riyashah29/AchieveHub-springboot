package com.achievehub.controller;

import com.achievehub.entity.FileMetadata;
import com.achievehub.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.security.core.Authentication;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

/**
 * FileController
 * 
 * REST API endpoints for file upload/download/delete:
 * - POST /api/files/upload - Upload a file
 * - GET /api/files/{id} - Download file by ID
 * - GET /api/files/{id}/metadata - Get file info without downloading
 * - DELETE /api/files/{id} - Delete file
 * 
 * Authentication required for all endpoints
 * Files are typically attached to achievements (certificates, photos, etc.)
 */
@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileController {

    private final FileStorageService fileStorageService;

    /**
     * Upload a file
     * 
     * POST /api/files/upload
     * Content-Type: multipart/form-data
     * Headers: Authorization: Bearer <JWT_TOKEN>
     * Form field: file (the file to upload)
     * 
     * Any authenticated user can upload files
     * Typically used when creating/updating achievements
     * 
     * @param file Uploaded file (multipart/form-data)
     * @return File metadata (ID, filename, size, etc.)
     */
    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> uploadFile(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {
        try {
            // Get authenticated username
            String username = authentication.getName();
            
            // Store file and get metadata
            FileMetadata metadata = fileStorageService.storeFile(file, username);
            
            // Build response
            Map<String, Object> response = new HashMap<>();
            response.put("fileId", metadata.getId());
            response.put("fileName", metadata.getFileName());
            response.put("fileSize", metadata.getFileSize());
            response.put("fileType", metadata.getContentType());
            response.put("uploadedAt", metadata.getUploadedAt());
            response.put("message", "File uploaded successfully");
            
            return new ResponseEntity<>(response, HttpStatus.CREATED);
            
        } catch (IllegalArgumentException e) {
            // Invalid file (empty, wrong type, etc.)
            Map<String, Object> error = new HashMap<>();
            error.put("error", e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
            
        } catch (IOException e) {
            // File save failed
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Could not upload file: " + e.getMessage());
            return new ResponseEntity<>(error, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Download file by ID
     * 
     * GET /api/files/{id}
     * Headers: Authorization: Bearer <JWT_TOKEN>
     * 
     * Returns the file as downloadable content
     * Browser will prompt to save/open the file
     * 
     * @param id File metadata ID
     * @return File content with proper headers for download
     */
    @GetMapping("/{id}")
    public ResponseEntity<Resource> downloadFile(@PathVariable Long id) {
        try {
            // Get file metadata
            FileMetadata metadata = fileStorageService.getFile(id);
            
            // Load file content as bytes
            byte[] fileContent = fileStorageService.loadFileAsBytes(id);
            
            // Wrap bytes in Resource for Spring to handle
            ByteArrayResource resource = new ByteArrayResource(fileContent);
            
            // Set response headers for file download
            return ResponseEntity.ok()
                    // Content-Disposition: tells browser to download (not display)
                    // attachment; filename="..." sets the downloaded filename
                    .header(HttpHeaders.CONTENT_DISPOSITION, 
                            "attachment; filename=\"" + metadata.getFileName() + "\"")
                    // Set content type (PDF, image, etc.)
                    .contentType(MediaType.parseMediaType(metadata.getContentType()))
                    // Set content length for download progress
                    .contentLength(metadata.getFileSize())
                    .body(resource);
                    
        } catch (RuntimeException e) {
            // File not found
            return ResponseEntity.notFound().build();
            
        } catch (IOException e) {
            // File read failed
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Get file metadata (info) without downloading file
     * 
     * GET /api/files/{id}/metadata
     * Headers: Authorization: Bearer <JWT_TOKEN>
     * 
     * Useful for displaying file info in UI without loading the whole file
     * 
     * @param id File metadata ID
     * @return File information (name, size, type, etc.)
     */
    @GetMapping("/{id}/metadata")
    public ResponseEntity<Map<String, Object>> getFileMetadata(@PathVariable Long id) {
        try {
            FileMetadata metadata = fileStorageService.getFileMetadata(id);
            
            Map<String, Object> response = new HashMap<>();
            response.put("fileId", metadata.getId());
            response.put("fileName", metadata.getFileName());
            response.put("fileSize", metadata.getFileSize());
            response.put("fileType", metadata.getContentType());
            response.put("uploadedAt", metadata.getUploadedAt());
            
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Delete file
     * 
     * DELETE /api/files/{id}
     * Headers: Authorization: Bearer <JWT_TOKEN>
     * 
     * Only TEACHER and ADMIN can delete files directly
     * (Students can delete via achievement deletion)
     * 
     * @param id File metadata ID
     * @return Success message
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<Map<String, String>> deleteFile(@PathVariable Long id) {
        try {
            fileStorageService.deleteFile(id);
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "File deleted successfully");
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            // File not found
            Map<String, String> error = new HashMap<>();
            error.put("error", "File not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
            
        } catch (IOException e) {
            // File deletion failed
            Map<String, String> error = new HashMap<>();
            error.put("error", "Could not delete file: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
}
