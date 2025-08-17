package com.libraryflow;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * Main Spring Boot application class for LibraryFlow
 * Library Management System
 */
@SpringBootApplication
@EnableJpaAuditing
public class LibraryFlowApplication {

    public static void main(String[] args) {
        SpringApplication.run(LibraryFlowApplication.class, args);
    }
}
