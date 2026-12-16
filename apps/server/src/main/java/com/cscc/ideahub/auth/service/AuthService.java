package com.cscc.ideahub.auth.service;

import com.cscc.ideahub.auth.dto.AuthResponse;
import com.cscc.ideahub.auth.dto.ForgotPasswordRequest;
import com.cscc.ideahub.auth.dto.LoginRequest;
import com.cscc.ideahub.auth.dto.RegisterRequest;
import com.cscc.ideahub.auth.dto.ResendVerificationRequest;
import com.cscc.ideahub.auth.dto.ResetPasswordRequest;
import com.cscc.ideahub.auth.dto.VerifyEmailRequest;
import com.cscc.ideahub.auth.entity.EmailVerification;
import com.cscc.ideahub.auth.entity.PasswordResetCode;
import com.cscc.ideahub.auth.entity.Session;
import com.cscc.ideahub.auth.repository.EmailVerificationRepository;
import com.cscc.ideahub.auth.repository.PasswordResetCodeRepository;
import com.cscc.ideahub.auth.repository.SessionRepository;
import com.cscc.ideahub.email.service.EmailService;
import com.cscc.ideahub.security.JwtUtil;
import com.cscc.ideahub.users.dto.UserResponse;
import com.cscc.ideahub.users.entity.User;
import com.cscc.ideahub.users.repository.UserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

  private final UserRepository userRepository;
  private final SessionRepository sessionRepository;
  private final EmailVerificationRepository verificationRepository;
  private final PasswordResetCodeRepository passwordResetCodeRepository;
  private final PasswordEncoder passwordEncoder;
  private final JwtUtil jwtUtil;
  private final EmailService emailService;

  @Value("${app.cookie.secure:false}")
  private boolean secureCookie;

  public AuthService(
      UserRepository userRepository,
      SessionRepository sessionRepository,
      EmailVerificationRepository verificationRepository,
      PasswordResetCodeRepository passwordResetCodeRepository,
      PasswordEncoder passwordEncoder,
      JwtUtil jwtUtil,
      EmailService emailService) {
    this.userRepository = userRepository;
    this.sessionRepository = sessionRepository;
    this.verificationRepository = verificationRepository;
    this.passwordResetCodeRepository = passwordResetCodeRepository;
    this.passwordEncoder = passwordEncoder;
    this.jwtUtil = jwtUtil;
    this.emailService = emailService;
  }

  public AuthResponse register(RegisterRequest request) {
    if (userRepository.findByEmail(request.getEmail()).isPresent()) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
    }
    if (userRepository.findByUsername(request.getUsername()).isPresent()) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already exists");
    }

    User user = new User();
    user.setUsername(request.getUsername());
    user.setFirstName(request.getFirstName());
    user.setLastName(request.getLastName());
    user.setEmail(request.getEmail());
    user.setPassword(passwordEncoder.encode(request.getPassword()));
    user.setEmailVerified(false);
    user = userRepository.save(user);

    sendNewVerificationCode(user);
    return new AuthResponse("Verification code sent", null, user.getEmail());
  }

  public AuthResponse resendVerification(ResendVerificationRequest request) {
    User user =
        userRepository
            .findByEmail(request.getEmail())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

    if (Boolean.TRUE.equals(user.getEmailVerified())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email already verified");
    }

    sendNewVerificationCode(user);
    return new AuthResponse("Verification code sent", null, user.getEmail());
  }

  public String forgotPassword(ForgotPasswordRequest request) {
    String message = "If an account exists for this email, a reset code has been sent";
    Optional<User> result = userRepository.findByEmail(request.getEmail());
    if (result.isEmpty()) {
      return message;
    }

    User user = result.get();
    String code = String.valueOf(ThreadLocalRandom.current().nextInt(100000, 1000000));
    PasswordResetCode resetCode = new PasswordResetCode();
    resetCode.setUser(user);
    resetCode.setCodeHash(passwordEncoder.encode(code));
    resetCode.setExpiresAt(Instant.now().plus(Duration.ofMinutes(10)));

    passwordResetCodeRepository.deleteByUser(user);
    passwordResetCodeRepository.save(resetCode);
    emailService.sendPasswordResetEmail(user.getEmail(), code);
    return message;
  }

  @Transactional
  public String resetPassword(ResetPasswordRequest request) {
    User user =
        userRepository
            .findByEmail(request.getEmail())
            .orElseThrow(
                () ->
                    new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid or expired reset code"));
    PasswordResetCode resetCode =
        passwordResetCodeRepository
            .findFirstByUserOrderByExpiresAtDesc(user)
            .orElseThrow(
                () ->
                    new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Invalid or expired reset code"));

    if (resetCode.getExpiresAt().isBefore(Instant.now())
        || !passwordEncoder.matches(request.getCode(), resetCode.getCodeHash())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired reset code");
    }

    user.setPassword(passwordEncoder.encode(request.getNewPassword()));
    userRepository.save(user);
    passwordResetCodeRepository.deleteByUser(user);
    sessionRepository.deleteByUser(user);
    return "Password reset successfully";
  }

  public AuthResponse verifyEmail(VerifyEmailRequest request, HttpServletResponse response) {
    User user =
        userRepository
            .findByEmail(request.getEmail())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

    if (Boolean.TRUE.equals(user.getEmailVerified())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email already verified");
    }

    EmailVerification verification =
        verificationRepository
            .findFirstByUserOrderByExpiresAtDesc(user)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid code"));

    if (!passwordEncoder.matches(request.getCode(), verification.getCodeHash())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid code");
    }
    if (verification.getExpiresAt().isBefore(Instant.now())) {
      verificationRepository.deleteByUser(user);
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Code expired");
    }

    user.setEmailVerified(true);
    userRepository.save(user);
    verificationRepository.deleteByUser(user);
    createSession(user, response);

    return new AuthResponse("Email verified successfully", toUserResponse(user), user.getEmail());
  }

  public AuthResponse login(LoginRequest request, HttpServletResponse response) {
    User user =
        userRepository
            .findByEmail(request.getEmail())
            .orElseThrow(
                () ->
                    new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Invalid email or password"));

    if (user.getPassword() == null
        || !passwordEncoder.matches(request.getPassword(), user.getPassword())) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
    }

    if (!Boolean.TRUE.equals(user.getEmailVerified())) {
      throw new ResponseStatusException(
          HttpStatus.FORBIDDEN, "Please verify your email before signing in");
    }

    createSession(user, response);
    return new AuthResponse("User logged in successfully", toUserResponse(user), user.getEmail());
  }

  public void loginWithGoogle(
      String googleId,
      String email,
      String firstName,
      String lastName,
      String avatar,
      HttpServletResponse response) {
    Optional<User> providerUser = userRepository.findByGoogleId(googleId);
    User user = providerUser.orElseGet(() -> userRepository.findByEmail(email).orElse(null));

    if (user == null) {
      user = new User();
      user.setUsername("google_" + UUID.randomUUID().toString().replace("-", ""));
      user.setEmail(email);
      user.setFirstName(firstName);
      user.setLastName(lastName);
      user.setAvatar(avatar);
    } else {
      String linkedProviderId = user.getGoogleId();
      if (linkedProviderId != null && !linkedProviderId.equals(googleId)) {
        throw new ResponseStatusException(
            HttpStatus.CONFLICT, "This email is linked to another provider account");
      }
      if (user.getFirstName() == null) {
        user.setFirstName(firstName);
      }
      if (user.getLastName() == null) {
        user.setLastName(lastName);
      }
      if (avatar != null) {
        user.setAvatar(avatar);
      }
    }

    user.setGoogleId(googleId);
    user.setEmailVerified(true);

    user = userRepository.save(user);
    createSession(user, response);
  }

  public String logout(HttpServletRequest request, HttpServletResponse response) {
    UUID sessionId = (UUID) request.getAttribute("sessionId");
    if (sessionId != null) {
      sessionRepository.deleteById(sessionId);
    }

    clearCookie(response, "accessToken", "/");
    clearCookie(response, "refreshToken", "/api/auth/refresh");
    return "User logged out successfully";
  }

  public String refreshToken(HttpServletRequest request, HttpServletResponse response) {
    String token = getCookie(request, "refreshToken");
    if (token == null || token.isBlank()) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session invalid");
    }

    Claims claims;
    try {
      claims = jwtUtil.parseToken(token);
    } catch (JwtException | IllegalArgumentException exception) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session invalid");
    }

    UUID sessionId;
    try {
      sessionId = UUID.fromString(claims.get("sessionId", String.class));
    } catch (IllegalArgumentException exception) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session invalid");
    }

    Optional<Session> result = sessionRepository.findById(sessionId);
    if (result.isEmpty()) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session invalid");
    }

    Session session = result.get();
    if (!session.getExpiresAt().isAfter(Instant.now())
        || !hashToken(token).equals(session.getTokenHash())) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session invalid");
    }

    addCookie(
        response,
        "accessToken",
        jwtUtil.createAccessToken(session.getUser().getId(), session.getId()),
        "/",
        Duration.ofMinutes(15));
    return "Token refreshed successfully";
  }

  public UserResponse getUser(HttpServletRequest request) {
    UUID userId = (UUID) request.getAttribute("userId");
    User user =
        userRepository
            .findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    return toUserResponse(user);
  }

  private void sendNewVerificationCode(User user) {
    String code = String.valueOf(ThreadLocalRandom.current().nextInt(100000, 1000000));

    EmailVerification verification = new EmailVerification();
    verification.setUser(user);
    verification.setCodeHash(passwordEncoder.encode(code));
    verification.setExpiresAt(Instant.now().plus(Duration.ofMinutes(10)));

    verificationRepository.deleteByUser(user);
    verificationRepository.save(verification);
    emailService.sendVerificationEmail(user.getEmail(), code);
  }

  private void createSession(User user, HttpServletResponse response) {
    Session session = new Session();
    session.setUser(user);
    session.setTokenHash(hashToken(UUID.randomUUID().toString()));
    session.setExpiresAt(Instant.now().plus(Duration.ofDays(30)));
    session = sessionRepository.save(session);

    String accessToken = jwtUtil.createAccessToken(user.getId(), session.getId());
    String refreshToken = jwtUtil.createRefreshToken(session.getId());
    session.setTokenHash(hashToken(refreshToken));
    sessionRepository.save(session);

    addCookie(response, "accessToken", accessToken, "/", Duration.ofMinutes(15));
    addCookie(response, "refreshToken", refreshToken, "/api/auth/refresh", Duration.ofDays(30));
  }

  private void addCookie(
      HttpServletResponse response, String name, String value, String path, Duration maxAge) {
    ResponseCookie cookie =
        ResponseCookie.from(name, value)
            .httpOnly(true)
            .secure(secureCookie)
            .sameSite(secureCookie ? "None" : "Lax")
            .path(path)
            .maxAge(maxAge)
            .build();
    response.addHeader("Set-Cookie", cookie.toString());
  }

  private void clearCookie(HttpServletResponse response, String name, String path) {
    addCookie(response, name, "", path, Duration.ZERO);
  }

  private String getCookie(HttpServletRequest request, String name) {
    if (request.getCookies() == null) {
      return null;
    }
    for (jakarta.servlet.http.Cookie cookie : request.getCookies()) {
      if (cookie.getName().equals(name)) {
        return cookie.getValue();
      }
    }
    return null;
  }

  private String hashToken(String token) {
    try {
      byte[] hash =
          MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
      return java.util.HexFormat.of().formatHex(hash);
    } catch (NoSuchAlgorithmException exception) {
      throw new IllegalStateException("SHA-256 is unavailable", exception);
    }
  }

  private UserResponse toUserResponse(User user) {
    return new UserResponse(
        user.getId().toString(),
        user.getUsername(),
        user.getFirstName(),
        user.getLastName(),
        user.getEmail(),
        user.getAvatar(),
        user.getBio(),
        user.getRole().name());
  }
}
