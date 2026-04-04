package com.chessprod.backend.config;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.chessprod.backend.entity.Role;
import com.chessprod.backend.entity.User;
import com.chessprod.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        String defaultPassword = "secret123";

        List<User> seedUsers = List.of(
                buildUser("Admin", "User", "admin@chessprod.com", Role.ADMIN, "9000000001", defaultPassword),
                buildUser("Aarav", "Sharma", "coach1@chessprod.com", Role.COACH, "9000000002", defaultPassword),
                buildUser("Diya", "Mehta", "coach2@chessprod.com", Role.COACH, "9000000003", defaultPassword),
                buildUser("Vihaan", "Patel", "coach3@chessprod.com", Role.COACH, "9000000004", defaultPassword),
                buildUser("Anaya", "Reddy", "coach4@chessprod.com", Role.COACH, "9000000005", defaultPassword),
                buildUser("Arjun", "Verma", "student1@chessprod.com", Role.STUDENT, "9000000011", defaultPassword),
                buildUser("Sneha", "Nair", "student2@chessprod.com", Role.STUDENT, "9000000012", defaultPassword),
                buildUser("Rohan", "Gupta", "student3@chessprod.com", Role.STUDENT, "9000000013", defaultPassword),
                buildUser("Isha", "Kapoor", "student4@chessprod.com", Role.STUDENT, "9000000014", defaultPassword),
                buildUser("Kabir", "Joshi", "student5@chessprod.com", Role.STUDENT, "9000000015", defaultPassword),
                buildUser("Myra", "Singh", "student6@chessprod.com", Role.STUDENT, "9000000016", defaultPassword),
                buildUser("Aditya", "Das", "student7@chessprod.com", Role.STUDENT, "9000000017", defaultPassword),
                buildUser("Sara", "Iyer", "student8@chessprod.com", Role.STUDENT, "9000000018", defaultPassword));

        seedUsers.stream()
                .filter(user -> !userRepository.existsByEmail(user.getEmail()))
                .forEach(userRepository::save);
    }

    private User buildUser(
            String firstName,
            String lastName,
            String email,
            Role role,
            String phoneNumber,
            String rawPassword) {
        return User.builder()
                .firstName(firstName)
                .lastName(lastName)
                .email(email)
                .passwordHash(passwordEncoder.encode(rawPassword))
                .role(role)
                .phoneNumber(phoneNumber)
                .build();
    }
}
