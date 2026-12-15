package com.cscc.ideahub.idea.entity;

import com.cscc.ideahub.comment.entity.Comment;
import com.cscc.ideahub.common.enums.IdeaCategory;
import com.cscc.ideahub.common.enums.IdeaStatus;
import com.cscc.ideahub.users.entity.User;
import com.cscc.ideahub.vote.entity.Vote;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(name = "ideas")
@Getter
@Setter
public class Idea {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private UUID id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "user_id", nullable = false)
  private User user;

  private String title;

  @Column(columnDefinition = "TEXT")
  private String description;

  @Enumerated(EnumType.STRING)
  private IdeaCategory category;

  @Enumerated(EnumType.STRING)
  private IdeaStatus status = IdeaStatus.PENDING;

  private Boolean isFeatured = false;
  private String rejectionReason;

  @CreationTimestamp private Instant createdAt;

  private Instant publishedAt;

  @UpdateTimestamp private Instant updatedAt;

  @OneToMany(mappedBy = "idea", fetch = FetchType.LAZY)
  private List<Vote> votes;

  @OneToMany(mappedBy = "idea", fetch = FetchType.LAZY)
  private List<Comment> comments;
}
