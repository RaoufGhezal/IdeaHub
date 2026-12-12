package com.cscc.ideahub.vote.entity;

import com.cscc.ideahub.idea.entity.Idea;
import com.cscc.ideahub.users.entity.User;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.util.UUID;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(
    name = "votes",
    uniqueConstraints =
        @UniqueConstraint(
            name = "uk_vote_user_idea",
            columnNames = {"user_id", "idea_id"}))
@Getter
@Setter
public class Vote {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private UUID id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "user_id", nullable = false)
  private User user;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "idea_id", nullable = false)
  private Idea idea;

  @CreationTimestamp private Instant createdAt;
}
