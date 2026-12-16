package com.cscc.ideahub.idea.service;

import com.cscc.ideahub.comment.repository.CommentRepository;
import com.cscc.ideahub.common.enums.IdeaCategory;
import com.cscc.ideahub.common.enums.IdeaStatus;
import com.cscc.ideahub.common.enums.Role;
import com.cscc.ideahub.idea.dto.IdeaCreateRequest;
import com.cscc.ideahub.idea.dto.IdeaResponse;
import com.cscc.ideahub.idea.dto.IdeaUpdateRequest;
import com.cscc.ideahub.idea.entity.Idea;
import com.cscc.ideahub.idea.repository.IdeaRepository;
import com.cscc.ideahub.notification.dto.NotificationMessage;
import com.cscc.ideahub.notification.service.NotificationService;
import com.cscc.ideahub.users.entity.User;
import com.cscc.ideahub.users.repository.UserRepository;
import com.cscc.ideahub.vote.repository.VoteRepository;
import java.util.UUID;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class IdeaService {

  private final IdeaRepository ideaRepository;
  private final UserRepository userRepository;
  private final VoteRepository voteRepository;
  private final CommentRepository commentRepository;
  private final NotificationService notificationService;

  public IdeaService(
      IdeaRepository ideaRepository,
      UserRepository userRepository,
      VoteRepository voteRepository,
      CommentRepository commentRepository,
      NotificationService notificationService) {
    this.ideaRepository = ideaRepository;
    this.userRepository = userRepository;
    this.voteRepository = voteRepository;
    this.commentRepository = commentRepository;
    this.notificationService = notificationService;
  }

  @Transactional(readOnly = true)
  @Cacheable("publicIdeas")
  public Page<IdeaResponse> getApprovedIdeas(
      String search, String category, String sort, int page, int size) {
    validatePage(page, size);
    String normalizedSort = sort == null ? "recent" : sort.toLowerCase();
    if (!normalizedSort.equals("recent") && !normalizedSort.equals("popular")) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Sort must be recent or popular");
    }

    String normalizedSearch = normalize(search);
    if (normalizedSearch == null) {
      normalizedSearch = "";
    }
    IdeaCategory normalizedCategory = parseCategory(category);
    Pageable pageable =
        normalizedSort.equals("recent")
            ? PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"))
            : PageRequest.of(page, size);

    Page<Idea> ideas =
        normalizedSort.equals("popular")
            ? ideaRepository.findApprovedIdeasByPopularity(
                IdeaStatus.APPROVED, normalizedSearch, normalizedCategory, pageable)
            : ideaRepository.findApprovedIdeas(
                IdeaStatus.APPROVED, normalizedSearch, normalizedCategory, pageable);
    return ideas.map(this::toResponse);
  }

  @Transactional(readOnly = true)
  @Cacheable(cacheNames = "ideaDetails", key = "#ideaId", condition = "#userId == null")
  public IdeaResponse getIdea(UUID userId, UUID ideaId) {
    Idea idea =
        ideaRepository
            .findById(ideaId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Idea not found"));
    boolean canViewUnpublished =
        userId != null
            && (idea.getUser().getId().equals(userId)
                || userRepository
                    .findById(userId)
                    .map(user -> user.getRole() == Role.ADMIN)
                    .orElse(false));
    if (idea.getStatus() != IdeaStatus.APPROVED && !canViewUnpublished) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Idea not found");
    }
    return toResponse(idea);
  }

  @Transactional
  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments", "voteCounts"},
      allEntries = true)
  public IdeaResponse createIdea(UUID userId, IdeaCreateRequest request) {
    User user = findUser(userId);
    Idea idea = new Idea();
    idea.setUser(user);
    idea.setTitle(request.getTitle());
    idea.setDescription(request.getDescription());
    idea.setCategory(request.getCategory());
    idea.setStatus(IdeaStatus.PENDING);
    idea.setIsFeatured(false);
    idea = ideaRepository.save(idea);

    for (User admin : userRepository.findByRole(Role.ADMIN)) {
      notificationService.sendNotification(
          admin.getId(),
          new NotificationMessage(
              "New idea submitted: \"" + idea.getTitle() + "\"",
              "NEW_IDEA",
              "/ideas/" + idea.getId()));
    }

    return toResponse(idea);
  }

  @Transactional
  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments", "voteCounts"},
      allEntries = true)
  public IdeaResponse updateIdea(UUID userId, UUID ideaId, IdeaUpdateRequest request) {
    Idea idea = findOwnedIdea(userId, ideaId);
    if (idea.getStatus() != IdeaStatus.PENDING) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Only pending ideas can be edited");
    }
    if (request.getTitle() == null
        && request.getDescription() == null
        && request.getCategory() == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No idea changes provided");
    }
    if (request.getTitle() != null) {
      idea.setTitle(request.getTitle());
    }
    if (request.getDescription() != null) {
      idea.setDescription(request.getDescription());
    }
    if (request.getCategory() != null) {
      idea.setCategory(request.getCategory());
    }
    return toResponse(ideaRepository.save(idea));
  }

  @Transactional
  @CacheEvict(
      cacheNames = {"publicIdeas", "ideaDetails", "ideaComments", "voteCounts"},
      allEntries = true)
  public String deleteIdea(UUID userId, UUID ideaId) {
    Idea idea = findOwnedIdea(userId, ideaId);
    voteRepository.deleteByIdea(idea);
    commentRepository.deleteByIdea(idea);
    ideaRepository.delete(idea);
    return "Idea withdrawn successfully";
  }

  @Transactional(readOnly = true)
  public Page<IdeaResponse> getMyIdeas(UUID userId, int page, int size) {
    validatePage(page, size);
    User user = findUser(userId);
    Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
    return ideaRepository.findByUser(user, pageable).map(this::toResponse);
  }

  private Idea findOwnedIdea(UUID userId, UUID ideaId) {
    Idea idea =
        ideaRepository
            .findById(ideaId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Idea not found"));
    if (!idea.getUser().getId().equals(userId)) {
      throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not own this idea");
    }
    return idea;
  }

  private User findUser(UUID userId) {
    return userRepository
        .findById(userId)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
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

  private String normalize(String value) {
    return value == null || value.isBlank() ? null : value.trim();
  }

  private IdeaCategory parseCategory(String value) {
    String normalized = normalize(value);
    if (normalized == null) {
      return null;
    }
    try {
      return IdeaCategory.valueOf(normalized);
    } catch (IllegalArgumentException exception) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Category must be cat1, cat2 or cat3");
    }
  }

  private void validatePage(int page, int size) {
    if (page < 0 || size < 1 || size > 100) {
      throw new ResponseStatusException(
          HttpStatus.BAD_REQUEST, "Page must be 0 or greater and size must be 1 to 100");
    }
  }
}
