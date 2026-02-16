package com.achievehub.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

/**
 * DTO for JWT authentication response
 */
@Data
@AllArgsConstructor
public class JwtResponse {
    private String accessToken;
    private String tokenType = "Bearer";
    private String username;
    private String email;
    private String fullName;
    private String role;
    private Long userId;
    
    public JwtResponse(String accessToken, String username, String email, String fullName, String role, Long userId) {
        this.accessToken = accessToken;
        this.username = username;
        this.email = email;
        this.fullName = fullName;
        this.role = role;
        this.userId = userId;
    }
}
