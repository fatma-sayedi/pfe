FROM maven:3.8.5-openjdk-17 AS build
WORKDIR /backend
COPY . .
RUN mvn clean package -DskipTests

FROM openjdk:17-jdk-slim
WORKDIR /backend
COPY --from=build /backend/target/backend-0.0.1-SNAPSHOT.jar backend.jar
EXPOSE 8080
CMD ["java", "-jar", "backend.jar"]