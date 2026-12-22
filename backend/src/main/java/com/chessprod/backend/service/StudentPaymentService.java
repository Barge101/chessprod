package com.chessprod.backend.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.chessprod.backend.dto.MarkStudentPaymentPaidRequest;
import com.chessprod.backend.dto.ManagedStudentPaymentBatchResponse;
import com.chessprod.backend.dto.ManagedStudentPaymentRowResponse;
import com.chessprod.backend.dto.ManagedStudentPaymentsOverviewResponse;
import com.chessprod.backend.dto.StudentPaymentItemResponse;
import com.chessprod.backend.dto.StudentPaymentOverviewResponse;
import com.chessprod.backend.dto.StudentPaymentSummaryResponse;
import com.chessprod.backend.entity.Batch;
import com.chessprod.backend.entity.PaymentImage;
import com.chessprod.backend.entity.PaymentMethod;
import com.chessprod.backend.entity.Role;
import com.chessprod.backend.entity.StudentPayment;
import com.chessprod.backend.entity.StudentPaymentStatus;
import com.chessprod.backend.entity.User;
import com.chessprod.backend.repository.BatchRepository;
import com.chessprod.backend.repository.PaymentImageRepository;
import com.chessprod.backend.repository.StudentPaymentRepository;
import com.chessprod.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@Transactional
@RequiredArgsConstructor
public class StudentPaymentService {

    private static final String QR_KEY = "academy-qr";

    private final BatchRepository batchRepository;
    private final StudentPaymentRepository studentPaymentRepository;
    private final UserRepository userRepository;
    private final PaymentImageRepository images;

    public ManagedStudentPaymentsOverviewResponse getManagedStudentPaymentsOverviewForAdmin() {
        return buildManagedStudentPaymentsOverview(batchRepository.findAllByOrderByNameAsc(), true);
    }

    public ManagedStudentPaymentsOverviewResponse getManagedStudentPaymentsOverviewForCoach(String email) {
        User coach = getUserByEmail(email);
        if (coach.getRole() != Role.COACH) {
            throw new IllegalStateException("Only coach accounts can access coach student payments");
        }

        return buildManagedStudentPaymentsOverview(batchRepository.findAllByCoachIdOrderByNameAsc(coach.getId()), false);
    }

    public StudentPaymentOverviewResponse getStudentPaymentOverview(String email) {
        User student = getStudentByEmail(email);
        ensureCurrentMonthPendingPayment(student);

        List<StudentPayment> allPayments = studentPaymentRepository.findAllByStudentOrderByCreatedAtDesc(student);
        List<StudentPayment> pendingPayments = allPayments.stream()
                .filter(payment -> payment.getStatus() == StudentPaymentStatus.PENDING || payment.getStatus() == StudentPaymentStatus.IN_REVIEW)
                .sorted(Comparator.comparing(StudentPayment::getDueDate))
                .toList();
        List<StudentPayment> paymentHistory = allPayments.stream()
                .filter(payment -> payment.getStatus() == StudentPaymentStatus.PAID)
                .sorted(Comparator.comparing(StudentPayment::getPaidAt, Comparator.nullsLast(Comparator.reverseOrder()))
                        .thenComparing(StudentPayment::getCreatedAt, Comparator.reverseOrder()))
                .toList();

        int totalPaidInPaise = paymentHistory.stream()
                .mapToInt(StudentPayment::getAmountInPaise)
                .sum();
        int pendingInPaise = pendingPayments.stream()
                .mapToInt(StudentPayment::getAmountInPaise)
                .sum();
        LocalDate nextDueDate = pendingPayments.stream()
                .map(StudentPayment::getDueDate)
                .min(LocalDate::compareTo)
                .orElse(null);

        return StudentPaymentOverviewResponse.builder()
                .summary(StudentPaymentSummaryResponse.builder()
                        .totalPaidInPaise(totalPaidInPaise)
                        .pendingInPaise(pendingInPaise)
                        .nextDueDate(nextDueDate)
                        .build())
                .pendingPayments(pendingPayments.stream().map(this::buildItemResponse).toList())
                .paymentHistory(paymentHistory.stream().map(this::buildItemResponse).toList())
                .build();
    }

    public StudentPaymentItemResponse markPaymentPaidByAdmin(Long paymentId, MarkStudentPaymentPaidRequest request) {
        StudentPayment payment = lockedPayment(paymentId);
        requireStatus(payment, StudentPaymentStatus.PENDING);
        return markPaid(payment, PaymentMethod.CASH, request);
    }

    private StudentPaymentItemResponse markPaid(StudentPayment payment, PaymentMethod method, MarkStudentPaymentPaidRequest request) {
        payment.setStatus(StudentPaymentStatus.PAID);
        payment.setMethod(method);
        payment.setAdminComment(request.comment().trim());
        payment.setPaidAt(LocalDateTime.now());
        payment.setRazorpayOrderId(null);
        payment.setRazorpayPaymentId(null);
        payment.setRazorpaySignature(null);
        payment.setReceipt(null);

        return buildItemResponse(studentPaymentRepository.save(payment));
    }

    public void saveQr(List<MultipartFile> files) {
        images.save(new PaymentImage(QR_KEY, PaymentImages.singlePng(files)));
    }

    public byte[] getQr() {
        return images.findById(QR_KEY).map(PaymentImage::getContent).orElse(null);
    }

    public StudentPaymentItemResponse submitProof(String email, Long id, List<MultipartFile> files) {
        User student = getStudentByEmail(email);
        StudentPayment payment = lockedPayment(id);
        if (!payment.getStudent().getId().equals(student.getId())) {
            throw new IllegalArgumentException("Payment not found");
        }
        requireStatus(payment, StudentPaymentStatus.PENDING);
        String proofId = UUID.randomUUID().toString();
        images.save(new PaymentImage(proofId, PaymentImages.singlePng(files)));
        payment.setProofId(proofId);
        payment.setStatus(StudentPaymentStatus.IN_REVIEW);
        payment.setMethod(PaymentMethod.UPI);
        payment.setAdminComment(null);
        return buildItemResponse(payment);
    }

    public List<ManagedStudentPaymentRowResponse> reviews() {
        return studentPaymentRepository.findAllByStatusOrderByUpdatedAtAsc(StudentPaymentStatus.IN_REVIEW)
                .stream().map(this::buildManagedRowResponse).toList();
    }

    public byte[] proof(Long id, String proofId) {
        checkProof(lockedPayment(id), proofId);
        return images.findById(proofId).orElseThrow().getContent();
    }

    public StudentPaymentItemResponse review(Long id, String proofId, boolean approve, MarkStudentPaymentPaidRequest request) {
        StudentPayment payment = lockedPayment(id);
        checkProof(payment, proofId);
        // Keep only the active submission. Never reuse an old review for a replacement.
        images.deleteById(proofId);
        payment.setProofId(null);
        if (approve) return markPaid(payment, PaymentMethod.UPI, request);
        payment.setStatus(StudentPaymentStatus.PENDING);
        payment.setMethod(null);
        payment.setAdminComment(request.comment().trim());
        return buildItemResponse(payment);
    }

    private StudentPayment lockedPayment(Long id) {
        return studentPaymentRepository.findLockedById(id)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found"));
    }

    private void checkProof(StudentPayment payment, String proofId) {
        requireStatus(payment, StudentPaymentStatus.IN_REVIEW);
        if (!proofId.equals(payment.getProofId())) throw new IllegalStateException("Screenshot changed. Refresh and review again.");
    }

    private void requireStatus(StudentPayment payment, StudentPaymentStatus expected) {
        if (payment.getStatus() != expected) throw new IllegalStateException("Payment status changed. Refresh and try again.");
    }

    private User getStudentByEmail(String email) {
        User user = getUserByEmail(email);
        if (user.getRole() != Role.STUDENT) {
            throw new IllegalStateException("Only student accounts can access student payments");
        }
        return user;
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private ManagedStudentPaymentsOverviewResponse buildManagedStudentPaymentsOverview(List<Batch> batches, boolean includeEmptyBatches) {
        YearMonth currentMonth = YearMonth.now();
        String monthKey = currentMonth.toString();
        int totalCollectedInPaise = 0;
        int pendingInPaise = 0;

        List<ManagedStudentPaymentBatchResponse> batchResponses = batches.stream()
                .map(batch -> {
                    List<ManagedStudentPaymentRowResponse> rows = userRepository.findAllByBatchIdOrderByFirstNameAscLastNameAsc(batch.getId())
                            .stream()
                            .map(student -> {
                                if (student.getBatch() != null && student.getBatch().getMonthlyFeeInr() != null
                                        && student.getBatch().getMonthlyFeeInr() > 0) {
                                    ensureCurrentMonthPendingPayment(student);
                                }

                                Optional<StudentPayment> payment = studentPaymentRepository.findByStudentAndMonthKey(student, monthKey);
                                if (payment.isEmpty()) {
                                    return null;
                                }

                                return buildManagedRowResponse(payment.get());
                            })
                            .filter(java.util.Objects::nonNull)
                            .toList();

                    return ManagedStudentPaymentBatchResponse.builder()
                            .batchId(batch.getId())
                            .batchName(batch.getName())
                            .coachName((batch.getCoach().getFirstName() + " " + batch.getCoach().getLastName()).trim())
                            .schedule(batch.getTimeSlot() != null ? batch.getTimeSlot() : "Schedule TBD")
                            .payments(rows)
                            .build();
                })
                .filter(batch -> includeEmptyBatches || !batch.payments().isEmpty())
                .toList();

        for (ManagedStudentPaymentBatchResponse batch : batchResponses) {
            for (ManagedStudentPaymentRowResponse payment : batch.payments()) {
                if (payment.status() == StudentPaymentStatus.PAID) {
                    totalCollectedInPaise += payment.amountInPaise();
                } else if (payment.status() == StudentPaymentStatus.PENDING || payment.status() == StudentPaymentStatus.IN_REVIEW) {
                    pendingInPaise += payment.amountInPaise();
                }
            }
        }

        return ManagedStudentPaymentsOverviewResponse.builder()
                .monthKey(monthKey)
                .totalCollectedInPaise(totalCollectedInPaise)
                .pendingInPaise(pendingInPaise)
                .batches(batchResponses)
                .build();
    }

    private void ensureCurrentMonthPendingPayment(User student) {
        if (student.getBatch() == null) {
            return;
        }

        YearMonth currentMonth = YearMonth.now();
        String monthKey = currentMonth.toString();
        if (student.getBatch().getMonthlyFeeInr() == null || student.getBatch().getMonthlyFeeInr() <= 0) {
            throw new IllegalStateException("Monthly fee is not configured for your batch yet");
        }

        int configuredMonthlyFeeInr = student.getBatch().getMonthlyFeeInr();
        int configuredAmountInPaise = configuredMonthlyFeeInr * 100;
        String batchName = student.getBatch().getName();
        String monthName = currentMonth.getMonth().getDisplayName(TextStyle.FULL, Locale.ENGLISH);
        String configuredDescription = monthName + " Fee - " + batchName;
        LocalDate configuredDueDate = currentMonth.atDay(1);

        StudentPayment existingPayment = studentPaymentRepository.findLockedByStudentAndMonthKey(student, monthKey).orElse(null);
        if (existingPayment != null) {
            if (existingPayment.getStatus() == StudentPaymentStatus.PENDING) {
                boolean detailsChanged = existingPayment.getAmountInPaise() != configuredAmountInPaise
                        || !configuredDescription.equals(existingPayment.getDescription())
                        || !configuredDueDate.equals(existingPayment.getDueDate());

                existingPayment.setAmountInPaise(configuredAmountInPaise);
                existingPayment.setDescription(configuredDescription);
                existingPayment.setDueDate(configuredDueDate);

                if (detailsChanged) {
                    existingPayment.setReceipt(null);
                    existingPayment.setRazorpayOrderId(null);
                    existingPayment.setRazorpayPaymentId(null);
                    existingPayment.setRazorpaySignature(null);
                    existingPayment.setMethod(null);
                }

                studentPaymentRepository.save(existingPayment);
            }
            return;
        }

        StudentPayment payment = StudentPayment.builder()
                .student(student)
                .description(configuredDescription)
                .amountInPaise(configuredAmountInPaise)
                .currency("INR")
                .status(StudentPaymentStatus.PENDING)
                .monthKey(monthKey)
                .dueDate(configuredDueDate)
                .build();

        studentPaymentRepository.save(payment);
    }

    private StudentPaymentItemResponse buildItemResponse(StudentPayment payment) {
        return StudentPaymentItemResponse.builder()
                .id(payment.getId())
                .paymentCode("PAY-" + String.format("%03d", payment.getId()))
                .description(payment.getDescription())
                .amountInPaise(payment.getAmountInPaise())
                .currency(payment.getCurrency())
                .status(payment.getStatus())
                .method(payment.getMethod())
                .adminComment(payment.getAdminComment())
                .dueDate(payment.getDueDate())
                .paidAt(payment.getPaidAt())
                .createdAt(payment.getCreatedAt())
                .build();
    }

    private ManagedStudentPaymentRowResponse buildManagedRowResponse(StudentPayment payment) {
        return ManagedStudentPaymentRowResponse.builder()
                .paymentId(payment.getId())
                .proofId(payment.getProofId())
                .description(payment.getDescription())
                .paymentCode("PAY-" + String.format("%03d", payment.getId()))
                .studentId(payment.getStudent().getId())
                .studentName((payment.getStudent().getFirstName() + " " + payment.getStudent().getLastName()).trim())
                .amountInPaise(payment.getAmountInPaise())
                .currency(payment.getCurrency())
                .status(payment.getStatus())
                .method(payment.getMethod())
                .adminComment(payment.getAdminComment())
                .dueDate(payment.getDueDate())
                .paidAt(payment.getPaidAt())
                .createdAt(payment.getCreatedAt())
                .build();
    }
}
