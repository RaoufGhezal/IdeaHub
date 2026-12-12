package com.cscc.ideahub.vote.service;

import com.cscc.ideahub.common.enums.IdeaStatus;
import com.cscc.ideahub.idea.entity.Idea;
import com.cscc.ideahub.idea.repository.IdeaRepository;
import com.cscc.ideahub.users.entity.User;
import com.cscc.ideahub.users.repository.UserRepository;
import com.cscc.ideahub.vote.dto.VoteCountResponse;
import com.cscc.ideahub.vote.entity.Vote;
import com.cscc.ideahub.vote.repository.VoteRepository;
import java.time.Instant;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class VoteService {

  private final VoteRepository voteRepository;
  private final IdeaRepository ideaRepository;
  private final UserRepository userRepository;

  public VoteService(
      VoteRepository voteRepository, IdeaRepository ideaRepository, UserRepository userRepository) {
    this.voteRepository = voteRepository;
    this.ideaRepository = ideaRepository;
    this.userRepository = userRepository;
  }

  @Transactional
  public String addVote(UUID userId, UUID ideaId) {
    Idea idea = findApprovedIdea(ideaId);
    User user = findUser(userId);

    if (voteRepository.existsByUserAndIdea(user, idea)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "You already voted for this idea");
    }

    Vote vote = new Vote();
    vote.setUser(user);
    vote.setIdea(idea);
    vote.setCreatedAt(Instant.now());
    voteRepository.save(vote);
    return "Vote added";
  }

  @Transactional
  public String removeVote(UUID userId, UUID ideaId) {
    Idea idea = findApprovedIdea(ideaId);
    User user = findUser(userId);
    if (voteRepository.findByUserAndIdea(user, idea).isEmpty()) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Vote not found");
    }

    voteRepository.deleteByUserAndIdea(user, idea);
    return "Vote withdrawn";
  }

  @Transactional(readOnly = true)
  public VoteCountResponse getVoteCount(UUID ideaId) {
    Idea idea = findApprovedIdea(ideaId);
    return new VoteCountResponse(voteRepository.countByIdea(idea));
  }

  @Transactional(readOnly = true)
  public boolean hasVoted(UUID userId, UUID ideaId) {
    Idea idea = findApprovedIdea(ideaId);
    User user = findUser(userId);
    return voteRepository.existsByUserAndIdea(user, idea);
  }

  private Idea findApprovedIdea(UUID ideaId) {
    return ideaRepository
        .findByIdAndStatus(ideaId, IdeaStatus.APPROVED)
        .orElseThrow(
            () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Approved idea not found"));
  }

  private User findUser(UUID userId) {
    return userRepository
        .findById(userId)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
  }
}
