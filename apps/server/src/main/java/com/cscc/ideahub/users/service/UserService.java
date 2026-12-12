package com.cscc.ideahub.users.service;

import com.cscc.ideahub.auth.entity.EmailVerification;
import com.cscc.ideahub.auth.repository.EmailVerificationRepository;
import com.cscc.ideahub.auth.repository.SessionRepository;
import com.cscc.ideahub.comment.repository.CommentRepository;
import com.cscc.ideahub.email.service.EmailService;
import com.cscc.ideahub.idea.entity.Idea;
import com.cscc.ideahub.idea.repository.IdeaRepository;
import com.cscc.ideahub.users.dto.ChangePasswordRequest;
import com.cscc.ideahub.users.dto.DeleteAccountRequest;
import com.cscc.ideahub.users.dto.ProfileUpdateRequest;
import com.cscc.ideahub.users.dto.UserResponse;
import com.cscc.ideahub.users.entity.User;
import com.cscc.ideahub.users.repository.UserRepository;
import com.cscc.ideahub.vote.repository.VoteRepository;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserService {

  private final UserRepository userRepository;
  private final EmailVerificationRepository verificationRepository;
  private final SessionRepository sessionRepository;
  private final IdeaRepository ideaRepository;
  private final VoteRepository voteRepository;
  private final CommentRepository commentRepository;
  private final PasswordEncoder passwordEncoder;
  private final EmailService emailService;

  public UserService(
      UserRepository userRepository,
      EmailVerificationRepository verificationRepository,
      SessionRepository sessionRepository,
      IdeaRepository ideaRepository,
      VoteRepository voteRepository,
      CommentRepository commentRepository,
      PasswordEncoder passwordEncoder,
      EmailService emailService) {
    this.userRepository = userRepository;
    this.verificationRepository = verificationRepository;
    this.sessionRepository = sessionRepository;
    this.ideaRepository = ideaRepository;
    this.voteRepository = voteRepository;
    this.commentRepository = commentRepository;
    this.passwordEncoder = passwordEncoder;
    this.emailService = emailService;
  }

  public UserResponse getProfile(UUID userId) {
    return toResponse(findUser(userId));
  }

  public UserResponse updateProfile(UUID userId, ProfileUpdateRequest request) {
    User user = findUser(userId);

    if (request.getUsername() != null && !request.getUsername().equals(user.getUsername())) {
      boolean usernameTaken =
          userRepository
              .findByUsername(request.getUsername())
              .filter(existingUser -> !existingUser.getId().equals(userId))
              .isPresent();
      if (usernameTaken) {
        throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already exists");
      }
      user.setUsername(request.getUsername());
    }

    if (request.getFirstName() != null) {
      user.setFirstName(request.getFirstName());
    }
    if (request.getLastName() != null) {
      user.setLastName(request.getLastName());
    }
    if (request.getAvatar() != null) {
      user.setAvatar(request.getAvatar());
    }
    if (request.getBio() != null) {
      user.setBio(request.getBio());
    }

    return toResponse(userRepository.save(user));
  }

  public String sendVerificationCode(UUID userId) {
    User user = findUser(userId);
    if (!Boolean.TRUE.equals(user.getEmailVerified())) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Verify your email before changing account settings");
    }

    String code = String.valueOf(ThreadLocalRandom.current().nextInt(100000, 1000000));
    EmailVerification verification = new EmailVerification();
    verification.setUser(user);
    verification.setCodeHash(passwordEncoder.encode(code));
    verification.setExpiresAt(Instant.now().plus(Duration.ofMinutes(10)));

    verificationRepository.deleteByUser(user);
    verificationRepository.save(verification);
    emailService.sendAccountActionVerificationEmail(user.getEmail(), code);
    return "Verification code sent";
  }

  @Transactional
  public String changePassword(UUID userId, ChangePasswordRequest request) {
    User user = findUser(userId);
    if (user.getPassword() != null
        && (request.getCurrentPassword() == null
            || !passwordEncoder.matches(request.getCurrentPassword(), user.getPassword()))) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
    }

    verifyCode(user, request.getVerificationCode());
    user.setPassword(passwordEncoder.encode(request.getNewPassword()));
    userRepository.save(user);
    return "Password changed successfully";
  }

  @Transactional
  public String deleteAccount(UUID userId, DeleteAccountRequest request) {
    User user = findUser(userId);
    verifyCode(user, request.getVerificationCode());

    List<Idea> ideas = ideaRepository.findByUser(user);
    commentRepository.deleteByUser(user);
    voteRepository.deleteByUser(user);
    if (!ideas.isEmpty()) {
      commentRepository.deleteByIdeaIn(ideas);
      voteRepository.deleteByIdeaIn(ideas);
    }
    sessionRepository.deleteByUser(user);
    verificationRepository.deleteByUser(user);
    ideaRepository.deleteAll(ideas);
    userRepository.delete(user);

    return "Account deleted successfully";
  }

  private void verifyCode(User user, String code) {
    EmailVerification verification =
        verificationRepository
            .findFirstByUserOrderByExpiresAtDesc(user)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid code"));

    if (verification.getExpiresAt().isBefore(Instant.now())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Code expired");
    }
    if (!passwordEncoder.matches(code, verification.getCodeHash())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid code");
    }

    verificationRepository.deleteByUser(user);
  }

  private User findUser(UUID userId) {
    return userRepository
        .findById(userId)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
  }

  private UserResponse toResponse(User user) {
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
