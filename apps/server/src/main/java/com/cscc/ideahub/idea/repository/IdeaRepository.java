package com.cscc.ideahub.idea.repository;

import com.cscc.ideahub.common.enums.IdeaStatus;
import com.cscc.ideahub.idea.entity.Idea;
import com.cscc.ideahub.users.entity.User;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface IdeaRepository extends JpaRepository<Idea, UUID> {

  List<Idea> findByUser(User user);

  Page<Idea> findByUser(User user, Pageable pageable);

  java.util.Optional<Idea> findByIdAndStatus(UUID id, IdeaStatus status);

  Page<Idea> findByStatus(IdeaStatus status, Pageable pageable);

  @Query(
      value =
          """
                    SELECT i FROM Idea i
                    WHERE i.status = :status
                    AND (:search IS NULL OR
                        LOWER(i.title) LIKE LOWER(CONCAT('%', :search, '%')) OR
                        LOWER(i.description) LIKE LOWER(CONCAT('%', :search, '%')))
                    AND (:category IS NULL OR LOWER(i.category) = LOWER(:category))
                    """,
      countQuery =
          """
                    SELECT COUNT(i) FROM Idea i
                    WHERE i.status = :status
                    AND (:search IS NULL OR
                        LOWER(i.title) LIKE LOWER(CONCAT('%', :search, '%')) OR
                        LOWER(i.description) LIKE LOWER(CONCAT('%', :search, '%')))
                    AND (:category IS NULL OR LOWER(i.category) = LOWER(:category))
                    """)
  Page<Idea> findApprovedIdeas(
      @Param("status") IdeaStatus status,
      @Param("search") String search,
      @Param("category") String category,
      Pageable pageable);

  @Query(
      value =
          """
                    SELECT i FROM Idea i LEFT JOIN i.votes v
                    WHERE i.status = :status
                    AND (:search IS NULL OR
                        LOWER(i.title) LIKE LOWER(CONCAT('%', :search, '%')) OR
                        LOWER(i.description) LIKE LOWER(CONCAT('%', :search, '%')))
                    AND (:category IS NULL OR LOWER(i.category) = LOWER(:category))
                    GROUP BY i
                    ORDER BY COUNT(v) DESC, i.createdAt DESC
                    """,
      countQuery =
          """
                    SELECT COUNT(i) FROM Idea i
                    WHERE i.status = :status
                    AND (:search IS NULL OR
                        LOWER(i.title) LIKE LOWER(CONCAT('%', :search, '%')) OR
                        LOWER(i.description) LIKE LOWER(CONCAT('%', :search, '%')))
                    AND (:category IS NULL OR LOWER(i.category) = LOWER(:category))
                    """)
  Page<Idea> findApprovedIdeasByPopularity(
      @Param("status") IdeaStatus status,
      @Param("search") String search,
      @Param("category") String category,
      Pageable pageable);
}
