package com.achievehub.controller;

import com.achievehub.service.NaturalLanguageQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

/**
 * QueryController
 * 
 * REST endpoint for natural language queries
 * 
 * Only accessible by TEACHER and ADMIN roles
 * 
 * Example requests:
 * POST /api/query
 * {
 *   "query": "List students who won something in March 2025"
 * }
 * 
 * POST /api/query
 * {
 *   "query": "Show me dance achievements"
 * }
 * 
 * POST /api/query
 * {
 *   "query": "Students who won nothing"
 * }
 */
@RestController
@RequestMapping("/api/query")
@RequiredArgsConstructor
public class QueryController {

    private final NaturalLanguageQueryService queryService;

    /**
     * Process natural language query
     * 
     * @param request Query request with natural language text
     * @return Query results with achievements or student usernames
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<NaturalLanguageQueryService.QueryResult> processQuery(
            @Valid @RequestBody QueryRequest request) {
        
        try {
            NaturalLanguageQueryService.QueryResult result = 
                    queryService.processQuery(request.getQuery());
            
            return ResponseEntity.ok(result);
            
        } catch (Exception e) {
            // Return error response
            NaturalLanguageQueryService.QueryResult errorResult = 
                    NaturalLanguageQueryService.QueryResult.builder()
                            .queryType("error")
                            .message("Error processing query: " + e.getMessage())
                            .build();
            
            return ResponseEntity.status(500).body(errorResult);
        }
    }

    /**
     * Get example queries
     * 
     * @return List of example queries that can be processed
     */
    @GetMapping("/examples")
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    public ResponseEntity<ExamplesResponse> getExamples() {
        ExamplesResponse examples = new ExamplesResponse();
        
        examples.addExample(
            "List students who won something in March 2025",
            "Find all achievements from March 2025"
        );
        
        examples.addExample(
            "Show me dance achievements",
            "Find cultural/dance category achievements"
        );
        
        examples.addExample(
            "Students with sports achievements in 2024",
            "Find sports achievements from entire year 2024"
        );
        
        examples.addExample(
            "List students who won nothing",
            "Find students with no achievements recorded"
        );
        
        examples.addExample(
            "Show academic awards from January to March 2025",
            "Find academic achievements in Q1 2025"
        );
        
        examples.addExample(
            "Technical hackathon winners",
            "Find technical/coding achievements"
        );
        
        return ResponseEntity.ok(examples);
    }

    /**
     * Request DTO for query
     */
    @lombok.Data
    public static class QueryRequest {
        @NotBlank(message = "Query text is required")
        private String query;
    }

    /**
     * Response DTO for examples
     */
    @lombok.Data
    public static class ExamplesResponse {
        private java.util.List<Example> examples = new java.util.ArrayList<>();

        public void addExample(String query, String description) {
            examples.add(new Example(query, description));
        }

        @lombok.AllArgsConstructor
        @lombok.Data
        public static class Example {
            private String query;
            private String description;
        }
    }
}
