package com.chessprod.backend.controller;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.User;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.chessprod.backend.dto.UserProfileResponse;
import com.chessprod.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    @GetMapping("/users/me")
    public UserProfileResponse me(Authentication authentication) {
        User principal = (User) authentication.getPrincipal();
        com.chessprod.backend.entity.User user = userRepository.findByEmail(principal.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        return UserProfileResponse.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .role(user.getRole())
                .status(user.getStatus())
                .enabled(user.getEnabled())
                .phoneNumber(user.getPhoneNumber())
                .build();
    }

    @GetMapping("/admin/ping")
    public String adminOnly() {
        return "Admin access granted";
    }

    @GetMapping("/coach/ping")
    public String coachAccess() {
        return "Coach access granted";
    }

    @GetMapping("/student/ping")
    public String studentAccess() {
        return "Student access granted";
    }
}
