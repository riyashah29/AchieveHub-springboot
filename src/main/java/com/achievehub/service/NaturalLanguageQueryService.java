package com.achievehub.service;

import com.achievehub.dto.AchievementResponse;
import com.achievehub.entity.Achievement;
import com.achievehub.entity.User;
import com.achievehub.repository.AchievementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Month;
import java.time.Year;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * NaturalLanguageQueryService
 * 
 * Converts natural language queries into database queries
 * 
 * Supported queries:
 * - "List students who won something in March 2025"
 * - "List students who won a dance competition"
 * - "Show me sports achievements"
 * - "Students with academic awards in 2024"
 * - "List students who won nothing"
 * - "Show achievements from January to March 2025"
 * 
 * Strategy:
 * 1. Parse keywords: category (sports, dance, academic, etc.)
 * 2. Parse dates: months (March, Jan), years (2025, 2024), date ranges
 * 3. Detect special queries: "won nothing", "no achievements"
 * 4. Build database query from parsed info
 * 5. Execute query and return results
 */
@Service
@RequiredArgsConstructor
public class NaturalLanguageQueryService {

    private final AchievementRepository achievementRepository;
    private final AchievementService achievementService;

    /**
     * Process natural language query and return results
     * 
     * @param query Natural language query string
     * @return QueryResult with achievements or student usernames
     */
    public QueryResult processQuery(String query) {
        String lowerQuery = query.toLowerCase();

        // Check for "no achievements" / "won nothing" queries
        if (lowerQuery.contains("no achievement") || 
            lowerQuery.contains("won nothing") || 
            lowerQuery.contains("didn't win") ||
            lowerQuery.contains("without achievement")) {
            
            List<String> students = achievementService.getStudentsWithNoAchievements();
            return QueryResult.builder()
                    .queryType("students")
                    .students(students)
                    .message("Found " + students.size() + " students with no achievements")
                    .build();
        }

        // Parse category from query
        Achievement.Category category = parseCategory(lowerQuery);

        // Parse date range from query
        DateRange dateRange = parseDateRange(lowerQuery);

        // Parse keyword (e.g., "dance", "science", etc.)
        String keyword = parseKeyword(lowerQuery, category);

        // Build and execute query
        List<Achievement> achievements = executeQuery(category, dateRange, keyword);

        // Convert to response DTOs
        List<AchievementResponse> responses = achievements.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());

        return QueryResult.builder()
                .queryType("achievements")
                .achievements(responses)
                .message("Found " + responses.size() + " achievements")
                .parsedCategory(category != null ? category.name() : null)
                .parsedDateRange(dateRange != null ? dateRange.toString() : null)
                .parsedKeyword(keyword)
                .build();
    }

    /**
     * Parse achievement category from query
     * 
     * Keywords:
     * - "sports", "athletic", "game" → SPORTS
     * - "academic", "study", "exam", "scholarship" → ACADEMIC
     * - "dance", "music", "art", "drama", "cultural" → CULTURAL
     * - "coding", "hackathon", "tech", "programming" → TECHNICAL
     * - "social", "volunteer", "community" → SOCIAL
     * - etc.
     */
    private Achievement.Category parseCategory(String query) {
        if (query.contains("sports") || query.contains("athletic") || 
            query.contains("game") || query.contains("cricket") || 
            query.contains("football") || query.contains("basketball")) {
            return Achievement.Category.SPORTS;
        }

        if (query.contains("academic") || query.contains("study") || 
            query.contains("exam") || query.contains("scholarship") ||
            query.contains("science") || query.contains("math")) {
            return Achievement.Category.ACADEMIC;
        }

        if (query.contains("cultural") || query.contains("dance") || 
            query.contains("music") || query.contains("art") ||
            query.contains("drama") || query.contains("singing")) {
            return Achievement.Category.CULTURAL;
        }

        if (query.contains("technical") || query.contains("coding") || 
            query.contains("hackathon") || query.contains("programming") ||
            query.contains("tech") || query.contains("software")) {
            return Achievement.Category.TECHNICAL;
        }

        if (query.contains("social") || query.contains("volunteer") || 
            query.contains("community") || query.contains("service")) {
            return Achievement.Category.SOCIAL;
        }

        if (query.contains("leadership") || query.contains("leader") || 
            query.contains("president") || query.contains("captain")) {
            return Achievement.Category.LEADERSHIP;
        }

        if (query.contains("project") || query.contains("research") || 
            query.contains("exhibition")) {
            return Achievement.Category.PROJECT;
        }

        if (query.contains("competition") || query.contains("contest") || 
            query.contains("quiz") || query.contains("debate")) {
            return Achievement.Category.COMPETITION;
        }

        if (query.contains("certification") || query.contains("certificate") || 
            query.contains("course")) {
            return Achievement.Category.CERTIFICATION;
        }

        return null; // No category detected
    }

    /**
     * Parse date range from query
     * 
     * Patterns:
     * - "in March 2025" → March 1-31, 2025
     * - "in 2024" → Jan 1 - Dec 31, 2024
     * - "from January to March 2025" → Jan 1 - Mar 31, 2025
     * - "between 2025-01-01 and 2025-03-31" → Exact dates
     */
    private DateRange parseDateRange(String query) {
        // Try to parse specific month and year (e.g., "March 2025")
        Pattern monthYearPattern = Pattern.compile("(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\\s+(\\d{4})");
        Matcher monthYearMatcher = monthYearPattern.matcher(query);
        
        if (monthYearMatcher.find()) {
            String monthStr = monthYearMatcher.group(1);
            int year = Integer.parseInt(monthYearMatcher.group(2));
            Month month = parseMonth(monthStr);
            
            if (month != null) {
                LocalDate startDate = LocalDate.of(year, month, 1);
                LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());
                return new DateRange(startDate, endDate);
            }
        }

        // Try to parse year only (e.g., "in 2024")
        Pattern yearPattern = Pattern.compile("(?:in|during|for)\\s+(\\d{4})");
        Matcher yearMatcher = yearPattern.matcher(query);
        
        if (yearMatcher.find()) {
            int year = Integer.parseInt(yearMatcher.group(1));
            LocalDate startDate = LocalDate.of(year, 1, 1);
            LocalDate endDate = LocalDate.of(year, 12, 31);
            return new DateRange(startDate, endDate);
        }

        // Try to parse date range (e.g., "from January to March 2025")
        Pattern rangePattern = Pattern.compile("from\\s+(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\\s+to\\s+(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\\s+(\\d{4})");
        Matcher rangeMatcher = rangePattern.matcher(query);
        
        if (rangeMatcher.find()) {
            String startMonthStr = rangeMatcher.group(1);
            String endMonthStr = rangeMatcher.group(2);
            int year = Integer.parseInt(rangeMatcher.group(3));
            
            Month startMonth = parseMonth(startMonthStr);
            Month endMonth = parseMonth(endMonthStr);
            
            if (startMonth != null && endMonth != null) {
                LocalDate startDate = LocalDate.of(year, startMonth, 1);
                LocalDate endDate = LocalDate.of(year, endMonth, 1).withDayOfMonth(
                    LocalDate.of(year, endMonth, 1).lengthOfMonth()
                );
                return new DateRange(startDate, endDate);
            }
        }

        return null; // No date range detected
    }

    /**
     * Parse month from string
     */
    private Month parseMonth(String monthStr) {
        monthStr = monthStr.toLowerCase();
        switch (monthStr) {
            case "january": case "jan": return Month.JANUARY;
            case "february": case "feb": return Month.FEBRUARY;
            case "march": case "mar": return Month.MARCH;
            case "april": case "apr": return Month.APRIL;
            case "may": return Month.MAY;
            case "june": case "jun": return Month.JUNE;
            case "july": case "jul": return Month.JULY;
            case "august": case "aug": return Month.AUGUST;
            case "september": case "sep": return Month.SEPTEMBER;
            case "october": case "oct": return Month.OCTOBER;
            case "november": case "nov": return Month.NOVEMBER;
            case "december": case "dec": return Month.DECEMBER;
            default: return null;
        }
    }

    /**
     * Parse keyword from query (for title/description search)
     * 
     * Extract meaningful words that aren't category or date-related
     */
    private String parseKeyword(String query, Achievement.Category category) {
        // Remove common words
        String cleaned = query.toLowerCase()
                .replaceAll("\\b(list|show|find|get|students|who|won|in|the|a|an|from|to|achievements?|all|category|categories)\\b", "")
                .trim();

        // Remove category keywords if already detected
        if (category != null) {
            cleaned = cleaned.replaceAll("\\b" + category.name().toLowerCase() + "\\b", "");
        }

        // Remove month/year patterns
        cleaned = cleaned.replaceAll("\\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)\\b", "");
        cleaned = cleaned.replaceAll("\\b\\d{4}\\b", "");

        cleaned = cleaned.trim();

        // If we have a meaningful keyword, return it
        if (cleaned.length() > 2) {
            // Return first significant word
            String[] words = cleaned.split("\\s+");
            for (String word : words) {
                if (word.length() > 2) {
                    return word;
                }
            }
        }

        return null;
    }

    /**
     * Execute database query based on parsed parameters
     */
    private List<Achievement> executeQuery(Achievement.Category category, DateRange dateRange, String keyword) {
        // Use custom search query that supports optional parameters
        LocalDate startDate = dateRange != null ? dateRange.startDate : null;
        LocalDate endDate = dateRange != null ? dateRange.endDate : null;

        return achievementRepository.searchAchievements(keyword, category, startDate, endDate);
    }

    /**
     * Convert Achievement to AchievementResponse
     */
    private AchievementResponse mapToResponse(Achievement achievement) {
        return AchievementResponse.builder()
                .id(achievement.getId())
                .title(achievement.getTitle())
                .description(achievement.getDescription())
                .category(achievement.getCategory().name())
                .level(achievement.getLevel() != null ? achievement.getLevel().name() : null)
                .achievementDate(achievement.getAchievementDate())
                .awardingOrganization(achievement.getAwardingOrganization())
                .position(achievement.getPosition())
                .username(achievement.getStudent().getUsername())
                .studentName(achievement.getStudent().getFullName())
                .status(achievement.getStatus().name())
                .fileId(achievement.getFile() != null ? achievement.getFile().getId() : null)
                .fileName(achievement.getFile() != null ? achievement.getFile().getFileName() : null)
                .createdAt(achievement.getCreatedAt())
                .build();
    }

    /**
     * Helper class for date range
     */
    private static class DateRange {
        LocalDate startDate;
        LocalDate endDate;

        DateRange(LocalDate startDate, LocalDate endDate) {
            this.startDate = startDate;
            this.endDate = endDate;
        }

        @Override
        public String toString() {
            return startDate + " to " + endDate;
        }
    }

    /**
     * Query result wrapper
     */
    @lombok.Builder
    @lombok.Data
    public static class QueryResult {
        private String queryType; // "achievements" or "students"
        private List<AchievementResponse> achievements;
        private List<String> students;
        private String message;
        private String parsedCategory;
        private String parsedDateRange;
        private String parsedKeyword;
    }
}
