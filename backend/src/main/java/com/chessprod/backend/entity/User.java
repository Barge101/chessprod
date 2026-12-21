package com.chessprod.backend.entity;

import java.time.LocalDateTime;

import jakarta.persistence.FetchType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "users")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String firstName;

    @Column(nullable = false, length = 50)
    private String lastName;

    @Column(nullable = false, unique = true, length = 100)
    private String email;

    @Column(nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Role role;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "ACTIVE";

    @Column(nullable = false)
    @Builder.Default
    private Boolean enabled = true;

    @Column(length = 20)
    private String phoneNumber;

    @Column(length = 20)
    private String alternatePhoneNumber;

    @Column
    private Integer age;

    @Column(length = 255)
    private String address;

    @Column(length = 100)
    private String parentName;

    @Column(length = 20)
    private String parentContact;

    @Column(unique = true, length = 50)
    private String chessComUsername;

    @Column(length = 255)
    private String chessComUrl;

    @Column(length = 255)
    private String chessComAvatar;

    @Column(length = 20)
    private String chessComTitle;

    @Column(length = 100)
    private String chessComName;

    @Column(length = 100)
    private String chessComLocation;

    @Column(length = 255)
    private String chessComCountry;

    @Column
    private Integer chessComFollowers;

    @Column
    private Long chessComJoinedAt;

    @Column
    private Long chessComLastOnlineAt;

    @Column(length = 50)
    private String chessComStatus;

    @Column(length = 50)
    private String chessComLeague;

    @Column
    private Boolean chessComStreamer;

    @Column
    private Boolean chessComVerified;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "batch_id")
    private Batch batch;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
