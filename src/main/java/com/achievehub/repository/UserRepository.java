package com.achievehub.repository;

import com.achievehub.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * UserRepository - Data access layer for User entity
 * 
 * This interface provides database operations for User entity.
 * By extending JpaRepository, we get these methods FOR FREE:
 * - save(user): Insert or update user
 * - findById(id): Find user by ID
 * - findAll(): Get all users
 * - deleteById(id): Delete user by ID
 * - count(): Count total users
 * - existsById(id): Check if user exists
 * 
 * We can also define CUSTOM queries using method naming conventions.
 * Spring Data JPA automatically generates SQL from method names!
 * 
 * @Repository: Marks this as a repository component (Spring will create implementation)
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    /**
     * Find user by username
     * 
     * Method naming convention: findBy + FieldName
     * Generated SQL: SELECT * FROM users WHERE username = ?
     * 
     * @param username Username to search for
     * @return Optional<User> - empty if not found, User object if found
     * 
     * Why Optional?
     * - Avoids NullPointerException
     * - Forces explicit handling of "not found" case
     * 
     * Usage:
     *   Optional<User> user = userRepository.findByUsername("john");
     *   if (user.isPresent()) {
     *       User u = user.get();
     *   }
     */
    Optional<User> findByUsername(String username);

    /**
     * Find user by email
     * 
     * Generated SQL: SELECT * FROM users WHERE email = ?
     * 
     * @param email Email to search for
     * @return Optional<User>
     */
    Optional<User> findByEmail(String email);

    /**
     * Find user by username OR email
     * 
     * Method naming: findBy + Field1 + Or + Field2
     * Generated SQL: SELECT * FROM users WHERE username = ? OR email = ?
     * 
     * Useful for login (allow login with username OR email)
     * 
     * @param username Username to search
     * @param email Email to search
     * @return Optional<User>
     */
    Optional<User> findByUsernameOrEmail(String username, String email);

    /**
     * Check if username already exists
     * 
     * Method naming: existsBy + FieldName
     * Generated SQL: SELECT COUNT(*) > 0 FROM users WHERE username = ?
     * 
     * @param username Username to check
     * @return true if exists, false otherwise
     * 
     * Usage (for validation):
     *   if (userRepository.existsByUsername("john")) {
     *       throw new Exception("Username already taken!");
     *   }
     */
    Boolean existsByUsername(String username);

    /**
     * Check if email already exists
     * 
     * Generated SQL: SELECT COUNT(*) > 0 FROM users WHERE email = ?
     * 
     * @param email Email to check
     * @return true if exists, false otherwise
     */
    Boolean existsByEmail(String email);

    /**
     * Find all users with a specific role
     * 
     * Method naming: findAllBy + FieldName
     * Generated SQL: SELECT * FROM users WHERE role = ?
     * 
     * @param role User role (STUDENT, TEACHER, ADMIN)
     * @return List of users with that role
     * 
     * Usage:
     *   List<User> students = userRepository.findAllByRole(User.Role.STUDENT);
     */
    List<User> findAllByRole(User.Role role);

    /**
     * Find active users with a specific role
     * 
     * Method naming: findAllBy + Field1 + And + Field2
     * Generated SQL: SELECT * FROM users WHERE role = ? AND active = ?
     * 
     * @param role User role
     * @param active Active status (true/false)
     * @return List of active users with that role
     * 
     * Usage:
     *   List<User> activeStudents = userRepository.findAllByRoleAndActive(User.Role.STUDENT, true);
     */
    List<User> findAllByRoleAndActive(User.Role role, Boolean active);

    /**
     * Find users by full name containing a keyword (case-insensitive search)
     * 
     * Method naming: findBy + FieldName + Containing + IgnoreCase
     * Generated SQL: SELECT * FROM users WHERE LOWER(full_name) LIKE LOWER(CONCAT('%', ?, '%'))
     * 
     * @param name Keyword to search in full name
     * @return List of users whose name contains the keyword
     * 
     * Usage:
     *   List<User> results = userRepository.findByFullNameContainingIgnoreCase("john");
     *   // Matches: "John Doe", "JOHN SMITH", "johnny" etc.
     */
    List<User> findByFullNameContainingIgnoreCase(String name);

    // Advanced queries can be written using @Query annotation:
    // 
    // @Query("SELECT u FROM User u WHERE u.role = :role AND u.createdAt >= :startDate")
    // List<User> findUsersByRoleAndCreatedAfter(@Param("role") User.Role role, 
    //                                             @Param("startDate") LocalDateTime startDate);
    //
    // Native SQL queries:
    // @Query(value = "SELECT * FROM users WHERE role = ?1 LIMIT ?2", nativeQuery = true)
    // List<User> findTopUsersByRole(String role, int limit);
}
