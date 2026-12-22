package com.chessprod.backend.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;

@Component
@Order(0)
@RequiredArgsConstructor
public class StudentPaymentSchemaUpdater implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void run(String... args) {
        Integer tableCount = jdbcTemplate.queryForObject("""
                select count(*)
                from information_schema.tables
                where table_schema = 'public'
                  and table_name = 'student_payments'
                """, Integer.class);

        if (tableCount == null || tableCount == 0) {
            return;
        }

        jdbcTemplate.execute("alter table student_payments drop constraint if exists student_payments_status_check");
        jdbcTemplate.execute("""
                alter table student_payments add constraint student_payments_status_check
                check (status in ('PENDING', 'IN_REVIEW', 'PAID', 'FAILED'))
                """);
        jdbcTemplate.execute("""
                alter table student_payments
                drop constraint if exists student_payments_method_check
                """);

        jdbcTemplate.execute("""
                alter table student_payments
                add constraint student_payments_method_check
                check (method is null or method in ('RAZORPAY', 'CASH', 'UPI'))
                """);
    }
}
