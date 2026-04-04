package com.chessprod.backend.controller;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.User;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.chessprod.backend.dto.ChangePasswordRequest;
import com.chessprod.backend.dto.BatchResponse;
import com.chessprod.backend.dto.CreateBatchRequest;
import com.chessprod.backend.dto.CreateCoachRequest;
import com.chessprod.backend.dto.CreateStudentRequest;
import com.chessprod.backend.dto.UpdateProfileRequest;
import com.chessprod.backend.dto.UserProfileResponse;
import com.chessprod.backend.service.AuthService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class UserController {

    private final AuthService authService;

    @PostMapping("/admin/students")
    public UserProfileResponse createStudentByAdmin(@Valid @RequestBody CreateStudentRequest request) {
        return authService.createStudentByAdmin(request);
    }

    @PostMapping("/admin/coaches")
    public UserProfileResponse createCoachByAdmin(@Valid @RequestBody CreateCoachRequest request) {
        return authService.createCoachByAdmin(request);
    }

    @PostMapping("/admin/batches")
    public BatchResponse createBatchByAdmin(@Valid @RequestBody CreateBatchRequest request) {
        return authService.createBatchByAdmin(request);
    }

    @GetMapping("/admin/students")
    public List<UserProfileResponse> getAllStudents() {
        return authService.getAllStudents();
    }

    @GetMapping("/admin/coaches")
    public List<UserProfileResponse> getAllCoaches() {
        return authService.getAllCoaches();
    }

    @GetMapping("/admin/batches")
    public List<BatchResponse> getAllBatches() {
        return authService.getAllBatches();
    }

    @GetMapping("/users/me")
    public UserProfileResponse me(Authentication authentication) {
        User principal = (User) authentication.getPrincipal();
        return authService.getUserProfile(principal.getUsername());
    }

    @PatchMapping("/users/me/profile")
    public UserProfileResponse updateProfile(
            Authentication authentication,
            @Valid @RequestBody UpdateProfileRequest request) {
        User principal = (User) authentication.getPrincipal();
        return authService.updateProfile(principal.getUsername(), request);
    }

    @PatchMapping("/users/me/password")
    public String changePassword(
            Authentication authentication,
            @Valid @RequestBody ChangePasswordRequest request) {
        User principal = (User) authentication.getPrincipal();
        authService.changePassword(principal.getUsername(), request);
        return "Password updated successfully";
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
