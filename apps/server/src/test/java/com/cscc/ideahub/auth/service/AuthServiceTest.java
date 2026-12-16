package com.cscc.ideahub.auth.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.cscc.ideahub.auth.dto.ForgotPasswordRequest;
import com.cscc.ideahub.auth.dto.ResetPasswordRequest;
import com.cscc.ideahub.auth.entity.PasswordResetCode;
import com.cscc.ideahub.auth.repository.EmailVerificationRepository;
import com.cscc.ideahub.auth.repository.PasswordResetCodeRepository;
import com.cscc.ideahub.auth.repository.SessionRepository;
import com.cscc.ideahub.email.service.EmailService;
import com.cscc.ideahub.security.JwtUtil;
import com.cscc.ideahub.users.entity.User;
import com.cscc.ideahub.users.repository.UserRepository;
import java.time.Instant;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

  @Mock private UserRepository userRepository;
  @Mock private SessionRepository sessionRepository;
  @Mock private EmailVerificationRepository verificationRepository;
  @Mock private PasswordResetCodeRepository passwordResetCodeRepository;
  @Mock private PasswordEncoder passwordEncoder;
  @Mock private JwtUtil jwtUtil;
  @Mock private EmailService emailService;

  private AuthService authService;

  @BeforeEach
  void setUp() {
    authService =
        new AuthService(
            userRepository,
            sessionRepository,
            verificationRepository,
            passwordResetCodeRepository,
            passwordEncoder,
            jwtUtil,
            emailService);
  }

  @Test
  void forgotPasswordReturnsGenericResponseForUnknownEmail() {
    ForgotPasswordRequest request = new ForgotPasswordRequest();
    request.setEmail("unknown@example.com");
    when(userRepository.findByEmail(request.getEmail())).thenReturn(Optional.empty());

    String response = authService.forgotPassword(request);

    assertEquals("If an account exists for this email, a reset code has been sent", response);
    verifyNoInteractions(passwordResetCodeRepository, emailService);
  }

  @Test
  void resetPasswordUpdatesPasswordAndRevokesSessions() {
    User user = new User();
    PasswordResetCode resetCode = new PasswordResetCode();
    resetCode.setCodeHash("hashed-code");
    resetCode.setExpiresAt(Instant.now().plusSeconds(60));

    ResetPasswordRequest request = new ResetPasswordRequest();
    request.setEmail("user@example.com");
    request.setCode("123456");
    request.setNewPassword("new-password");

    when(userRepository.findByEmail(request.getEmail())).thenReturn(Optional.of(user));
    when(passwordResetCodeRepository.findFirstByUserOrderByExpiresAtDesc(user))
        .thenReturn(Optional.of(resetCode));
    when(passwordEncoder.matches(request.getCode(), resetCode.getCodeHash())).thenReturn(true);
    when(passwordEncoder.encode(request.getNewPassword())).thenReturn("encoded-password");

    String response = authService.resetPassword(request);

    assertEquals("Password reset successfully", response);
    assertEquals("encoded-password", user.getPassword());
    verify(userRepository).save(user);
    verify(passwordResetCodeRepository).deleteByUser(user);
    verify(sessionRepository).deleteByUser(user);
  }
}
