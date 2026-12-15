package com.cscc.ideahub.comment.controller;

import com.cscc.ideahub.comment.dto.CommentRequest;
import com.cscc.ideahub.comment.dto.CommentResponse;
import com.cscc.ideahub.comment.service.CommentService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "${app.frontend-url}", allowCredentials = "true")
public class CommentController {

  private final CommentService commentService;

  public CommentController(CommentService commentService) {
    this.commentService = commentService;
  }

  @GetMapping("/api/ideas/{ideaId}/comments")
  public List<CommentResponse> getComments(@PathVariable UUID ideaId) {
    return commentService.getComments(ideaId);
  }

  @PostMapping("/api/ideas/{ideaId}/comments")
  public CommentResponse addComment(
      HttpServletRequest request,
      @PathVariable UUID ideaId,
      @Valid @RequestBody CommentRequest body) {
    return commentService.addComment(getUserId(request), ideaId, body);
  }

  @PatchMapping("/api/comments/{commentId}")
  public CommentResponse updateComment(
      HttpServletRequest request,
      @PathVariable UUID commentId,
      @Valid @RequestBody CommentRequest body) {
    return commentService.updateComment(getUserId(request), commentId, body);
  }

  @DeleteMapping("/api/comments/{commentId}")
  public String deleteComment(HttpServletRequest request, @PathVariable UUID commentId) {
    return commentService.deleteComment(getUserId(request), commentId);
  }

  private UUID getUserId(HttpServletRequest request) {
    return (UUID) request.getAttribute("userId");
  }
}
