package com.cscc.ideahub.admin.service;

import com.cscc.ideahub.admin.dto.RejectIdeaRequest;
import com.cscc.ideahub.comment.entity.Comment;
import com.cscc.ideahub.comment.repository.CommentRepository;
import com.cscc.ideahub.common.enums.IdeaStatus;
import com.cscc.ideahub.common.enums.Role;
import com.cscc.ideahub.idea.dto.IdeaResponse;
import com.cscc.ideahub.idea.entity.Idea;
import com.cscc.ideahub.idea.repository.IdeaRepository;
import com.cscc.ideahub.notification.dto.NotificationMessage;
import com.cscc.ideahub.notification.service.NotificationService;
import com.cscc.ideahub.users.entity.User;
import com.cscc.ideahub.users.repository.UserRepository;
import com.cscc.ideahub.vote.repository.VoteRepository;
import java.time.Instant;
import java.util.UUID;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminService {

  private final UserRepository userRepository;
  private final IdeaRepository ideaRepository;
  private final VoteRepository voteRepository;
  private final CommentRepository commentRepository;
  private final NotificationService notificationService;

  public AdminService(
      UserRepository userRepository,
      IdeaRepository ideaRepository,
      VoteRepository voteRepository,
      CommentRepository commentRepository,
      NotificationService notificationService) {
    this.userRepository = userRepository;
    this.ideaRepository = ideaRepository;
    this.voteRepository = voteRepository;
    this.commentRepository = commentRepository;
    this.notificationService = notificationService;
  }

  @Transactional(readOnly = true)
  public Page<IdeaResponse> getAllIdeas(UUID userId, int page, int size) {
    requireAdmin(userId);
    validatePage(page, size);
    Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
    return ideaRepository.findAll(pageable).map(this::toResponse);
  }

  @Transactional(readOnly = true)
  public Page<IdeaResponse> getPendingIdeas(UUID userId, int page, int size) {
    requireAdmin(userId);
    validatePage(page, size);
    Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.ASC, "createdAt"));
    return ideaRepository.findByStatus(IdeaStatus.PENDING, pageable).map(this::toResponse);
  }

  @Transactional
  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments", "voteCounts"},
      allEntries = true)
  public IdeaResponse approveIdea(UUID userId, UUID ideaId) {
    requireAdmin(userId);
    Idea idea = findIdea(ideaId);
    idea.setStatus(IdeaStatus.APPROVED);
    idea.setPublishedAt(Instant.now());
    idea.setRejectionReason(null);
    notificationService.sendNotification(
        idea.getUser().getId(),
        new NotificationMessage(
            "Your idea \"" + idea.getTitle() + "\" was approved",
            "IDEA_APPROVED",
            "/ideas/" + idea.getId()));
    return toResponse(ideaRepository.save(idea));
  }

  @Transactional
  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments", "voteCounts"},
      allEntries = true)
  public IdeaResponse rejectIdea(UUID userId, UUID ideaId, RejectIdeaRequest request) {
    requireAdmin(userId);
    Idea idea = findIdea(ideaId);
    idea.setStatus(IdeaStatus.REJECTED);
    idea.setRejectionReason(request.getReason());
    idea.setIsFeatured(false);
    idea.setPublishedAt(null);
    notificationService.sendNotification(
        idea.getUser().getId(),
        new NotificationMessage(
            "Your idea \"" + idea.getTitle() + "\" was rejected",
            "IDEA_REJECTED",
            "/ideas/" + idea.getId()));
    return toResponse(ideaRepository.save(idea));
  }

  @Transactional
  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments", "voteCounts"},
      allEntries = true)
  public IdeaResponse featureIdea(UUID userId, UUID ideaId) {
    requireAdmin(userId);
    Idea idea = findIdea(ideaId);
    if (idea.getStatus() != IdeaStatus.APPROVED) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Only approved ideas can be featured");
    }
    idea.setIsFeatured(true);
    return toResponse(ideaRepository.save(idea));
  }

  @Transactional
  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments", "voteCounts"},
      allEntries = true)
  public IdeaResponse unfeatureIdea(UUID userId, UUID ideaId) {
    requireAdmin(userId);
    Idea idea = findIdea(ideaId);
    idea.setIsFeatured(false);
    return toResponse(ideaRepository.save(idea));
  }

  @Transactional
  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments", "voteCounts"},
      allEntries = true)
  public IdeaResponse archiveIdea(UUID userId, UUID ideaId) {
    requireAdmin(userId);
    Idea idea = findIdea(ideaId);
    idea.setStatus(IdeaStatus.ARCHIVED);
    idea.setIsFeatured(false);
    return toResponse(ideaRepository.save(idea));
  }

  @Transactional
  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments", "voteCounts"},
      allEntries = true)
  public IdeaResponse unpublishIdea(UUID userId, UUID ideaId) {
    requireAdmin(userId);
    Idea idea = findIdea(ideaId);
    if (idea.getStatus() != IdeaStatus.APPROVED) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Only approved ideas can be unpublished");
    }
    idea.setStatus(IdeaStatus.PENDING);
    idea.setIsFeatured(false);
    idea.setPublishedAt(null);
    return toResponse(ideaRepository.save(idea));
  }

  @Transactional
  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments", "voteCounts"},
      allEntries = true)
  public IdeaResponse restoreIdea(UUID userId, UUID ideaId) {
    requireAdmin(userId);
    Idea idea = findIdea(ideaId);
    if (idea.getStatus() != IdeaStatus.ARCHIVED) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Only archived ideas can be restored");
    }
    idea.setStatus(IdeaStatus.PENDING);
    idea.setIsFeatured(false);
    idea.setPublishedAt(null);
    idea.setRejectionReason(null);
    notificationService.sendNotification(
        idea.getUser().getId(),
        new NotificationMessage(
            "Your idea \"" + idea.getTitle() + "\" was restored to pending review",
            "IDEA_RESTORED",
            "/ideas/" + idea.getId()));
    return toResponse(ideaRepository.save(idea));
  }

  @Transactional
  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments"},
      allEntries = true)
  public String deleteComment(UUID userId, UUID commentId) {
    requireAdmin(userId);
    Comment comment =
        commentRepository
            .findById(commentId)
            .orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Comment not found"));
    commentRepository.delete(comment);
    return "Comment deleted";
  }

  private User requireAdmin(UUID userId) {
    User user =
        userRepository
            .findById(userId)
            .orElseThrow(
                () -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    if (user.getRole() != Role.ADMIN) {
      throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
    }
    return user;
  }

  private Idea findIdea(UUID ideaId) {
    return ideaRepository
        .findById(ideaId)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Idea not found"));
  }

  private IdeaResponse toResponse(Idea idea) {
    return new IdeaResponse(
        idea.getId(),
        idea.getTitle(),
        idea.getDescription(),
        idea.getCategory(),
        idea.getStatus(),
        idea.getIsFeatured(),
        idea.getRejectionReason(),
        idea.getCreatedAt(),
        idea.getPublishedAt(),
        idea.getUpdatedAt(),
        idea.getUser().getUsername(),
        idea.getUser().getAvatar(),
        voteRepository.countByIdea(idea),
        commentRepository.countByIdea(idea));
  }

  private void validatePage(int page, int size) {
    if (page < 0 || size < 1 || size > 100) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Page must be 0 or greater and size must be 1 to 100");
    }
  }
}
