package com.achievehub.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

/**
 * JwtTokenProvider - Handles JWT token creation and validation
 * 
 * JWT (JSON Web Token) is used for stateless authentication:
 * 1. User logs in with username/password
 * 2. Server validates credentials and generates JWT token
 * 3. Client stores token (localStorage or cookie)
 * 4. Client sends token in Authorization header for each request
 * 5. Server validates token and identifies user
 * 
 * Benefits:
 * - No server-side session storage needed (stateless)
 * - Scalable (works across multiple servers)
 * - Secure (signed with secret key)
 * 
 * JWT Structure: header.payload.signature
 * Example: eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJqb2huIiwiaWF0IjoxNjE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
 */
@Component
public class JwtTokenProvider {

    /**
     * Secret key for signing JWT tokens
     * 
     * @Value annotation injects value from application.properties
     * - app.jwt.secret=your-secret-key
     * 
     * IMPORTANT: Must be at least 256 bits (32 characters) for HS256 algorithm
     * Generate secure key: openssl rand -base64 32
     */
    @Value("${app.jwt.secret}")
    private String jwtSecret;

    /**
     * Token expiration time in milliseconds
     * 
     * Default: 86400000 ms = 24 hours
     * After this time, token becomes invalid and user must login again
     */
    @Value("${app.jwt.expiration}")
    private long jwtExpirationMs;

    /**
     * Generate secret key from string
     * 
     * Uses HMAC-SHA256 algorithm (HS256)
     * Converts secret string to SecretKey object
     */
    private SecretKey getSigningKey() {
        byte[] keyBytes = jwtSecret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    /**
     * Generate JWT token from Authentication object
     * 
     * Called after successful login to create token
     * 
     * @param authentication Spring Security authentication object
     * @return JWT token string
     * 
     * Token contains:
     * - Subject (sub): Username
     * - Issued At (iat): Token creation time
     * - Expiration (exp): Token expiry time
     * - Signature: Ensures token hasn't been tampered with
     * 
     * Usage (in AuthController):
     *   Authentication auth = authenticationManager.authenticate(...);
     *   String token = jwtTokenProvider.generateToken(auth);
     *   return new JwtResponse(token);
     */
    public String generateToken(Authentication authentication) {
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpirationMs);

        return Jwts.builder()
                .subject(userDetails.getUsername())        // Username (identifier)
                .issuedAt(now)                            // Token creation time
                .expiration(expiryDate)                   // Token expiry time
                .signWith(getSigningKey())                // Sign with secret key
                .compact();                               // Build and return token string
    }

    /**
     * Generate JWT token from username (alternative method)
     * 
     * Useful when you have username directly without Authentication object
     * 
     * @param username Username to encode in token
     * @return JWT token string
     * 
     * Usage:
     *   String token = jwtTokenProvider.generateToken("john");
     */
    public String generateToken(String username) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpirationMs);

        return Jwts.builder()
                .subject(username)
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(getSigningKey())
                .compact();
    }

    /**
     * Extract username from JWT token
     * 
     * Decodes token and retrieves the subject (username)
     * 
     * @param token JWT token string
     * @return Username
     * 
     * Process:
     * 1. Parse token using secret key
     * 2. Verify signature (throws exception if invalid)
     * 3. Extract subject claim (username)
     * 
     * Usage (in JwtAuthenticationFilter):
     *   String token = getTokenFromRequest(request);
     *   String username = jwtTokenProvider.getUsernameFromToken(token);
     *   UserDetails userDetails = userDetailsService.loadUserByUsername(username);
     */
    public String getUsernameFromToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())              // Verify signature
                .build()
                .parseSignedClaims(token)                 // Parse token
                .getPayload();                            // Get payload (claims)
        
        return claims.getSubject();                       // Return username
    }

    /**
     * Validate JWT token
     * 
     * Checks if token is valid:
     * - Signature is correct (not tampered)
     * - Token hasn't expired
     * - Token format is correct
     * 
     * @param token JWT token string
     * @return true if valid, false if invalid
     * 
     * Usage (in JwtAuthenticationFilter):
     *   if (jwtTokenProvider.validateToken(token)) {
     *       // Token is valid, proceed with authentication
     *   } else {
     *       // Token is invalid, reject request
     *   }
     */
    public boolean validateToken(String token) {
        try {
            // Attempt to parse and verify token
            Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token);
            
            return true; // Token is valid
            
        } catch (SecurityException ex) {
            // Invalid signature - token was tampered with
            System.err.println("Invalid JWT signature: " + ex.getMessage());
        } catch (MalformedJwtException ex) {
            // Invalid token format
            System.err.println("Invalid JWT token: " + ex.getMessage());
        } catch (ExpiredJwtException ex) {
            // Token has expired
            System.err.println("Expired JWT token: " + ex.getMessage());
        } catch (UnsupportedJwtException ex) {
            // Unsupported token type
            System.err.println("Unsupported JWT token: " + ex.getMessage());
        } catch (IllegalArgumentException ex) {
            // Empty or null token
            System.err.println("JWT claims string is empty: " + ex.getMessage());
        }
        
        return false; // Token is invalid
    }

    /**
     * Get token expiration time in milliseconds
     * 
     * @return Expiration time in ms
     */
    public long getExpirationMs() {
        return jwtExpirationMs;
    }

    /**
     * Extract expiration date from token
     * 
     * @param token JWT token
     * @return Expiration date
     */
    public Date getExpirationDateFromToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
        
        return claims.getExpiration();
    }

    /**
     * Check if token is expired
     * 
     * @param token JWT token
     * @return true if expired
     */
    public boolean isTokenExpired(String token) {
        try {
            Date expiration = getExpirationDateFromToken(token);
            return expiration.before(new Date());
        } catch (Exception e) {
            return true; // If any error, consider token expired
        }
    }
}
