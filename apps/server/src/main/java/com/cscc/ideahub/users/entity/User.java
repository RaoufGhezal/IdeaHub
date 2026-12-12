package com.cscc.ideahub.users.entity;

import com.cscc.ideahub.auth.entity.EmailVerification;
import com.cscc.ideahub.auth.entity.Session;
import com.cscc.ideahub.comment.entity.Comment;
import com.cscc.ideahub.common.enums.Role;
import com.cscc.ideahub.idea.entity.Idea;
import com.cscc.ideahub.vote.entity.Vote;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "users")
@Getter
@Setter
public class User {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private UUID id;

  @Column(nullable = false, unique = true)
  private String username;

  @Column(nullable = false, unique = true)
  private String email;

  private String firstName;
  private String lastName;
  private String password;

  @Column(unique = true)
  private String googleId;

  private Boolean emailVerified = false;
  private String avatar;
  private String bio;

  @Enumerated(EnumType.STRING)
  private Role role = Role.MEMBER;

  @OneToMany(mappedBy = "user", fetch = FetchType.LAZY)
  private List<Session> sessions;

  @OneToMany(mappedBy = "user", fetch = FetchType.LAZY)
  private List<EmailVerification> verifications;

  @OneToMany(
      mappedBy = "user",
      fetch = FetchType.LAZY) // LAZY Loads related data when accessed,better for relationships
  // mappedBy = "user" refers to the Java field name inside Idea.
  private List<Idea> ideas;

  @OneToMany(mappedBy = "user", fetch = FetchType.LAZY)
  private List<Vote> votes;

  @OneToMany(mappedBy = "user", fetch = FetchType.LAZY)
  private List<Comment> comments;

  @CreationTimestamp private Instant createdAt;
}
