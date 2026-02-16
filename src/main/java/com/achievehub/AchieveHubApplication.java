package com.achievehub;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Main entry point for the AchieveHub application.
 * 
 * @SpringBootApplication is a convenience annotation that combines:
 * - @Configuration: Marks this class as a source of bean definitions
 * - @EnableAutoConfiguration: Tells Spring Boot to auto-configure based on dependencies
 * - @ComponentScan: Scans for components, services, controllers in com.achievehub package
 * 
 * When you run this class, Spring Boot will:
 * 1. Start an embedded Tomcat server (default port 8080)
 * 2. Scan for @Component, @Service, @Repository, @Controller classes
 * 3. Configure database connections from application.properties
 * 4. Set up security, JPA, and other auto-configurations
 */
@SpringBootApplication
public class AchieveHubApplication {

    /**
     * Main method - the starting point of the application.
     * 
     * @param args Command-line arguments (can be used to override properties)
     * 
     * To run:
     * 1. From IDE: Right-click and select "Run"
     * 2. From command line: mvn spring-boot:run
     * 3. From JAR: java -jar target/achievehub-0.0.1-SNAPSHOT.jar
     */
    public static void main(String[] args) {
        // Launch the Spring Boot application
        SpringApplication.run(AchieveHubApplication.class, args);
        
        // Once started, you'll see:
        // "Started AchieveHubApplication in X seconds"
        // Application is now accessible at http://localhost:8080
    }
}
