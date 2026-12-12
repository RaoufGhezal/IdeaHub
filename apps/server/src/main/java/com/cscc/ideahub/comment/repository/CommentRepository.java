package com.cscc.ideahub.comment.repository;

import com.cscc.ideahub.comment.entity.Comment;
import com.cscc.ideahub.idea.entity.Idea;
import com.cscc.ideahub.users.entity.User;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public interface CommentRepository extends JpaRepository<Comment, UUID> {

  @Transactional
  void deleteByUser(User user);

  @Transactional
  void deleteByIdeaIn(List<Idea> ideas);

  @Transactional
  void deleteByIdea(Idea idea);

  long countByIdea(Idea idea);

  List<Comment> findByIdeaOrderByCreatedAtAsc(Idea idea);
}
