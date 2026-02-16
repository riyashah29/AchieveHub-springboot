package com.achievehub.repository;

import com.achievehub.entity.Achievement;
import com.achievehub.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

/**
 * AchievementRepository - Data access layer for Achievement entity
 * 
 * Provides database operations for querying achievements.
 * Supports complex queries for teacher's natural language search.
 */
@Repository
public interface AchievementRepository extends JpaRepository<Achievement, Long> {

    /**
     * Find all achievements by a specific student
     * 
     * Generated SQL: SELECT * FROM achievements WHERE student_id = ?
     * 
     * @param student User object (student)
     * @return List of achievements by that student
     * 
     * Usage:
     *   User student = userRepository.findById(1L).get();
     *   List<Achievement> achievements = achievementRepository.findByStudent(student);
     */
    List<Achievement> findByStudent(User student);

    /**
     * Find achievements by student ID
     * 
     * Alternative to findByStudent() - uses ID directly instead of User object
     * Generated SQL: SELECT * FROM achievements WHERE student_id = ?
     * 
     * @param studentId Student's user ID
     * @return List of achievements
     */
    List<Achievement> findByStudentId(Long studentId);

    /**
     * Find achievements by category
     * 
     * Generated SQL: SELECT * FROM achievements WHERE category = ?
     * 
     * @param category Achievement category (ACADEMIC, SPORTS, etc.)
     * @return List of achievements in that category
     * 
     * Usage:
     *   List<Achievement> sports = achievementRepository.findByCategory(Achievement.Category.SPORTS);
     */
    List<Achievement> findByCategory(Achievement.Category category);

    /**
     * Find achievements by status
     * 
     * Generated SQL: SELECT * FROM achievements WHERE status = ?
     * 
     * @param status Achievement status (PENDING, APPROVED, REJECTED)
     * @return List of achievements with that status
     * 
     * Usage:
     *   List<Achievement> pending = achievementRepository.findByStatus(Achievement.Status.PENDING);
     */
    List<Achievement> findByStatus(Achievement.Status status);

    /**
     * Find achievements within a date range
     * 
     * Method naming: findBy + FieldName + Between
     * Generated SQL: SELECT * FROM achievements WHERE achievement_date BETWEEN ? AND ?
     * 
     * @param startDate Start date (inclusive)
     * @param endDate End date (inclusive)
     * @return List of achievements in that date range
     * 
     * Usage (find achievements in March 2025):
     *   LocalDate start = LocalDate.of(2025, 3, 1);
     *   LocalDate end = LocalDate.of(2025, 3, 31);
     *   List<Achievement> marchAchievements = achievementRepository.findByAchievementDateBetween(start, end);
     */
    List<Achievement> findByAchievementDateBetween(LocalDate startDate, LocalDate endDate);

    /**
     * Find achievements by category and date range
     * 
     * Combines category filter with date range
     * Generated SQL: SELECT * FROM achievements WHERE category = ? AND achievement_date BETWEEN ? AND ?
     * 
     * @param category Achievement category
     * @param startDate Start date
     * @param endDate End date
     * @return List of matching achievements
     * 
     * Usage (find all sports achievements in March 2025):
     *   LocalDate start = LocalDate.of(2025, 3, 1);
     *   LocalDate end = LocalDate.of(2025, 3, 31);
     *   List<Achievement> results = achievementRepository.findByCategoryAndAchievementDateBetween(
     *       Achievement.Category.SPORTS, start, end
     *   );
     */
    List<Achievement> findByCategoryAndAchievementDateBetween(
            Achievement.Category category, 
            LocalDate startDate, 
            LocalDate endDate
    );

    /**
     * Find achievements by student and date range
     * 
     * Generated SQL: SELECT * FROM achievements WHERE student_id = ? AND achievement_date BETWEEN ? AND ?
     */
    List<Achievement> findByStudentIdAndAchievementDateBetween(
            Long studentId, 
            LocalDate startDate, 
            LocalDate endDate
    );

    /**
     * Find achievements by title containing keyword (case-insensitive)
     * 
     * Generated SQL: SELECT * FROM achievements WHERE LOWER(title) LIKE LOWER('%keyword%')
     * 
     * @param keyword Keyword to search in title
     * @return List of matching achievements
     * 
     * Usage (find all "dance" achievements):
     *   List<Achievement> danceAchievements = achievementRepository.findByTitleContainingIgnoreCase("dance");
     */
    List<Achievement> findByTitleContainingIgnoreCase(String keyword);

    /**
     * Find achievements by description containing keyword (case-insensitive)
     * 
     * Useful for searching detailed descriptions
     */
    List<Achievement> findByDescriptionContainingIgnoreCase(String keyword);

    /**
     * Find achievements by level
     * 
     * Generated SQL: SELECT * FROM achievements WHERE level = ?
     * 
     * @param level Achievement level (SCHOOL, DISTRICT, STATE, NATIONAL, INTERNATIONAL)
     * @return List of achievements at that level
     */
    List<Achievement> findByLevel(Achievement.Level level);

    /**
     * Find verified achievements by a specific teacher
     * 
     * Generated SQL: SELECT * FROM achievements WHERE verified_by = ?
     * 
     * @param teacher User object (teacher who verified)
     * @return List of achievements verified by that teacher
     */
    List<Achievement> findByVerifiedBy(User teacher);

    /**
     * Count achievements by student
     * 
     * Method naming: countBy + FieldName
     * Generated SQL: SELECT COUNT(*) FROM achievements WHERE student_id = ?
     * 
     * @param studentId Student's user ID
     * @return Count of achievements
     * 
     * Usage (check if student has any achievements):
     *   long count = achievementRepository.countByStudentId(studentId);
     *   if (count == 0) {
     *       System.out.println("Student has no achievements");
     *   }
     */
    Long countByStudentId(Long studentId);

    /**
     * Count achievements by student and status
     * 
     * Generated SQL: SELECT COUNT(*) FROM achievements WHERE student_id = ? AND status = ?
     */
    Long countByStudentIdAndStatus(Long studentId, Achievement.Status status);

    /**
     * Custom query: Find students who have NO achievements in a date range
     * 
     * This uses a custom JPQL query (Java Persistence Query Language)
     * 
     * @Query annotation allows writing custom queries
     * - JPQL: Uses entity names (User, Achievement) not table names
     * - :param syntax for named parameters
     * 
     * Query explanation:
     * 1. SELECT u FROM User u: Get all users
     * 2. WHERE u.role = :role: Filter by role (STUDENT)
     * 3. AND u.id NOT IN: Where user ID is NOT in the subquery result
     * 4. Subquery: SELECT a.student.id FROM Achievement a WHERE date between range
     * 5. Result: Students who have NO achievements in date range
     * 
     * @param role User role (STUDENT)
     * @param startDate Start date
     * @param endDate End date
     * @return List of students with no achievements
     * 
     * Usage (find students who won nothing in March 2025):
     *   LocalDate start = LocalDate.of(2025, 3, 1);
     *   LocalDate end = LocalDate.of(2025, 3, 31);
     *   List<User> studentsWithNothing = achievementRepository.findStudentsWithNoAchievementsInDateRange(
     *       User.Role.STUDENT, start, end
     *   );
     */
    @Query("SELECT u FROM User u WHERE u.role = :role " +
           "AND u.id NOT IN (" +
           "    SELECT a.student.id FROM Achievement a " +
           "    WHERE a.achievementDate BETWEEN :startDate AND :endDate" +
           ")")
    List<User> findStudentsWithNoAchievementsInDateRange(
            @Param("role") User.Role role,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    /**
     * Custom query: Find achievements with advanced search
     * 
     * Combines multiple optional filters:
     * - Keyword in title or description
     * - Category
     * - Date range
     * 
     * Uses JPQL with conditional logic
     * 
     * @param keyword Keyword to search (optional, can be null)
     * @param category Category filter (optional)
     * @param startDate Start date (optional)
     * @param endDate End date (optional)
     * @return List of matching achievements
     */
    @Query("SELECT a FROM Achievement a WHERE " +
           "(:keyword IS NULL OR LOWER(a.title) LIKE LOWER('%' || CAST(:keyword AS string) || '%') " +
           "                 OR LOWER(a.description) LIKE LOWER('%' || CAST(:keyword AS string) || '%') " +
           "                 OR LOWER(a.student.fullName) LIKE LOWER('%' || CAST(:keyword AS string) || '%') " +
           "                 OR LOWER(a.student.username) LIKE LOWER('%' || CAST(:keyword AS string) || '%')) " +
           "AND (:category IS NULL OR a.category = :category) " +
           "AND (CAST(:startDate AS date) IS NULL OR a.achievementDate >= :startDate) " +
           "AND (CAST(:endDate AS date) IS NULL OR a.achievementDate <= :endDate)")
    List<Achievement> searchAchievements(
            @Param("keyword") String keyword,
            @Param("category") Achievement.Category category,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    /**
     * Custom query: Get achievement statistics by category
     * 
     * Returns count of achievements grouped by category
     * Native SQL query for complex aggregation
     * 
     * @return List of [category, count] pairs
     */
    @Query("SELECT a.category, COUNT(a) FROM Achievement a GROUP BY a.category")
    List<Object[]> getAchievementCountByCategory();

    /**
     * Find top N recent achievements
     * 
     * Method naming: findTop[N]By + OrderBy + FieldName + Desc/Asc
     * Generated SQL: SELECT * FROM achievements ORDER BY achievement_date DESC LIMIT 10
     * 
     * @return List of 10 most recent achievements
     */
    List<Achievement> findTop10ByOrderByAchievementDateDesc();

    /**
     * Find achievements by student with specific status
     * 
     * Generated SQL: SELECT * FROM achievements WHERE student_id = ? AND status = ?
     */
    List<Achievement> findByStudentIdAndStatus(Long studentId, Achievement.Status status);

    /**
     * Find achievements by student, ordered by date descending (most recent first)
     * 
     * Generated SQL: SELECT * FROM achievements WHERE student_id = ? ORDER BY achievement_date DESC
     */
    List<Achievement> findByStudentOrderByAchievementDateDesc(User student);

    /**
     * Find achievements by title or description containing keyword (case-insensitive)
     * 
     * Searches in both title and description fields
     * Uses OR logic - matches if keyword found in either field
     */
    List<Achievement> findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String titleKeyword, String descriptionKeyword);
}
