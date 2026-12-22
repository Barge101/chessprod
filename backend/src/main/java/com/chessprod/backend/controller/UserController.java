package com.chessprod.backend.controller;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.User;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.chessprod.backend.dto.ChangePasswordRequest;
import com.chessprod.backend.dto.AuthResponse;
import com.chessprod.backend.dto.BatchResponse;
import com.chessprod.backend.dto.ChessComStatsResponse;
import com.chessprod.backend.dto.CreateBatchRequest;
import com.chessprod.backend.dto.CreateCoachRequest;
import com.chessprod.backend.dto.CreateStudentRequest;
import com.chessprod.backend.dto.UpdateBatchRequest;
import com.chessprod.backend.dto.UpdateCoachRequest;
import com.chessprod.backend.dto.UpdateProfileRequest;
import com.chessprod.backend.dto.UpdateStudentRequest;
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

    @PatchMapping("/admin/students/{studentId}")
    public UserProfileResponse updateStudentByAdmin(
            @PathVariable Long studentId,
            @Valid @RequestBody UpdateStudentRequest request) {
        return authService.updateStudentByAdmin(studentId, request);
    }

    @DeleteMapping("/admin/students/{studentId}")
    public String deleteStudentByAdmin(@PathVariable Long studentId) {
        authService.deleteStudentByAdmin(studentId);
        return "Student deleted successfully";
    }

    @GetMapping("/student/batch")
    public BatchResponse getMyBatch(Authentication authentication) {
        User principal = (User) authentication.getPrincipal();
        return authService.getBatchForStudent(principal.getUsername());
    }

    @PostMapping("/admin/coaches")
    public UserProfileResponse createCoachByAdmin(@Valid @RequestBody CreateCoachRequest request) {
        return authService.createCoachByAdmin(request);
    }

    @GetMapping("/admin/coaches/{coachId}")
    public UserProfileResponse getCoachByAdmin(@PathVariable Long coachId) {
        return authService.getCoachByAdmin(coachId);
    }

    @GetMapping("/admin/coaches/{coachId}/chess-com/stats")
    public ChessComStatsResponse getCoachChessComStatsByAdmin(@PathVariable Long coachId) {
        return authService.getCoachChessComStatsByAdmin(coachId);
    }

    @PatchMapping("/admin/coaches/{coachId}")
    public UserProfileResponse updateCoachByAdmin(
            @PathVariable Long coachId,
            @Valid @RequestBody UpdateCoachRequest request) {
        return authService.updateCoachByAdmin(coachId, request);
    }

    @DeleteMapping("/admin/coaches/{coachId}")
    public String deleteCoachByAdmin(@PathVariable Long coachId) {
        authService.deleteCoachByAdmin(coachId);
        return "Coach deleted successfully";
    }

    @PostMapping("/admin/batches")
    public BatchResponse createBatchByAdmin(@Valid @RequestBody CreateBatchRequest request) {
        return authService.createBatchByAdmin(request);
    }

    @PatchMapping("/admin/batches/{batchId}")
    public BatchResponse updateBatchByAdmin(
            @PathVariable Long batchId,
            @Valid @RequestBody UpdateBatchRequest request) {
        return authService.updateBatchByAdmin(batchId, request);
    }

    @DeleteMapping("/admin/batches/{batchId}")
    public String deleteBatchByAdmin(@PathVariable Long batchId) {
        authService.deleteBatchByAdmin(batchId);
        return "Batch deleted successfully";
    }

    @GetMapping("/admin/students")
    public List<UserProfileResponse> getAllStudents() {
        return authService.getAllStudents();
    }

    @GetMapping("/admin/students/{studentId}")
    public UserProfileResponse getStudentByAdmin(@PathVariable Long studentId) {
        return authService.getStudentByAdmin(studentId);
    }

    @GetMapping("/admin/students/{studentId}/chess-com/stats")
    public ChessComStatsResponse getStudentChessComStatsByAdmin(@PathVariable Long studentId) {
        return authService.getStudentChessComStatsByAdmin(studentId);
    }

    @GetMapping("/coach/students")
    public List<UserProfileResponse> getManageableStudentsForCoach(Authentication authentication) {
        User principal = (User) authentication.getPrincipal();
        return authService.getManageableStudentsForCoach(principal.getUsername());
    }

    @GetMapping("/coach/students/{studentId}")
    public UserProfileResponse getStudentByCoach(
            Authentication authentication,
            @PathVariable Long studentId) {
        User principal = (User) authentication.getPrincipal();
        return authService.getStudentByCoach(principal.getUsername(), studentId);
    }

    @GetMapping("/coach/students/{studentId}/chess-com/stats")
    public ChessComStatsResponse getStudentChessComStatsByCoach(
            Authentication authentication,
            @PathVariable Long studentId) {
        User principal = (User) authentication.getPrincipal();
        return authService.getStudentChessComStatsByCoach(principal.getUsername(), studentId);
    }

    @PostMapping("/coach/students")
    public UserProfileResponse createStudentByCoach(
            Authentication authentication,
            @Valid @RequestBody CreateStudentRequest request) {
        User principal = (User) authentication.getPrincipal();
        return authService.createStudentByCoach(principal.getUsername(), request);
    }

    @PatchMapping("/coach/students/{studentId}")
    public UserProfileResponse updateStudentByCoach(
            Authentication authentication,
            @PathVariable Long studentId,
            @Valid @RequestBody UpdateStudentRequest request) {
        User principal = (User) authentication.getPrincipal();
        return authService.updateStudentByCoach(principal.getUsername(), studentId, request);
    }

    @DeleteMapping("/coach/students/{studentId}")
    public String deleteStudentByCoach(
            Authentication authentication,
            @PathVariable Long studentId) {
        User principal = (User) authentication.getPrincipal();
        authService.deleteStudentByCoach(principal.getUsername(), studentId);
        return "Student deleted successfully";
    }

    @GetMapping("/admin/coaches")
    public List<UserProfileResponse> getAllCoaches() {
        return authService.getAllCoaches();
    }

    @GetMapping("/admin/batches")
    public List<BatchResponse> getAllBatches() {
        return authService.getAllBatches();
    }

    @GetMapping("/coach/batches")
    public List<BatchResponse> getBatchesForCoach(Authentication authentication) {
        User principal = (User) authentication.getPrincipal();
        return authService.getBatchesForCoach(principal.getUsername());
    }

    @PostMapping("/coach/batches")
    public BatchResponse createBatchByCoach(
            Authentication authentication,
            @Valid @RequestBody CreateBatchRequest request) {
        User principal = (User) authentication.getPrincipal();
        return authService.createBatchByCoach(principal.getUsername(), request);
    }

    @PatchMapping("/coach/batches/{batchId}")
    public BatchResponse updateBatchByCoach(
            Authentication authentication,
            @PathVariable Long batchId,
            @Valid @RequestBody UpdateBatchRequest request) {
        User principal = (User) authentication.getPrincipal();
        return authService.updateBatchByCoach(principal.getUsername(), batchId, request);
    }

    @DeleteMapping("/coach/batches/{batchId}")
    public String deleteBatchByCoach(
            Authentication authentication,
            @PathVariable Long batchId) {
        User principal = (User) authentication.getPrincipal();
        authService.deleteBatchByCoach(principal.getUsername(), batchId);
        return "Batch deleted successfully";
    }

    @GetMapping("/users/me")
    public UserProfileResponse me(Authentication authentication) {
        User principal = (User) authentication.getPrincipal();
        return authService.getUserProfile(principal.getUsername());
    }

    @PatchMapping("/users/me/profile")
    public AuthResponse updateProfile(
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
