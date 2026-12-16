package com.cscc.ideahub.comment.service;

import com.cscc.ideahub.comment.dto.CommentRequest;
import com.cscc.ideahub.comment.dto.CommentResponse;
import com.cscc.ideahub.comment.entity.Comment;
import com.cscc.ideahub.comment.repository.CommentRepository;
import com.cscc.ideahub.common.enums.IdeaStatus;
import com.cscc.ideahub.common.enums.Role;
import com.cscc.ideahub.idea.entity.Idea;
import com.cscc.ideahub.idea.repository.IdeaRepository;
import com.cscc.ideahub.notification.dto.NotificationMessage;
import com.cscc.ideahub.notification.service.NotificationService;
import com.cscc.ideahub.users.entity.User;
import com.cscc.ideahub.users.repository.UserRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CommentService {

  private final CommentRepository commentRepository;
  private final IdeaRepository ideaRepository;
  private final UserRepository userRepository;
  private final NotificationService notificationService;

  public CommentService(
      CommentRepository commentRepository,
      IdeaRepository ideaRepository,
      UserRepository userRepository,
      NotificationService notificationService) {
    this.commentRepository = commentRepository;
    this.ideaRepository = ideaRepository;
    this.userRepository = userRepository;
    this.notificationService = notificationService;
  }

  @Transactional(readOnly = true)
  @Cacheable(cacheNames = "ideaComments", key = "#ideaId")
  public List<CommentResponse> getComments(UUID ideaId) {
    Idea idea = findApprovedIdea(ideaId);
    return commentRepository.findByIdeaOrderByCreatedAtAsc(idea).stream()
        .map(this::toResponse)
        .toList();
  }

  @Transactional
  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments"},
      allEntries = true)
  public CommentResponse addComment(UUID userId, UUID ideaId, CommentRequest request) {
    Idea idea = findApprovedIdea(ideaId);
    User user = findUser(userId);

    Comment comment = new Comment();
    comment.setIdea(idea);
    comment.setUser(user);
    comment.setContent(request.getContent());
    comment = commentRepository.save(comment);

    if (!idea.getUser().getId().equals(user.getId())) {
      notificationService.sendNotification(
          idea.getUser().getId(),
          new NotificationMessage(
              user.getUsername() + " commented on your idea \"" + idea.getTitle() + "\"",
              "NEW_COMMENT",
              "/ideas/" + idea.getId()));
    }

    return toResponse(comment);
  }

  @Transactional
  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments"},
      allEntries = true)
  public CommentResponse updateComment(UUID userId, UUID commentId, CommentRequest request) {
    Comment comment = findComment(commentId);
    User user = findUser(userId);
    checkCanModerate(user, comment);

    comment.setContent(request.getContent());
    return toResponse(commentRepository.save(comment));
  }

  @Transactional
  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments"},
      allEntries = true)
  public String deleteComment(UUID userId, UUID commentId) {
    Comment comment = findComment(commentId);
    User user = findUser(userId);
    checkCanModerate(user, comment);

    commentRepository.delete(comment);
    return "Comment deleted";
  }

  private Idea findApprovedIdea(UUID ideaId) {
    return ideaRepository
        .findByIdAndStatus(ideaId, IdeaStatus.APPROVED)
        .orElseThrow(
            () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Approved idea not found"));
  }

  private Comment findComment(UUID commentId) {
    return commentRepository
        .findById(commentId)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Comment not found"));
  }

  private User findUser(UUID userId) {
    return userRepository
        .findById(userId)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
  }

  private void checkCanModerate(User user, Comment comment) {
    boolean isAuthor = comment.getUser().getId().equals(user.getId());
    boolean isAdmin = user.getRole() == Role.ADMIN;
    if (!isAuthor && !isAdmin) {
      throw new ResponseStatusException(
          HttpStatus.FORBIDDEN, "You cannot edit or delete this comment");
    }
  }

  private CommentResponse toResponse(Comment comment) {
    return new CommentResponse(
        comment.getId(),
        comment.getContent(),
        comment.getUser().getId(),
        comment.getUser().getUsername(),
        comment.getUser().getAvatar(),
        comment.getCreatedAt(),
        comment.getUpdatedAt());
  }
}
