# Multi-stage Build für Quarkus
FROM eclipse-temurin:21-jdk-alpine AS builder

WORKDIR /build

# Copy Maven files
COPY pom.xml .
COPY src ./src

# Build with Maven
RUN apk add --no-cache maven && \
    mvn clean install -DskipTests -q

# Runtime Stage
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

# Create non-root user for security
RUN addgroup -g 1000 quarkus && \
    adduser -D -u 1000 -G quarkus quarkus

# Copy built application
COPY --from=builder /build/target/quarkus-app /app

# Set permissions
RUN chown -R quarkus:quarkus /app

USER quarkus

# Health check
HEALTHCHECK --interval=5s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:8082/health || exit 1

EXPOSE 8082 5005

ENTRYPOINT ["java", "-jar", "quarkus-run.jar"]
