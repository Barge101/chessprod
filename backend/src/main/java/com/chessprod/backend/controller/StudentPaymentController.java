package com.chessprod.backend.controller;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.User;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.chessprod.backend.dto.CreateStudentPaymentOrderResponse;
import com.chessprod.backend.dto.MarkStudentPaymentPaidRequest;
import com.chessprod.backend.dto.ManagedStudentPaymentsOverviewResponse;
import com.chessprod.backend.dto.StudentPaymentItemResponse;
import com.chessprod.backend.dto.StudentPaymentOverviewResponse;
import com.chessprod.backend.dto.VerifyStudentPaymentRequest;
import com.chessprod.backend.service.StudentPaymentService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/student/payments")
@RequiredArgsConstructor
public class StudentPaymentController {

    private final StudentPaymentService studentPaymentService;

    @GetMapping("/admin/overview")
    public ManagedStudentPaymentsOverviewResponse getAdminManagedStudentPayments() {
        return studentPaymentService.getManagedStudentPaymentsOverviewForAdmin();
    }

    @GetMapping("/coach/overview")
    public ManagedStudentPaymentsOverviewResponse getCoachManagedStudentPayments(Authentication authentication) {
        User principal = (User) authentication.getPrincipal();
        return studentPaymentService.getManagedStudentPaymentsOverviewForCoach(principal.getUsername());
    }

    @PatchMapping("/admin/{paymentId}/mark-paid")
    public StudentPaymentItemResponse markPaymentPaidByAdmin(
            @PathVariable Long paymentId,
            @Valid @RequestBody MarkStudentPaymentPaidRequest request) {
        return studentPaymentService.markPaymentPaidByAdmin(paymentId, request);
    }

    @GetMapping
    public StudentPaymentOverviewResponse getMyPayments(Authentication authentication) {
        User principal = (User) authentication.getPrincipal();
        return studentPaymentService.getStudentPaymentOverview(principal.getUsername());
    }

    @PostMapping("/{paymentId}/order")
    public CreateStudentPaymentOrderResponse createOrder(
            Authentication authentication,
            @PathVariable Long paymentId) {
        User principal = (User) authentication.getPrincipal();
        return studentPaymentService.createOrder(principal.getUsername(), paymentId);
    }

    @PostMapping("/{paymentId}/verify")
    public StudentPaymentItemResponse verifyPayment(
            Authentication authentication,
            @PathVariable Long paymentId,
            @Valid @RequestBody VerifyStudentPaymentRequest request) {
        User principal = (User) authentication.getPrincipal();
        return studentPaymentService.verifyPayment(principal.getUsername(), paymentId, request);
    }
}
