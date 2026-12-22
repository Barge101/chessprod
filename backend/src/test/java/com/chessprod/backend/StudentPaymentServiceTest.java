package com.chessprod.backend;

import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.util.List;
import java.util.Optional;
import javax.imageio.ImageIO;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.multipart.MultipartFile;

import com.chessprod.backend.dto.MarkStudentPaymentPaidRequest;
import com.chessprod.backend.entity.*;
import com.chessprod.backend.repository.*;
import com.chessprod.backend.service.StudentPaymentService;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class StudentPaymentServiceTest {
    private final UserRepository users = mock(UserRepository.class);
    private final StudentPaymentRepository payments = mock(StudentPaymentRepository.class);
    private final PaymentImageRepository images = mock(PaymentImageRepository.class);
    private final StudentPaymentService service = new StudentPaymentService(mock(BatchRepository.class), payments, users, images);
    private final User student = User.builder().id(7L).role(Role.STUDENT).build();
    private final StudentPayment fee = StudentPayment.builder().id(1L).student(student).dueDate(java.time.LocalDate.now()).amountInPaise(50000).build();
    private final MarkStudentPaymentPaidRequest note = new MarkStudentPaymentPaidRequest("Reviewed");

    StudentPaymentServiceTest() {
        when(users.findByEmail("student")).thenReturn(Optional.of(student));
        when(payments.findLockedById(1L)).thenReturn(Optional.of(fee));
        when(payments.save(fee)).thenReturn(fee);
        when(payments.findAllByStudentOrderByCreatedAtDesc(student)).thenReturn(List.of(fee));
    }

    @Test
    void reviewResubmitAndApprove() throws Exception {
        var output = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(10, 10, BufferedImage.TYPE_INT_RGB), "png", output);
        List<MultipartFile> files = List.of(new MockMultipartFile("image", output.toByteArray()));
        service.submitProof("student", 1L, files);
        String first = fee.getProofId();
        assertNotNull(first);
        assertEquals(StudentPaymentStatus.IN_REVIEW, fee.getStatus());
        assertEquals(50000, service.getStudentPaymentOverview("student").summary().pendingInPaise());
        assertThrows(IllegalStateException.class, () -> service.submitProof("student", 1L, files));
        assertThrows(IllegalStateException.class, () -> service.markPaymentPaidByAdmin(1L, note));
        service.review(1L, first, false, note);
        verify(images).deleteById(first);
        assertEquals(StudentPaymentStatus.PENDING, fee.getStatus());
        assertEquals("Reviewed", fee.getAdminComment());
        service.submitProof("student", 1L, files);
        assertThrows(IllegalStateException.class, () -> service.review(1L, first, true, note));
        String second = fee.getProofId();
        service.review(1L, second, true, note);
        verify(images).deleteById(second);
        assertEquals(PaymentMethod.UPI, fee.getMethod());
        assertEquals(StudentPaymentStatus.PAID, fee.getStatus());
        assertEquals(50000, service.getStudentPaymentOverview("student").summary().totalPaidInPaise());
        assertThrows(IllegalStateException.class, () -> service.submitProof("student", 1L, files));
    }

    @Test
    void rejectInvalidDuplicateOrUnownedProof() {
        MultipartFile bad = new MockMultipartFile("image", "file.png", "image/png", new byte[]{1});
        assertThrows(IllegalArgumentException.class, () -> service.submitProof("student", 1L, List.of(bad)));
        assertThrows(IllegalArgumentException.class, () -> service.submitProof("student", 1L, List.of(bad, bad)));
        fee.setStudent(User.builder().id(8L).build());
        var ex = assertThrows(IllegalArgumentException.class, () -> service.submitProof("student", 1L, List.of(bad)));
        assertEquals("Payment not found", ex.getMessage());
        verifyNoInteractions(images);
    }
}
