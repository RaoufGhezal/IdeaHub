package com.cscc.ideahub.admin.controller;

import com.cscc.ideahub.admin.dto.RejectIdeaRequest;
import com.cscc.ideahub.admin.service.AdminService;
import com.cscc.ideahub.idea.dto.IdeaResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "${app.frontend-url}", allowCredentials = "true")
@RequestMapping("/api/admin")
public class AdminController {

  private final AdminService adminService;

  public AdminController(AdminService adminService) {
    this.adminService = adminService;
  }

  @GetMapping("/ideas")
  public Page<IdeaResponse> getAllIdeas(
      HttpServletRequest request,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "100") int size) {
    return adminService.getAllIdeas(getUserId(request), page, size);
  }

  @GetMapping("/ideas/pending")
  public Page<IdeaResponse> getPendingIdeas(
      HttpServletRequest request,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "10") int size) {
    return adminService.getPendingIdeas(getUserId(request), page, size);
  }

  @PatchMapping("/ideas/{id}/approve")
  public IdeaResponse approveIdea(HttpServletRequest request, @PathVariable UUID id) {
    return adminService.approveIdea(getUserId(request), id);
  }

  @PatchMapping("/ideas/{id}/reject")
  public IdeaResponse rejectIdea(
      HttpServletRequest request,
      @PathVariable UUID id,
      @Valid @RequestBody RejectIdeaRequest body) {
    return adminService.rejectIdea(getUserId(request), id, body);
  }

  @PatchMapping("/ideas/{id}/feature")
  public IdeaResponse featureIdea(HttpServletRequest request, @PathVariable UUID id) {
    return adminService.featureIdea(getUserId(request), id);
  }

  @DeleteMapping("/ideas/{id}/feature")
  public IdeaResponse unfeatureIdea(HttpServletRequest request, @PathVariable UUID id) {
    return adminService.unfeatureIdea(getUserId(request), id);
  }

  @PatchMapping("/ideas/{id}/archive")
  public IdeaResponse archiveIdea(HttpServletRequest request, @PathVariable UUID id) {
    return adminService.archiveIdea(getUserId(request), id);
  }

  @PatchMapping("/ideas/{id}/unpublish")
  public IdeaResponse unpublishIdea(HttpServletRequest request, @PathVariable UUID id) {
    return adminService.unpublishIdea(getUserId(request), id);
  }

  @PatchMapping("/ideas/{id}/restore")
  public IdeaResponse restoreIdea(HttpServletRequest request, @PathVariable UUID id) {
    return adminService.restoreIdea(getUserId(request), id);
  }

  @DeleteMapping("/comments/{commentId}")
  public String deleteComment(HttpServletRequest request, @PathVariable UUID commentId) {
    return adminService.deleteComment(getUserId(request), commentId);
  }

  private UUID getUserId(HttpServletRequest request) {
    return (UUID) request.getAttribute("userId");
  }
}
