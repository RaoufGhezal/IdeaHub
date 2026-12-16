package com.cscc.ideahub.auth.controller;

import com.cscc.ideahub.auth.dto.AuthResponse;
import com.cscc.ideahub.auth.dto.ForgotPasswordRequest;
import com.cscc.ideahub.auth.dto.LoginRequest;
import com.cscc.ideahub.auth.dto.RegisterRequest;
import com.cscc.ideahub.auth.dto.ResendVerificationRequest;
import com.cscc.ideahub.auth.dto.ResetPasswordRequest;
import com.cscc.ideahub.auth.dto.VerifyEmailRequest;
import com.cscc.ideahub.auth.service.AuthService;
import com.cscc.ideahub.users.dto.UserResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@CrossOrigin(origins = "${app.frontend-url}", allowCredentials = "true")
@RestController
@RequestMapping("/api/auth")
public class AuthController {

  private final AuthService authService;

  public AuthController(AuthService authService) {
    this.authService = authService;
  }

  @PostMapping("/register")
  public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
    return authService.register(request);
  }

  @PostMapping("/verify-email")
  public AuthResponse verifyEmail(
      @Valid @RequestBody VerifyEmailRequest request, HttpServletResponse response) {
    return authService.verifyEmail(request, response);
  }

  @PostMapping("/resend-verification")
  public AuthResponse resendVerification(@Valid @RequestBody ResendVerificationRequest request) {
    return authService.resendVerification(request);
  }

  @PostMapping("/forgot-password")
  public String forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
    return authService.forgotPassword(request);
  }

  @PostMapping("/reset-password")
  public String resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
    return authService.resetPassword(request);
  }

  @PostMapping("/login")
  public AuthResponse login(
      @Valid @RequestBody LoginRequest request, HttpServletResponse response) {
    return authService.login(request, response);
  }

  @PostMapping("/logout")
  public String logout(HttpServletRequest request, HttpServletResponse response) {
    return authService.logout(request, response);
  }

  @PostMapping("/refresh")
  public String refreshToken(HttpServletRequest request, HttpServletResponse response) {
    return authService.refreshToken(request, response);
  }

  @GetMapping("/me")
  public UserResponse getUser(HttpServletRequest request) {
    return authService.getUser(request);
  }
}
