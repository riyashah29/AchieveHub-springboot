# ========================================
# Multi-stage Dockerfile for AchieveHub
# ========================================
# This Dockerfile builds the Spring Boot application in one stage
# and runs it in a smaller runtime image

# ========================================
# Stage 1: Build Stage
# ========================================
FROM maven:3.9-eclipse-temurin-17 AS build

# Set working directory
WORKDIR /app

# Copy pom.xml and download dependencies (cached layer)
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy source code
COPY src ./src

# Build the application (skip tests for faster build)
RUN mvn clean package -DskipTests

# ========================================
# Stage 2: Runtime Stage
# ========================================
FROM eclipse-temurin:17-jre-alpine

# Install curl for health checks
RUN apk add --no-cache curl

# Set working directory
WORKDIR /app

# Copy JAR from build stage
COPY --from=build /app/target/achievehub-*.jar app.jar

# Create directory for local file uploads
RUN mkdir -p /app/uploads

# Expose port 8080
EXPOSE 8080

# Set environment variables (override these in production)
ENV SPRING_PROFILES_ACTIVE=prod
ENV SERVER_PORT=8080

# Health check (optional but recommended)
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:8080/api/auth/test || exit 1

# Run the application
ENTRYPOINT ["java", "-jar", "/app/app.jar"]

# ========================================
# Build and Run Commands
# ========================================
# Build Docker image:
#   docker build -t achievehub:latest .
#
# Run Docker container:
#   docker run -d -p 8080:8080 --name achievehub-app achievehub:latest
#
# Run with environment variables:
#   docker run -d -p 8080:8080 \
#     -e SPRING_DATASOURCE_URL=jdbc:postgresql://host.docker.internal:5432/achievehub \
#     -e SPRING_DATASOURCE_USERNAME=achievehub_user \
#     -e SPRING_DATASOURCE_PASSWORD=achievehub123 \
#     -e APP_JWT_SECRET=your-secret-key-here \
#     --name achievehub-app achievehub:latest
#
# View logs:
#   docker logs achievehub-app
#
# Stop container:
#   docker stop achievehub-app
#
# Remove container:
#   docker rm achievehub-app
