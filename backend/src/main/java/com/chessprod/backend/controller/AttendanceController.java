package com.chessprod.backend.controller;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.User;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.chessprod.backend.dto.AttendanceResponse;
import com.chessprod.backend.dto.SaveAttendanceRequest;
import com.chessprod.backend.service.AttendanceService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/coach/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;

    @GetMapping
    public AttendanceResponse getAttendance(
            Authentication authentication,
            @RequestParam Long batchId,
            @RequestParam String attendanceDate) {
        User principal = (User) authentication.getPrincipal();
        return attendanceService.getAttendanceForCoach(principal.getUsername(), batchId, attendanceDate);
    }

    @PostMapping
    public AttendanceResponse saveAttendance(
            Authentication authentication,
            @Valid @RequestBody SaveAttendanceRequest request) {
        User principal = (User) authentication.getPrincipal();
        return attendanceService.saveAttendanceForCoach(principal.getUsername(), request);
    }
}
