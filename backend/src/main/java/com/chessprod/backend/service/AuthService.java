package com.chessprod.backend.service;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.chessprod.backend.dto.AuthResponse;
import com.chessprod.backend.dto.BatchResponse;
import com.chessprod.backend.dto.BatchStudentResponse;
import com.chessprod.backend.dto.ChangePasswordRequest;
import com.chessprod.backend.dto.ChessComProfile;
import com.chessprod.backend.dto.ChessComStatsResponse;
import com.chessprod.backend.dto.CreateBatchRequest;
import com.chessprod.backend.dto.CreateCoachRequest;
import com.chessprod.backend.dto.CreateStudentRequest;
import com.chessprod.backend.dto.LoginRequest;
import com.chessprod.backend.dto.SignupRequest;
import com.chessprod.backend.dto.UpdateBatchRequest;
import com.chessprod.backend.dto.UpdateCoachRequest;
import com.chessprod.backend.dto.UpdateProfileRequest;
import com.chessprod.backend.dto.UpdateStudentRequest;
import com.chessprod.backend.dto.UserProfileResponse;
import com.chessprod.backend.entity.Batch;
import com.chessprod.backend.entity.BatchType;
import com.chessprod.backend.entity.Role;
import com.chessprod.backend.entity.User;
import com.chessprod.backend.repository.AttendanceRecordRepository;
import com.chessprod.backend.repository.BatchRepository;
import com.chessprod.backend.repository.StudentPaymentRepository;
import com.chessprod.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AttendanceRecordRepository attendanceRecordRepository;
    private final BatchRepository batchRepository;
    private final UserRepository userRepository;
    private final StudentPaymentRepository studentPaymentRepository;
    private final PasswordEncoder passwordEncoder;
    private final CustomUserDetailsService userDetailsService;
    private final JwtService jwtService;
    private final ChessComService chessComService;

    public UserProfileResponse createStudentByAdmin(CreateStudentRequest request) {
        return createManagedUser(
                request.firstName(),
                request.lastName(),
                request.email(),
                request.password(),
                Role.STUDENT,
                request.phoneNumber(),
                request.alternatePhoneNumber(),
                request.age(),
                request.address(),
                request.parentName(),
                request.parentContact(),
                request.chessComUsername(),
                null);
    }

    public UserProfileResponse createCoachByAdmin(CreateCoachRequest request) {
        return createManagedUser(
                request.firstName(),
                request.lastName(),
                request.email(),
                request.password(),
                Role.COACH,
                request.phoneNumber(),
                request.alternatePhoneNumber(),
                null,
                request.address(),
                null,
                null,
                request.chessComUsername(),
                null);
    }

    public UserProfileResponse createStudentByCoach(String coachEmail, CreateStudentRequest request) {
        User coach = getUserByEmail(coachEmail);
        if (coach.getRole() != Role.COACH) {
            throw new IllegalArgumentException("Selected user is not a coach");
        }

        return createManagedUser(
                request.firstName(),
                request.lastName(),
                request.email(),
                request.password(),
                Role.STUDENT,
                request.phoneNumber(),
                request.alternatePhoneNumber(),
                request.age(),
                request.address(),
                request.parentName(),
                request.parentContact(),
                request.chessComUsername(),
                null);
    }

    public UserProfileResponse updateStudentByAdmin(Long studentId, UpdateStudentRequest request) {
        User student = getStudentById(studentId);
        String normalizedEmail = request.email().trim().toLowerCase();

        if (!student.getEmail().equals(normalizedEmail) && userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("User already exists with this email");
        }
        ChessComProfile chessComProfile = resolveChessComProfileForStudent(student, request.chessComUsername());

        student.setFirstName(request.firstName().trim());
        student.setLastName(request.lastName().trim());
        student.setEmail(normalizedEmail);
        student.setAge(request.age());
        student.setPhoneNumber(normalizeOptional(request.phoneNumber()));
        if (request.alternatePhoneNumber() != null) {
            student.setAlternatePhoneNumber(normalizeOptional(request.alternatePhoneNumber()));
        }
        student.setAddress(normalizeOptional(request.address()));
        student.setParentName(normalizeOptional(request.parentName()));
        student.setParentContact(normalizeOptional(request.parentContact()));
        applyChessComProfile(student, chessComProfile);

        return buildUserProfile(userRepository.save(student));
    }

    public UserProfileResponse updateCoachByAdmin(Long coachId, UpdateCoachRequest request) {
        User coach = getCoachById(coachId);
        String normalizedEmail = request.email().trim().toLowerCase();

        if (!coach.getEmail().equals(normalizedEmail) && userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("User already exists with this email");
        }

        ChessComProfile chessComProfile = resolveChessComProfile(coach, request.chessComUsername(), Role.COACH);

        coach.setFirstName(request.firstName().trim());
        coach.setLastName(request.lastName().trim());
        coach.setEmail(normalizedEmail);
        coach.setPhoneNumber(normalizeOptional(request.phoneNumber()));
        if (request.alternatePhoneNumber() != null) {
            coach.setAlternatePhoneNumber(normalizeOptional(request.alternatePhoneNumber()));
        }
        coach.setAddress(normalizeOptional(request.address()));
        applyChessComProfile(coach, chessComProfile);

        return buildUserProfile(userRepository.save(coach));
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getStudentByAdmin(Long studentId) {
        return buildUserProfile(getStudentById(studentId));
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getStudentByCoach(String coachEmail, Long studentId) {
        User coach = getUserByEmail(coachEmail);
        if (coach.getRole() != Role.COACH) {
            throw new IllegalArgumentException("Selected user is not a coach");
        }

        User student = getStudentById(studentId);
        ensureCoachCanManageStudent(coach, student);
        return buildUserProfile(student);
    }

    @Transactional(readOnly = true)
    public ChessComStatsResponse getCoachChessComStatsByAdmin(Long coachId) {
        return getChessComStats(getCoachById(coachId));
    }

    @Transactional(readOnly = true)
    public ChessComStatsResponse getStudentChessComStatsByAdmin(Long studentId) {
        User student = getStudentById(studentId);
        return getChessComStats(student);
    }

    @Transactional(readOnly = true)
    public ChessComStatsResponse getStudentChessComStatsByCoach(String coachEmail, Long studentId) {
        User coach = getUserByEmail(coachEmail);
        if (coach.getRole() != Role.COACH) {
            throw new IllegalArgumentException("Selected user is not a coach");
        }

        User student = getStudentById(studentId);
        ensureCoachCanManageStudent(coach, student);
        return getChessComStats(student);
    }

    public UserProfileResponse updateStudentByCoach(String coachEmail, Long studentId, UpdateStudentRequest request) {
        User coach = getUserByEmail(coachEmail);
        if (coach.getRole() != Role.COACH) {
            throw new IllegalArgumentException("Selected user is not a coach");
        }

        User student = getStudentById(studentId);
        ensureCoachCanManageStudent(coach, student);

        String normalizedEmail = request.email().trim().toLowerCase();
        if (!student.getEmail().equals(normalizedEmail) && userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("User already exists with this email");
        }
        ChessComProfile chessComProfile = resolveChessComProfileForStudent(student, request.chessComUsername());

        student.setFirstName(request.firstName().trim());
        student.setLastName(request.lastName().trim());
        student.setEmail(normalizedEmail);
        student.setAge(request.age());
        student.setPhoneNumber(normalizeOptional(request.phoneNumber()));
        if (request.alternatePhoneNumber() != null) {
            student.setAlternatePhoneNumber(normalizeOptional(request.alternatePhoneNumber()));
        }
        student.setAddress(normalizeOptional(request.address()));
        student.setParentName(normalizeOptional(request.parentName()));
        student.setParentContact(normalizeOptional(request.parentContact()));
        applyChessComProfile(student, chessComProfile);

        return buildUserProfile(userRepository.save(student));
    }

    public void deleteStudentByAdmin(Long studentId) {
        User student = getStudentById(studentId);
        if (studentPaymentRepository.existsByStudent(student)) {
            throw new IllegalStateException("This student has payment records and cannot be deleted");
        }

        userRepository.delete(student);
    }

    public void deleteCoachByAdmin(Long coachId) {
        User coach = getCoachById(coachId);
        if (!batchRepository.findAllByCoachIdOrderByNameAsc(coachId).isEmpty()) {
            throw new IllegalStateException("This coach still has batches assigned and cannot be deleted");
        }

        userRepository.delete(coach);
    }

    public void deleteStudentByCoach(String coachEmail, Long studentId) {
        User coach = getUserByEmail(coachEmail);
        if (coach.getRole() != Role.COACH) {
            throw new IllegalArgumentException("Selected user is not a coach");
        }

        User student = getStudentById(studentId);
        ensureCoachCanManageStudent(coach, student);
        if (studentPaymentRepository.existsByStudent(student)) {
            throw new IllegalStateException("This student has payment records and cannot be deleted");
        }

        userRepository.delete(student);
    }

    @Transactional
    public BatchResponse createBatchByAdmin(CreateBatchRequest request) {
        if (request.coachId() == null) {
            throw new IllegalArgumentException("Coach id is required");
        }

        User coach = getUserById(request.coachId());
        if (coach.getRole() != Role.COACH) {
            throw new IllegalArgumentException("Selected user is not a coach");
        }

        return createBatchForCoach(
                coach,
                request.name(),
                request.type(),
                request.timeSlot(),
                request.studentLimit(),
                request.monthlyFeeInr(),
                request.studentIds());
    }

    @Transactional
    public BatchResponse updateBatchByAdmin(Long batchId, UpdateBatchRequest request) {
        Batch batch = getBatchById(batchId);
        return updateBatchForCoach(
                batch,
                request.name(),
                request.type(),
                request.timeSlot(),
                request.studentLimit(),
                request.monthlyFeeInr(),
                request.studentIds());
    }

    @Transactional
    public void deleteBatchByAdmin(Long batchId) {
        Batch batch = getBatchById(batchId);
        attendanceRecordRepository.deleteAllByBatchId(batchId);
        List<User> assignedStudents = userRepository.findAllByBatchId(batchId);
        for (User student : assignedStudents) {
            student.setBatch(null);
        }
        userRepository.saveAll(assignedStudents);
        batchRepository.delete(batch);
    }

    @Transactional
    public void deleteBatchByCoach(String coachEmail, Long batchId) {
        User coach = getUserByEmail(coachEmail);
        if (coach.getRole() != Role.COACH) {
            throw new IllegalArgumentException("Selected user is not a coach");
        }

        Batch batch = getBatchById(batchId);
        ensureCoachOwnsBatch(coach, batch);

        attendanceRecordRepository.deleteAllByBatchId(batchId);
        List<User> assignedStudents = userRepository.findAllByBatchId(batchId);
        for (User student : assignedStudents) {
            student.setBatch(null);
        }
        userRepository.saveAll(assignedStudents);
        batchRepository.delete(batch);
    }

    @Transactional(readOnly = true)
    public List<UserProfileResponse> getAllStudents() {
        return userRepository.findAllByRoleOrderByFirstNameAscLastNameAsc(Role.STUDENT).stream()
                .map(this::buildUserProfile)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<UserProfileResponse> getAllCoaches() {
        return userRepository.findAllByRoleOrderByFirstNameAscLastNameAsc(Role.COACH).stream()
                .map(this::buildUserProfile)
                .toList();
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getCoachByAdmin(Long coachId) {
        return buildUserProfile(getCoachById(coachId));
    }

    @Transactional(readOnly = true)
    public List<BatchResponse> getAllBatches() {
        return batchRepository.findAllByOrderByNameAsc().stream()
                .map(this::buildBatchResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BatchResponse> getBatchesForCoach(String coachEmail) {
        User coach = getUserByEmail(coachEmail);
        if (coach.getRole() != Role.COACH) {
            throw new IllegalArgumentException("Selected user is not a coach");
        }

        return batchRepository.findAllByCoachIdOrderByNameAsc(coach.getId()).stream()
                .map(this::buildBatchResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<UserProfileResponse> getManageableStudentsForCoach(String coachEmail) {
        User coach = getUserByEmail(coachEmail);
        if (coach.getRole() != Role.COACH) {
            throw new IllegalArgumentException("Selected user is not a coach");
        }

        return userRepository.findAllByRoleOrderByFirstNameAscLastNameAsc(Role.STUDENT).stream()
                .filter(student -> student.getBatch() == null
                        || (student.getBatch().getCoach() != null
                                && student.getBatch().getCoach().getId().equals(coach.getId())))
                .map(this::buildUserProfile)
                .toList();
    }

    @Transactional
    public BatchResponse createBatchByCoach(String coachEmail, CreateBatchRequest request) {
        User coach = getUserByEmail(coachEmail);
        if (coach.getRole() != Role.COACH) {
            throw new IllegalArgumentException("Selected user is not a coach");
        }

        return createBatchForCoach(
                coach,
                request.name(),
                request.type(),
                request.timeSlot(),
                request.studentLimit(),
                request.monthlyFeeInr(),
                request.studentIds());
    }

    @Transactional
    public BatchResponse updateBatchByCoach(String coachEmail, Long batchId, UpdateBatchRequest request) {
        User coach = getUserByEmail(coachEmail);
        if (coach.getRole() != Role.COACH) {
            throw new IllegalArgumentException("Selected user is not a coach");
        }

        Batch batch = getBatchById(batchId);
        ensureCoachOwnsBatch(coach, batch);

        return updateBatchForCoach(
                batch,
                request.name(),
                request.type(),
                request.timeSlot(),
                request.studentLimit(),
                request.monthlyFeeInr(),
                request.studentIds());
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getUserProfile(String email) {
        return buildUserProfile(getUserByEmail(email));
    }

    public AuthResponse updateProfile(String currentEmail, UpdateProfileRequest request) {
        User user = getUserByEmail(currentEmail);
        String normalizedEmail = request.email().trim().toLowerCase();

        if (!user.getEmail().equals(normalizedEmail) && userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("User already exists with this email");
        }

        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());
        user.setEmail(normalizedEmail);
        user.setPhoneNumber(normalizeOptional(request.phoneNumber()));
        if (request.alternatePhoneNumber() != null) {
            user.setAlternatePhoneNumber(normalizeOptional(request.alternatePhoneNumber()));
        }

        if (user.getRole() == Role.STUDENT) {
            user.setAge(request.age());
            user.setAddress(normalizeOptional(request.address()));
            user.setParentName(normalizeOptional(request.parentName()));
            user.setParentContact(normalizeOptional(request.parentContact()));
        }

        return buildResponse(userRepository.save(user), "Profile updated successfully");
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
                request.alternatePhoneNumber(),
                null,
                null,
                null,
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
                .phoneNumber(user.getPhoneNumber())
                .alternatePhoneNumber(user.getAlternatePhoneNumber())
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
            String alternatePhoneNumber,
            Integer age,
            String address,
            String parentName,
            String parentContact,
            String chessComUsername,
            Batch batch) {
        String normalizedEmail = email.trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("User already exists with this email");
        }

        ChessComProfile chessComProfile = resolveChessComProfile(null, chessComUsername, role);

        User user = buildUser(
                firstName,
                lastName,
                normalizedEmail,
                password,
                role,
                phoneNumber,
                alternatePhoneNumber,
                age,
                address,
                parentName,
                parentContact,
                batch);
        applyChessComProfile(user, chessComProfile);

        User savedUser = userRepository.save(user);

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
                .alternatePhoneNumber(user.getAlternatePhoneNumber())
                .age(user.getAge())
                .address(user.getAddress())
                .parentName(user.getParentName())
                .parentContact(user.getParentContact())
                .chessComProfile(buildChessComProfile(user))
                .batchId(user.getBatch() != null ? user.getBatch().getId() : null)
                .batchName(user.getBatch() != null ? user.getBatch().getName() : null)
                .coachId(user.getBatch() != null && user.getBatch().getCoach() != null
                        ? user.getBatch().getCoach().getId()
                        : null)
                .coachName(user.getBatch() != null && user.getBatch().getCoach() != null
                        ? (user.getBatch().getCoach().getFirstName() + " " + user.getBatch().getCoach().getLastName())
                                .trim()
                        : null)
                .build();
    }

    private ChessComProfile resolveChessComProfileForStudent(User currentStudent, String username) {
        return resolveChessComProfile(currentStudent, username, Role.STUDENT);
    }

    private ChessComProfile resolveChessComProfile(User currentUser, String username, Role role) {
        if (role == Role.ADMIN) {
            return null;
        }

        String normalizedRequestedUsername = normalizeOptional(username);
        if (normalizedRequestedUsername == null) {
            if (currentUser != null) {
                clearChessComProfile(currentUser);
            }
            return null;
        }

        ChessComProfile profile = chessComService.fetchProfile(normalizedRequestedUsername);
        String normalizedUsername = profile.username().trim().toLowerCase();

        if ((currentUser == null || !normalizedUsername.equals(currentUser.getChessComUsername()))
                && userRepository.existsByChessComUsername(normalizedUsername)) {
            throw new IllegalArgumentException("This Chess.com username is already assigned to another user.");
        }

        return profile;
    }

    private ChessComStatsResponse getChessComStats(User user) {
        if (user.getChessComUsername() == null || user.getChessComUsername().isBlank()) {
            throw new IllegalArgumentException("This user does not have a Chess.com username.");
        }

        return chessComService.fetchStats(user.getChessComUsername());
    }

    private void applyChessComProfile(User user, ChessComProfile profile) {
        if (profile == null) {
            return;
        }

        user.setChessComUsername(profile.username().trim().toLowerCase());
        user.setChessComUrl(normalizeOptional(profile.url()));
        user.setChessComAvatar(normalizeOptional(profile.avatar()));
        user.setChessComTitle(normalizeOptional(profile.title()));
        user.setChessComName(normalizeOptional(profile.name()));
        user.setChessComLocation(normalizeOptional(profile.location()));
        user.setChessComCountry(normalizeOptional(profile.country()));
        user.setChessComFollowers(profile.followers());
        user.setChessComJoinedAt(profile.joinedAt());
        user.setChessComLastOnlineAt(profile.lastOnlineAt());
        user.setChessComStatus(normalizeOptional(profile.status()));
        user.setChessComLeague(normalizeOptional(profile.league()));
        user.setChessComStreamer(profile.streamer());
        user.setChessComVerified(profile.verified());
    }

    private void clearChessComProfile(User user) {
        user.setChessComUsername(null);
        user.setChessComUrl(null);
        user.setChessComAvatar(null);
        user.setChessComTitle(null);
        user.setChessComName(null);
        user.setChessComLocation(null);
        user.setChessComCountry(null);
        user.setChessComFollowers(null);
        user.setChessComJoinedAt(null);
        user.setChessComLastOnlineAt(null);
        user.setChessComStatus(null);
        user.setChessComLeague(null);
        user.setChessComStreamer(null);
        user.setChessComVerified(null);
    }

    private ChessComProfile buildChessComProfile(User user) {
        if (user.getChessComUsername() == null) {
            return null;
        }

        return new ChessComProfile(
                null,
                user.getChessComUsername(),
                user.getChessComUrl(),
                user.getChessComAvatar(),
                user.getChessComTitle(),
                user.getChessComName(),
                user.getChessComLocation(),
                user.getChessComCountry(),
                user.getChessComFollowers(),
                user.getChessComJoinedAt(),
                user.getChessComLastOnlineAt(),
                user.getChessComStatus(),
                user.getChessComLeague(),
                user.getChessComStreamer(),
                user.getChessComVerified());
    }

    private BatchResponse buildBatchResponse(Batch batch) {
        List<BatchStudentResponse> students = userRepository
                .findAllByBatchIdOrderByFirstNameAscLastNameAsc(batch.getId()).stream()
                .map(student -> BatchStudentResponse.builder()
                        .id(student.getId())
                        .firstName(student.getFirstName())
                        .lastName(student.getLastName())
                        .email(student.getEmail())
                        .chessComProfile(buildChessComProfile(student))
                        .build())
                .toList();

        return BatchResponse.builder()
                .id(batch.getId())
                .name(batch.getName())
                .type(batch.getType() != null ? batch.getType() : BatchType.ONLINE_GROUP)
                .timeSlot(batch.getTimeSlot() != null ? batch.getTimeSlot() : "Schedule TBD")
                .studentLimit(batch.getStudentLimit() != null ? batch.getStudentLimit() : Math.max(1, students.size()))
                .monthlyFeeInr(batch.getMonthlyFeeInr())
                .coachId(batch.getCoach().getId())
                .coachName(batch.getCoach().getFirstName() + " " + batch.getCoach().getLastName())
                .studentCount(students.size())
                .students(students)
                .build();
    }

    private int resolveStudentLimit(BatchType batchType, Integer requestedLimit) {
        if (!batchType.isGroup()) {
            return 1;
        }

        if (requestedLimit == null || requestedLimit < 2) {
            throw new IllegalArgumentException("Group batches must have a student limit of at least 2");
        }

        return requestedLimit;
    }

    private List<User> getStudentsForBatch(List<Long> studentIds, int studentLimit, BatchType batchType) {
        List<Long> requestedStudentIds = studentIds != null ? studentIds : List.of();
        Set<Long> uniqueStudentIds = new LinkedHashSet<>(requestedStudentIds);
        if (uniqueStudentIds.size() != requestedStudentIds.size()) {
            throw new IllegalArgumentException("A student can only be selected once");
        }

        if (uniqueStudentIds.size() > studentLimit) {
            throw new IllegalArgumentException("Selected students exceed the batch limit");
        }

        if (!batchType.isGroup() && uniqueStudentIds.size() > 1) {
            throw new IllegalArgumentException("Personal batches can only have one student");
        }

        List<User> students = userRepository.findAllById(uniqueStudentIds);
        if (students.size() != uniqueStudentIds.size()) {
            throw new IllegalArgumentException("One or more selected students could not be found");
        }

        for (User student : students) {
            if (student.getRole() != Role.STUDENT) {
                throw new IllegalArgumentException("Only student accounts can be assigned to a batch");
            }

            if (student.getBatch() != null) {
                throw new IllegalArgumentException(
                        "Student " + student.getFirstName() + " " + student.getLastName()
                                + " is already assigned to a batch");
            }
        }

        return students;
    }

    private List<User> getStudentsForExistingBatch(List<Long> studentIds, int studentLimit, BatchType batchType,
            Long batchId) {
        List<User> students = getStudentsForBatchAllowingBatch(studentIds, studentLimit, batchType, batchId);
        return students;
    }

    private BatchResponse createBatchForCoach(
            User coach,
            String name,
            BatchType batchType,
            String timeSlot,
            Integer requestedLimit,
            Integer monthlyFeeInr,
            List<Long> studentIds) {
        String batchName = name.trim();
        if (batchRepository.existsByName(batchName)) {
            throw new IllegalArgumentException("Batch already exists with this name");
        }

        int studentLimit = resolveStudentLimit(batchType, requestedLimit);
        List<User> students = getStudentsForBatch(studentIds, studentLimit, batchType);

        Batch batch = Batch.builder()
                .name(batchName)
                .type(batchType)
                .timeSlot(timeSlot.trim())
                .studentLimit(studentLimit)
                .monthlyFeeInr(monthlyFeeInr)
                .coach(coach)
                .build();

        Batch savedBatch = batchRepository.save(batch);
        for (User student : students) {
            student.setBatch(savedBatch);
        }
        userRepository.saveAll(students);

        return buildBatchResponse(savedBatch);
    }

    @Transactional(readOnly = true)
    public BatchResponse getBatchForStudent(String studentEmail) {
        User student = getUserByEmail(studentEmail);

        if (student.getRole() != Role.STUDENT) {
            throw new IllegalArgumentException("The current user is not a student");
        }

        if (student.getBatch() == null) {
            throw new IllegalStateException("No batch has been assigned to this student");
        }

        return buildBatchResponse(student.getBatch());
    }

    private BatchResponse updateBatchForCoach(
            Batch batch,
            String name,
            BatchType batchType,
            String timeSlot,
            Integer requestedLimit,
            Integer monthlyFeeInr,
            List<Long> studentIds) {
        String batchName = name.trim();
        if (!batch.getName().equalsIgnoreCase(batchName) && batchRepository.existsByName(batchName)) {
            throw new IllegalArgumentException("Batch already exists with this name");
        }

        int studentLimit = resolveStudentLimit(batchType, requestedLimit);
        List<User> requestedStudents = getStudentsForExistingBatch(studentIds, studentLimit, batchType, batch.getId());
        List<User> currentStudents = userRepository.findAllByBatchId(batch.getId());

        batch.setName(batchName);
        batch.setType(batchType);
        batch.setTimeSlot(timeSlot.trim());
        batch.setStudentLimit(studentLimit);
        batch.setMonthlyFeeInr(monthlyFeeInr);

        Set<Long> requestedStudentIds = requestedStudents.stream().map(User::getId)
                .collect(java.util.stream.Collectors.toSet());

        for (User currentStudent : currentStudents) {
            if (!requestedStudentIds.contains(currentStudent.getId())) {
                currentStudent.setBatch(null);
            }
        }

        for (User requestedStudent : requestedStudents) {
            requestedStudent.setBatch(batch);
        }

        userRepository.saveAll(currentStudents);
        userRepository.saveAll(requestedStudents);

        return buildBatchResponse(batchRepository.save(batch));
    }

    private void ensureCoachOwnsBatch(User coach, Batch batch) {
        if (batch.getCoach() == null || !batch.getCoach().getId().equals(coach.getId())) {
            throw new IllegalStateException("You can only manage your own batches");
        }
    }

    private void ensureCoachCanManageStudent(User coach, User student) {
        if (student.getBatch() != null && (student.getBatch().getCoach() == null
                || !student.getBatch().getCoach().getId().equals(coach.getId()))) {
            throw new IllegalStateException(
                    "You can only manage students assigned to your batches or unassigned students");
        }
    }

    private List<User> getStudentsForBatchAllowingBatch(List<Long> studentIds, int studentLimit, BatchType batchType,
            Long allowedBatchId) {
        List<Long> requestedStudentIds = studentIds != null ? studentIds : List.of();
        Set<Long> uniqueStudentIds = new LinkedHashSet<>(requestedStudentIds);
        if (uniqueStudentIds.size() != requestedStudentIds.size()) {
            throw new IllegalArgumentException("A student can only be selected once");
        }

        if (uniqueStudentIds.size() > studentLimit) {
            throw new IllegalArgumentException("Selected students exceed the batch limit");
        }

        if (!batchType.isGroup() && uniqueStudentIds.size() > 1) {
            throw new IllegalArgumentException("Personal batches can only have one student");
        }

        List<User> students = userRepository.findAllById(uniqueStudentIds);
        if (students.size() != uniqueStudentIds.size()) {
            throw new IllegalArgumentException("One or more selected students could not be found");
        }

        for (User student : students) {
            if (student.getRole() != Role.STUDENT) {
                throw new IllegalArgumentException("Only student accounts can be assigned to a batch");
            }

            if (student.getBatch() != null && !student.getBatch().getId().equals(allowedBatchId)) {
                throw new IllegalArgumentException(
                        "Student " + student.getFirstName() + " " + student.getLastName()
                                + " is already assigned to a batch");
            }
        }

        return students;
    }

    private User buildUser(
            String firstName,
            String lastName,
            String normalizedEmail,
            String rawPassword,
            Role role,
            String phoneNumber,
            String alternatePhoneNumber,
            Integer age,
            String address,
            String parentName,
            String parentContact,
            Batch batch) {
        return User.builder()
                .firstName(firstName.trim())
                .lastName(lastName.trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(rawPassword))
                .role(role)
                .phoneNumber(normalizeOptional(phoneNumber))
                .alternatePhoneNumber(normalizeOptional(alternatePhoneNumber))
                .age(age)
                .address(normalizeOptional(address))
                .parentName(normalizeOptional(parentName))
                .parentContact(normalizeOptional(parentContact))
                .batch(batch)
                .build();
    }

    private User getStudentById(Long studentId) {
        User user = getUserById(studentId);
        if (user.getRole() != Role.STUDENT) {
            throw new IllegalArgumentException("Selected user is not a student");
        }
        return user;
    }

    private User getCoachById(Long coachId) {
        User user = getUserById(coachId);
        if (user.getRole() != Role.COACH) {
            throw new IllegalArgumentException("Selected user is not a coach");
        }
        return user;
    }

    private String normalizeOptional(String value) {
        if (value == null) {
            return null;
        }

        String trimmedValue = value.trim();
        return trimmedValue.isEmpty() ? null : trimmedValue;
    }
}
