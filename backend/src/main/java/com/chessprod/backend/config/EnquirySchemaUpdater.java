package com.chessprod.backend.config;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class EnquirySchemaUpdater implements CommandLineRunner {
    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) throws IOException {
        var migration = new ClassPathResource("db/enquiry-status.sql");
        jdbcTemplate.execute(migration.getContentAsString(StandardCharsets.UTF_8));
    }
}
