package com.chessprod.backend.service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.Base64;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.chessprod.backend.dto.CreateStudentPaymentOrderResponse;
import com.chessprod.backend.dto.MarkStudentPaymentPaidRequest;
import com.chessprod.backend.dto.ManagedStudentPaymentBatchResponse;
import com.chessprod.backend.dto.ManagedStudentPaymentRowResponse;
import com.chessprod.backend.dto.ManagedStudentPaymentsOverviewResponse;
import com.chessprod.backend.dto.StudentPaymentItemResponse;
import com.chessprod.backend.dto.StudentPaymentOverviewResponse;
import com.chessprod.backend.dto.StudentPaymentSummaryResponse;
import com.chessprod.backend.dto.VerifyStudentPaymentRequest;
import com.chessprod.backend.entity.Batch;
import com.chessprod.backend.entity.PaymentMethod;
import com.chessprod.backend.entity.Role;
import com.chessprod.backend.entity.StudentPayment;
import com.chessprod.backend.entity.StudentPaymentStatus;
import com.chessprod.backend.entity.User;
import com.chessprod.backend.repository.BatchRepository;
import com.chessprod.backend.repository.StudentPaymentRepository;
import com.chessprod.backend.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class StudentPaymentService {

    private static final String RAZORPAY_ORDERS_URL = "https://api.razorpay.com/v1/orders";

    private final BatchRepository batchRepository;
    private final StudentPaymentRepository studentPaymentRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    @Value("${app.razorpay.key-id:}")
    private String razorpayKeyId;

    @Value("${app.razorpay.key-secret:}")
    private String razorpayKeySecret;

    private final HttpClient httpClient = HttpClient.newHttpClient();

    public ManagedStudentPaymentsOverviewResponse getManagedStudentPaymentsOverviewForAdmin() {
        return buildManagedStudentPaymentsOverview(batchRepository.findAllByOrderByNameAsc());
    }

    public ManagedStudentPaymentsOverviewResponse getManagedStudentPaymentsOverviewForCoach(String email) {
        User coach = getUserByEmail(email);
        if (coach.getRole() != Role.COACH) {
            throw new IllegalStateException("Only coach accounts can access coach student payments");
        }

        return buildManagedStudentPaymentsOverview(batchRepository.findAllByCoachIdOrderByNameAsc(coach.getId()));
    }

    public StudentPaymentOverviewResponse getStudentPaymentOverview(String email) {
        User student = getStudentByEmail(email);
        ensureCurrentMonthPendingPayment(student);

        List<StudentPayment> allPayments = studentPaymentRepository.findAllByStudentOrderByCreatedAtDesc(student);
        List<StudentPayment> pendingPayments = allPayments.stream()
                .filter(payment -> payment.getStatus() == StudentPaymentStatus.PENDING)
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
        StudentPayment payment = studentPaymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Payment request not found"));

        if (payment.getStatus() == StudentPaymentStatus.PAID) {
            return buildItemResponse(payment);
        }

        payment.setStatus(StudentPaymentStatus.PAID);
        payment.setMethod(PaymentMethod.CASH);
        payment.setAdminComment(request.comment().trim());
        payment.setPaidAt(LocalDateTime.now());
        payment.setRazorpayOrderId(null);
        payment.setRazorpayPaymentId(null);
        payment.setRazorpaySignature(null);
        payment.setReceipt(null);

        return buildItemResponse(studentPaymentRepository.save(payment));
    }

    public CreateStudentPaymentOrderResponse createOrder(String email, Long paymentId) {
        User student = getStudentByEmail(email);
        StudentPayment payment = studentPaymentRepository.findByIdAndStudent(paymentId, student)
                .orElseThrow(() -> new IllegalArgumentException("Payment request not found"));

        if (payment.getStatus() != StudentPaymentStatus.PENDING) {
            throw new IllegalStateException("This payment is no longer pending");
        }

        if (razorpayKeyId.isBlank() || razorpayKeySecret.isBlank()) {
            throw new IllegalStateException("Razorpay is not configured yet. Please add the backend Razorpay keys.");
        }

        try {
            String receipt = buildReceipt(payment);
            String payload = objectMapper.writeValueAsString(java.util.Map.of(
                    "amount", payment.getAmountInPaise(),
                    "currency", payment.getCurrency(),
                    "receipt", receipt));

            String basicAuth = Base64.getEncoder()
                    .encodeToString((razorpayKeyId + ":" + razorpayKeySecret).getBytes(StandardCharsets.UTF_8));

            HttpRequest request = HttpRequest.newBuilder(URI.create(RAZORPAY_ORDERS_URL))
                    .header("Authorization", "Basic " + basicAuth)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(payload))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalStateException("Unable to create Razorpay order right now");
            }

            JsonNode json = objectMapper.readTree(response.body());
            String razorpayOrderId = json.path("id").asText();
            if (razorpayOrderId == null || razorpayOrderId.isBlank()) {
                throw new IllegalStateException("Razorpay order response was incomplete");
            }

            payment.setReceipt(receipt);
            payment.setRazorpayOrderId(razorpayOrderId);
            studentPaymentRepository.save(payment);

            return CreateStudentPaymentOrderResponse.builder()
                    .paymentId(payment.getId())
                    .razorpayOrderId(razorpayOrderId)
                    .keyId(razorpayKeyId)
                    .amountInPaise(payment.getAmountInPaise())
                    .currency(payment.getCurrency())
                    .studentName((student.getFirstName() + " " + student.getLastName()).trim())
                    .studentEmail(student.getEmail())
                    .description(payment.getDescription())
                    .build();
        } catch (IllegalStateException exception) {
            throw exception;
        } catch (Exception exception) {
            throw new IllegalStateException("Unable to create Razorpay order right now");
        }
    }

    public StudentPaymentItemResponse verifyPayment(String email, Long paymentId, VerifyStudentPaymentRequest request) {
        User student = getStudentByEmail(email);
        StudentPayment payment = studentPaymentRepository.findByIdAndStudent(paymentId, student)
                .orElseThrow(() -> new IllegalArgumentException("Payment request not found"));

        if (payment.getStatus() == StudentPaymentStatus.PAID) {
            return buildItemResponse(payment);
        }

        if (payment.getRazorpayOrderId() == null || !payment.getRazorpayOrderId().equals(request.razorpayOrderId())) {
            throw new IllegalArgumentException("Razorpay order mismatch");
        }

        if (!isSignatureValid(request.razorpayOrderId(), request.razorpayPaymentId(), request.razorpaySignature())) {
            throw new IllegalArgumentException("Unable to verify Razorpay payment signature");
        }

        payment.setStatus(StudentPaymentStatus.PAID);
        payment.setMethod(PaymentMethod.RAZORPAY);
        payment.setRazorpayPaymentId(request.razorpayPaymentId());
        payment.setRazorpaySignature(request.razorpaySignature());
        payment.setPaidAt(LocalDateTime.now());

        return buildItemResponse(studentPaymentRepository.save(payment));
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

    private ManagedStudentPaymentsOverviewResponse buildManagedStudentPaymentsOverview(List<Batch> batches) {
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
                .filter(batch -> !batch.payments().isEmpty())
                .toList();

        for (ManagedStudentPaymentBatchResponse batch : batchResponses) {
            for (ManagedStudentPaymentRowResponse payment : batch.payments()) {
                if (payment.status() == StudentPaymentStatus.PAID) {
                    totalCollectedInPaise += payment.amountInPaise();
                } else if (payment.status() == StudentPaymentStatus.PENDING) {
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

        StudentPayment existingPayment = studentPaymentRepository.findByStudentAndMonthKey(student, monthKey).orElse(null);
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

    private String buildReceipt(StudentPayment payment) {
        return "cp_" + payment.getStudent().getId() + "_" + payment.getMonthKey().replace("-", "") + "_" + payment.getId();
    }

    private boolean isSignatureValid(String razorpayOrderId, String razorpayPaymentId, String razorpaySignature) {
        try {
            Mac sha256Hmac = Mac.getInstance("HmacSHA256");
            sha256Hmac.init(new SecretKeySpec(razorpayKeySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            String payload = razorpayOrderId + "|" + razorpayPaymentId;
            byte[] digest = sha256Hmac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            byte[] expected = toHex(digest).getBytes(StandardCharsets.UTF_8);
            byte[] actual = razorpaySignature.getBytes(StandardCharsets.UTF_8);
            return MessageDigest.isEqual(expected, actual);
        } catch (Exception exception) {
            return false;
        }
    }

    private String toHex(byte[] bytes) {
        StringBuilder builder = new StringBuilder(bytes.length * 2);
        for (byte current : bytes) {
            builder.append(String.format("%02x", current));
        }
        return builder.toString();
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
