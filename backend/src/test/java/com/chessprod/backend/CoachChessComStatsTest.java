package com.chessprod.backend;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.chessprod.backend.dto.ChessComStatsResponse;
import com.chessprod.backend.entity.Role;
import com.chessprod.backend.entity.User;
import com.chessprod.backend.repository.UserRepository;
import com.chessprod.backend.service.AuthService;
import com.chessprod.backend.service.ChessComService;

@ExtendWith(MockitoExtension.class)
class CoachChessComStatsTest {
    @Mock UserRepository users;
    @Mock ChessComService chessCom;
    @InjectMocks AuthService auth;

    @Test
    void returnsStatsForLinkedCoach() {
        var coach = User.builder().role(Role.COACH).chessComUsername("coach123").build();
        when(users.findById(3L)).thenReturn(Optional.of(coach));
        var stats = new ChessComStatsResponse("coach123", List.of());
        when(chessCom.fetchStats("coach123")).thenReturn(stats);
        assertSame(stats, auth.getCoachChessComStatsByAdmin(3L));
    }

    @Test
    void skipsLookupForUnlinkedCoachOrStudentId() {
        when(users.findById(3L)).thenReturn(Optional.of(User.builder().role(Role.COACH).build()));
        when(users.findById(4L)).thenReturn(Optional.of(User.builder().role(Role.STUDENT).chessComUsername("student123").build()));
        assertThrows(IllegalArgumentException.class, () -> auth.getCoachChessComStatsByAdmin(3L));
        assertThrows(IllegalArgumentException.class, () -> auth.getCoachChessComStatsByAdmin(4L));
        verifyNoInteractions(chessCom);
    }
}
