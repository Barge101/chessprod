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

import java.util.List;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;
import com.chessprod.backend.dto.ManagedStudentPaymentRowResponse;
import com.chessprod.backend.dto.MarkStudentPaymentPaidRequest;
import com.chessprod.backend.dto.ManagedStudentPaymentsOverviewResponse;
import com.chessprod.backend.dto.StudentPaymentItemResponse;
import com.chessprod.backend.dto.StudentPaymentOverviewResponse;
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

    @PostMapping("/admin/qr")
    public void saveQr(@RequestParam("image") List<MultipartFile> files) {
        studentPaymentService.saveQr(files);
    }

    @GetMapping("/qr")
    public ResponseEntity<byte[]> qr() {
        return image(studentPaymentService.getQr());
    }

    @PostMapping("/{paymentId}/proof")
    public StudentPaymentItemResponse submitProof(Authentication authentication, @PathVariable Long paymentId,
            @RequestParam("image") List<MultipartFile> files) {
        return studentPaymentService.submitProof(authentication.getName(), paymentId, files);
    }

    @GetMapping("/admin/reviews")
    public List<ManagedStudentPaymentRowResponse> reviews() {
        return studentPaymentService.reviews();
    }

    @GetMapping("/admin/{paymentId}/proof/{proofId}")
    public ResponseEntity<byte[]> proof(@PathVariable Long paymentId, @PathVariable String proofId) {
        return image(studentPaymentService.proof(paymentId, proofId));
    }

    @PatchMapping("/admin/{paymentId}/proof/{proofId}")
    public StudentPaymentItemResponse review(@PathVariable Long paymentId, @PathVariable String proofId,
            @RequestParam boolean approve, @Valid @RequestBody MarkStudentPaymentPaidRequest request) {
        return studentPaymentService.review(paymentId, proofId, approve, request);
    }

    private ResponseEntity<byte[]> image(byte[] bytes) {
        if (bytes == null) return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).contentType(MediaType.IMAGE_PNG).body(bytes);
    }
}
