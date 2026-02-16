package com.achievehub.repository;

import com.achievehub.entity.FileMetadata;
import com.achievehub.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * FileMetadataRepository - Data access layer for FileMetadata entity
 * 
 * Provides database operations for managing file metadata.
 */
@Repository
public interface FileMetadataRepository extends JpaRepository<FileMetadata, Long> {

    /**
     * Find file metadata by stored filename
     * 
     * Generated SQL: SELECT * FROM file_metadata WHERE stored_file_name = ?
     * 
     * @param storedFileName Unique filename stored on disk/S3
     * @return Optional<FileMetadata>
     * 
     * Usage (for file download):
     *   Optional<FileMetadata> file = fileMetadataRepository.findByStoredFileName("20250316_abc123_cert.pdf");
     *   if (file.isPresent()) {
     *       // Load file from disk/S3 using file.getFilePath()
     *   }
     */
    Optional<FileMetadata> findByStoredFileName(String storedFileName);

    /**
     * Find all files uploaded by a specific user
     * 
     * Generated SQL: SELECT * FROM file_metadata WHERE uploaded_by = ?
     * 
     * @param uploadedBy User who uploaded the files
     * @return List of file metadata
     * 
     * Usage (show user's uploaded files):
     *   List<FileMetadata> myFiles = fileMetadataRepository.findByUploadedBy(currentUser);
     */
    List<FileMetadata> findByUploadedBy(User uploadedBy);

    /**
     * Find files by uploader ID
     * 
     * Alternative to findByUploadedBy() - uses ID directly
     */
    List<FileMetadata> findByUploadedById(Long uploaderId);

    /**
     * Find files by content type
     * 
     * Generated SQL: SELECT * FROM file_metadata WHERE content_type = ?
     * 
     * @param contentType MIME type (e.g., "image/jpeg", "application/pdf")
     * @return List of files with that content type
     * 
     * Usage (find all PDFs):
     *   List<FileMetadata> pdfs = fileMetadataRepository.findByContentType("application/pdf");
     */
    List<FileMetadata> findByContentType(String contentType);

    /**
     * Find files by content type starting with prefix
     * 
     * Method naming: findBy + FieldName + StartingWith
     * Generated SQL: SELECT * FROM file_metadata WHERE content_type LIKE 'prefix%'
     * 
     * @param prefix Content type prefix
     * @return List of matching files
     * 
     * Usage (find all images):
     *   List<FileMetadata> images = fileMetadataRepository.findByContentTypeStartingWith("image/");
     *   // Matches: image/jpeg, image/png, image/gif, etc.
     */
    List<FileMetadata> findByContentTypeStartingWith(String prefix);

    /**
     * Find files by storage type
     * 
     * Generated SQL: SELECT * FROM file_metadata WHERE storage_type = ?
     * 
     * @param storageType Storage type (LOCAL or S3)
     * @return List of files in that storage
     * 
     * Usage (find all S3 files for migration):
     *   List<FileMetadata> s3Files = fileMetadataRepository.findByStorageType(FileMetadata.StorageType.S3);
     */
    List<FileMetadata> findByStorageType(FileMetadata.StorageType storageType);

    /**
     * Find public files
     * 
     * Generated SQL: SELECT * FROM file_metadata WHERE is_public = true
     * 
     * @return List of publicly accessible files
     */
    List<FileMetadata> findByIsPublicTrue();

    /**
     * Find private files (non-public)
     * 
     * Generated SQL: SELECT * FROM file_metadata WHERE is_public = false
     */
    List<FileMetadata> findByIsPublicFalse();

    /**
     * Find files by original filename containing keyword
     * 
     * Generated SQL: SELECT * FROM file_metadata WHERE LOWER(file_name) LIKE LOWER('%keyword%')
     * 
     * @param keyword Keyword to search
     * @return List of matching files
     * 
     * Usage (search for certificate files):
     *   List<FileMetadata> certs = fileMetadataRepository.findByFileNameContainingIgnoreCase("certificate");
     */
    List<FileMetadata> findByFileNameContainingIgnoreCase(String keyword);

    /**
     * Count files uploaded by a user
     * 
     * Generated SQL: SELECT COUNT(*) FROM file_metadata WHERE uploaded_by = ?
     * 
     * @param uploaderId User ID
     * @return Count of files
     * 
     * Usage (check user quota):
     *   long fileCount = fileMetadataRepository.countByUploadedById(userId);
     *   if (fileCount >= MAX_FILES_PER_USER) {
     *       throw new Exception("File limit exceeded");
     *   }
     */
    Long countByUploadedById(Long uploaderId);

    /**
     * Check if a stored filename exists
     * 
     * Generated SQL: SELECT COUNT(*) > 0 FROM file_metadata WHERE stored_file_name = ?
     * 
     * @param storedFileName Stored filename to check
     * @return true if exists
     * 
     * Usage (prevent filename collisions):
     *   String uniqueName = generateUniqueFilename();
     *   while (fileMetadataRepository.existsByStoredFileName(uniqueName)) {
     *       uniqueName = generateUniqueFilename(); // Try another name
     *   }
     */
    Boolean existsByStoredFileName(String storedFileName);

    /**
     * Find recent files uploaded by a user
     * 
     * Method naming: findTop[N]By + FieldName + OrderBy + Field + Desc
     * Generated SQL: SELECT * FROM file_metadata WHERE uploaded_by = ? ORDER BY uploaded_at DESC LIMIT 10
     * 
     * @param uploaderId User ID
     * @return List of 10 most recent files by that user
     */
    List<FileMetadata> findTop10ByUploadedByIdOrderByUploadedAtDesc(Long uploaderId);
}
