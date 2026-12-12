package com.cscc.ideahub.vote.repository;

import com.cscc.ideahub.idea.entity.Idea;
import com.cscc.ideahub.users.entity.User;
import com.cscc.ideahub.vote.entity.Vote;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public interface VoteRepository extends JpaRepository<Vote, UUID> {

  @Transactional
  void deleteByUser(User user);

  @Transactional
  void deleteByIdeaIn(List<Idea> ideas);

  @Transactional
  void deleteByIdea(Idea idea);

  long countByIdea(Idea idea);

  boolean existsByUserAndIdea(User user, Idea idea);

  Optional<Vote> findByUserAndIdea(User user, Idea idea);

  @Transactional
  void deleteByUserAndIdea(User user, Idea idea);
}
