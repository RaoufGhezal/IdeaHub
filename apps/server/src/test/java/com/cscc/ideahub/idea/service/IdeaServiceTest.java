package com.cscc.ideahub.idea.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

import com.cscc.ideahub.comment.repository.CommentRepository;
import com.cscc.ideahub.common.enums.IdeaStatus;
import com.cscc.ideahub.common.enums.Role;
import com.cscc.ideahub.idea.entity.Idea;
import com.cscc.ideahub.idea.repository.IdeaRepository;
import com.cscc.ideahub.notification.service.NotificationService;
import com.cscc.ideahub.users.entity.User;
import com.cscc.ideahub.users.repository.UserRepository;
import com.cscc.ideahub.vote.repository.VoteRepository;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@ExtendWith(MockitoExtension.class)
class IdeaServiceTest {

  @Mock private IdeaRepository ideaRepository;
  @Mock private UserRepository userRepository;
  @Mock private VoteRepository voteRepository;
  @Mock private CommentRepository commentRepository;
  @Mock private NotificationService notificationService;
  @InjectMocks private IdeaService ideaService;

  private final UUID ideaId = UUID.randomUUID();
  private final UUID ownerId = UUID.randomUUID();
  private final String ownerAvatar = "https://example.test/avatar.png";
  private Idea idea;

  @BeforeEach
  void setUp() {
    User owner = new User();
    owner.setId(ownerId);
    owner.setUsername("owner");
    owner.setAvatar(ownerAvatar);
    owner.setRole(Role.MEMBER);

    idea = new Idea();
    idea.setId(ideaId);
    idea.setUser(owner);
    idea.setStatus(IdeaStatus.PENDING);

    when(ideaRepository.findById(ideaId)).thenReturn(Optional.of(idea));
  }

  @Test
  void ownerCanOpenUnpublishedIdeaFromNotificationLink() {
    stubResponseCounts();
    var response = ideaService.getIdea(ownerId, ideaId);
    assertEquals(ideaId, response.id());
    assertEquals(ownerAvatar, response.authorAvatar());
  }

  @Test
  void unpublishedIdeaIsHiddenFromOtherMembers() {
    UUID otherId = UUID.randomUUID();
    User otherMember = new User();
    otherMember.setRole(Role.MEMBER);
    when(userRepository.findById(otherId)).thenReturn(Optional.of(otherMember));

    ResponseStatusException exception =
        assertThrows(ResponseStatusException.class, () -> ideaService.getIdea(otherId, ideaId));

    assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());
  }

  @Test
  void adminsCanOpenUnpublishedIdeas() {
    stubResponseCounts();
    UUID adminId = UUID.randomUUID();
    User admin = new User();
    admin.setRole(Role.ADMIN);
    when(userRepository.findById(adminId)).thenReturn(Optional.of(admin));

    assertEquals(ideaId, ideaService.getIdea(adminId, ideaId).id());
  }

  private void stubResponseCounts() {
    when(voteRepository.countByIdea(idea)).thenReturn(0L);
    when(commentRepository.countByIdea(idea)).thenReturn(0L);
  }
}
