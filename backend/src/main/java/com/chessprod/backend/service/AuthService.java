package com.chessprod.backend.service;

import java.util.List;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.chessprod.backend.dto.AuthResponse;
import com.chessprod.backend.dto.BatchResponse;
import com.chessprod.backend.dto.ChangePasswordRequest;
import com.chessprod.backend.dto.CreateBatchRequest;
import com.chessprod.backend.dto.CreateCoachRequest;
import com.chessprod.backend.dto.CreateStudentRequest;
import com.chessprod.backend.dto.LoginRequest;
import com.chessprod.backend.dto.SignupRequest;
import com.chessprod.backend.dto.UpdateProfileRequest;
import com.chessprod.backend.dto.UserProfileResponse;
import com.chessprod.backend.entity.Batch;
import com.chessprod.backend.entity.Role;
import com.chessprod.backend.entity.User;
import com.chessprod.backend.repository.BatchRepository;
import com.chessprod.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final BatchRepository batchRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final CustomUserDetailsService userDetailsService;
    private final JwtService jwtService;

    public UserProfileResponse createStudentByAdmin(CreateStudentRequest request) {
        Batch batch = getBatchById(request.batchId());
        return createManagedUser(
                request.firstName(),
                request.lastName(),
                request.email(),
                request.password(),
                Role.STUDENT,
                request.phoneNumber(),
                request.age(),
                batch);
    }

    public UserProfileResponse createCoachByAdmin(CreateCoachRequest request) {
        return createManagedUser(
                request.firstName(),
                request.lastName(),
                request.email(),
                request.password(),
                Role.COACH,
                request.phoneNumber(),
                null,
                null);
    }

    public BatchResponse createBatchByAdmin(CreateBatchRequest request) {
        String batchName = request.name().trim();
        if (batchRepository.existsByName(batchName)) {
            throw new IllegalArgumentException("Batch already exists with this name");
        }

        User coach = getUserById(request.coachId());
        if (coach.getRole() != Role.COACH) {
            throw new IllegalArgumentException("Selected user is not a coach");
        }

        Batch batch = Batch.builder()
                .name(batchName)
                .coach(coach)
                .build();

        return buildBatchResponse(batchRepository.save(batch));
    }

    public List<UserProfileResponse> getAllStudents() {
        return userRepository.findAllByRoleOrderByFirstNameAscLastNameAsc(Role.STUDENT).stream()
                .map(this::buildUserProfile)
                .toList();
    }

    public List<UserProfileResponse> getAllCoaches() {
        return userRepository.findAllByRoleOrderByFirstNameAscLastNameAsc(Role.COACH).stream()
                .map(this::buildUserProfile)
                .toList();
    }

    public List<BatchResponse> getAllBatches() {
        return batchRepository.findAllByOrderByNameAsc().stream()
                .map(this::buildBatchResponse)
                .toList();
    }

    public UserProfileResponse getUserProfile(String email) {
        return buildUserProfile(getUserByEmail(email));
    }

    public UserProfileResponse updateProfile(String currentEmail, UpdateProfileRequest request) {
        User user = getUserByEmail(currentEmail);
        String normalizedEmail = request.email().trim().toLowerCase();

        if (!user.getEmail().equals(normalizedEmail) && userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("User already exists with this email");
        }

        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());
        user.setEmail(normalizedEmail);
        user.setPhoneNumber(request.phoneNumber());

        return buildUserProfile(userRepository.save(user));
    }

    public void changePassword(String currentEmail, ChangePasswordRequest request) {
        User user = getUserByEmail(currentEmail);

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        if (!Boolean.TRUE.equals(user.getEnabled())) {
            throw new IllegalStateException("User account is disabled");
        }

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        return buildResponse(user, "Login successful");
    }

    public AuthResponse signup(SignupRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("User already exists with this email");
        }

        Role role = request.role() != null ? request.role() : Role.STUDENT;
        User savedUser = userRepository.save(buildUser(
                request.firstName(),
                request.lastName(),
                normalizedEmail,
                request.password(),
                role,
                request.phoneNumber(),
                null,
                null));

        return buildResponse(savedUser, "Signup successful");
    }

    private AuthResponse buildResponse(User user, String message) {
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        return AuthResponse.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .role(user.getRole())
                .token(jwtService.generateToken(userDetails))
                .message(message)
                .build();
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private Batch getBatchById(Long id) {
        return batchRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Batch not found"));
    }

    private UserProfileResponse createManagedUser(
            String firstName,
            String lastName,
            String email,
            String password,
            Role role,
            String phoneNumber,
            Integer age,
            Batch batch) {
        String normalizedEmail = email.trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("User already exists with this email");
        }

        User savedUser = userRepository.save(buildUser(
                firstName,
                lastName,
                normalizedEmail,
                password,
                role,
                phoneNumber,
                age,
                batch));

        return buildUserProfile(savedUser);
    }

    private UserProfileResponse buildUserProfile(User user) {
        return UserProfileResponse.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .role(user.getRole())
                .status(user.getStatus())
                .enabled(user.getEnabled())
                .phoneNumber(user.getPhoneNumber())
                .age(user.getAge())
                .batchId(user.getBatch() != null ? user.getBatch().getId() : null)
                .batchName(user.getBatch() != null ? user.getBatch().getName() : null)
                .build();
    }

    private BatchResponse buildBatchResponse(Batch batch) {
        return BatchResponse.builder()
                .id(batch.getId())
                .name(batch.getName())
                .coachId(batch.getCoach().getId())
                .coachName(batch.getCoach().getFirstName() + " " + batch.getCoach().getLastName())
                .build();
    }

    private User buildUser(
            String firstName,
            String lastName,
            String normalizedEmail,
            String rawPassword,
            Role role,
            String phoneNumber,
            Integer age,
            Batch batch) {
        return User.builder()
                .firstName(firstName.trim())
                .lastName(lastName.trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(rawPassword))
                .role(role)
                .phoneNumber(phoneNumber)
                .age(age)
                .batch(batch)
                .build();
    }
}
