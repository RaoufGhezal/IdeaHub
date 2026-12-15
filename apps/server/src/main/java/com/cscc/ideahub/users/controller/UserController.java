package com.cscc.ideahub.users.controller;

import com.cscc.ideahub.users.dto.ChangePasswordRequest;
import com.cscc.ideahub.users.dto.DeleteAccountRequest;
import com.cscc.ideahub.users.dto.ProfileUpdateRequest;
import com.cscc.ideahub.users.dto.UserResponse;
import com.cscc.ideahub.users.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@CrossOrigin(origins = "${app.frontend-url}", allowCredentials = "true")
@RestController
@RequestMapping("/api/users/me")
public class UserController {

  private final UserService userService;

  public UserController(UserService userService) {
    this.userService = userService;
  }

  @GetMapping
  public UserResponse getProfile(HttpServletRequest request) {
    return userService.getProfile(getUserId(request));
  }

  @PatchMapping
  public UserResponse updateProfile(
      HttpServletRequest request, @Valid @RequestBody ProfileUpdateRequest body) {
    return userService.updateProfile(getUserId(request), body);
  }

  @PostMapping("/verify-email")
  public String sendVerificationCode(HttpServletRequest request) {
    return userService.sendVerificationCode(getUserId(request));
  }

  @PatchMapping("/password")
  public String changePassword(
      HttpServletRequest request, @Valid @RequestBody ChangePasswordRequest body) {
    return userService.changePassword(getUserId(request), body);
  }

  @DeleteMapping
  public String deleteAccount(
      HttpServletRequest request, @Valid @RequestBody DeleteAccountRequest body) {
    return userService.deleteAccount(getUserId(request), body);
  }

  private UUID getUserId(HttpServletRequest request) {
    return (UUID) request.getAttribute("userId");
  }
}
