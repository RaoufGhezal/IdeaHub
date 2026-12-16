package com.cscc.ideahub.users.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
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
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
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
  private final String cloudinaryUrl;

  public UserService(
      UserRepository userRepository,
      EmailVerificationRepository verificationRepository,
      SessionRepository sessionRepository,
      IdeaRepository ideaRepository,
      VoteRepository voteRepository,
      CommentRepository commentRepository,
      PasswordEncoder passwordEncoder,
      EmailService emailService,
      @Value("${cloudinary.url:}") String cloudinaryUrl) {
    this.userRepository = userRepository;
    this.verificationRepository = verificationRepository;
    this.sessionRepository = sessionRepository;
    this.ideaRepository = ideaRepository;
    this.voteRepository = voteRepository;
    this.commentRepository = commentRepository;
    this.passwordEncoder = passwordEncoder;
    this.emailService = emailService;
    this.cloudinaryUrl = cloudinaryUrl;
  }

  public UserResponse getProfile(UUID userId) {
    User user =
        userRepository
            .findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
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

  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments"},
      allEntries = true)
  public UserResponse updateProfile(UUID userId, ProfileUpdateRequest request) {
    User user =
        userRepository
            .findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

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

    user = userRepository.save(user);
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

  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments"},
      allEntries = true)
  public UserResponse uploadAvatar(UUID userId, MultipartFile file) {
    if (file.isEmpty()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose an image to upload");
    }

    String contentType = file.getContentType();
    if (contentType == null || !contentType.toLowerCase(Locale.ROOT).startsWith("image/")) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The avatar must be an image");
    }

    if (cloudinaryUrl.isBlank()) {
      throw new ResponseStatusException(
          HttpStatus.SERVICE_UNAVAILABLE, "Avatar uploads are not configured");
    }

    try {
      Map<?, ?> result =
          new Cloudinary(cloudinaryUrl)
              .uploader()
              .upload(
                  file.getBytes(),
                  ObjectUtils.asMap(
                      "folder",
                      "ideahub/avatars",
                      "public_id",
                      userId.toString(),
                      "overwrite",
                      true,
                      "resource_type",
                      "image"));
      Object secureUrl = result.get("secure_url");
      if (!(secureUrl instanceof String avatarUrl) || avatarUrl.isBlank()) {
        throw new ResponseStatusException(
            HttpStatus.BAD_GATEWAY, "Cloudinary did not return an avatar URL");
      }

      User user =
          userRepository
              .findById(userId)
              .orElseThrow(
                  () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
      user.setAvatar(avatarUrl);
      user = userRepository.save(user);
      return new UserResponse(
          user.getId().toString(),
          user.getUsername(),
          user.getFirstName(),
          user.getLastName(),
          user.getEmail(),
          user.getAvatar(),
          user.getBio(),
          user.getRole().name());
    } catch (IOException exception) {
      throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Avatar upload failed", exception);
    }
  }

  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments"},
      allEntries = true)
  public String removeAvatar(UUID userId) {
    User user =
        userRepository
            .findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    user.setAvatar(null);
    userRepository.save(user);
    return "Avatar removed successfully";
  }

  public String sendVerificationCode(UUID userId) {
    User user =
        userRepository
            .findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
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
    User user =
        userRepository
            .findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    if (user.getPassword() != null
        && (request.getCurrentPassword() == null
            || !passwordEncoder.matches(request.getCurrentPassword(), user.getPassword()))) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
    }

    EmailVerification verification =
        verificationRepository
            .findFirstByUserOrderByExpiresAtDesc(user)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid code"));
    if (verification.getExpiresAt().isBefore(Instant.now())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Code expired");
    }
    if (!passwordEncoder.matches(request.getVerificationCode(), verification.getCodeHash())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid code");
    }
    verificationRepository.deleteByUser(user);
    user.setPassword(passwordEncoder.encode(request.getNewPassword()));
    userRepository.save(user);
    return "Password changed successfully";
  }

  @Transactional
  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments", "voteCounts"},
      allEntries = true)
  public String deleteAccount(UUID userId, DeleteAccountRequest request) {
    User user =
        userRepository
            .findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    EmailVerification verification =
        verificationRepository
            .findFirstByUserOrderByExpiresAtDesc(user)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid code"));
    if (verification.getExpiresAt().isBefore(Instant.now())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Code expired");
    }
    if (!passwordEncoder.matches(request.getVerificationCode(), verification.getCodeHash())) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid code");
    }
    verificationRepository.deleteByUser(user);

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
}
