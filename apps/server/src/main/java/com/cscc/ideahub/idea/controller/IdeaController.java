package com.cscc.ideahub.idea.controller;

import com.cscc.ideahub.idea.dto.IdeaCreateRequest;
import com.cscc.ideahub.idea.dto.IdeaResponse;
import com.cscc.ideahub.idea.dto.IdeaUpdateRequest;
import com.cscc.ideahub.idea.service.IdeaService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "${app.frontend-url}", allowCredentials = "true")
@RequestMapping("/api/ideas")
public class IdeaController {

  private final IdeaService ideaService;

  public IdeaController(IdeaService ideaService) {
    this.ideaService = ideaService;
  }

  @GetMapping
  public Page<IdeaResponse> getApprovedIdeas(
      @RequestParam(required = false) String search,
      @RequestParam(required = false) String category,
      @RequestParam(defaultValue = "recent") String sort,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "10") int size) {
    return ideaService.getApprovedIdeas(search, category, sort, page, size);
  }

  @GetMapping("/me")
  public Page<IdeaResponse> getMyIdeas(
      HttpServletRequest request,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "10") int size) {
    return ideaService.getMyIdeas(getUserId(request), page, size);
  }

  @GetMapping("/{id}")
  public IdeaResponse getIdea(HttpServletRequest request, @PathVariable UUID id) {
    return ideaService.getIdea(getUserId(request), id);
  }

  @PostMapping
  public IdeaResponse createIdea(
      HttpServletRequest request, @Valid @RequestBody IdeaCreateRequest body) {
    return ideaService.createIdea(getUserId(request), body);
  }

  @PatchMapping("/{id}")
  public IdeaResponse updateIdea(
      HttpServletRequest request,
      @PathVariable UUID id,
      @Valid @RequestBody IdeaUpdateRequest body) {
    return ideaService.updateIdea(getUserId(request), id, body);
  }

  @DeleteMapping("/{id}")
  public String deleteIdea(HttpServletRequest request, @PathVariable UUID id) {
    return ideaService.deleteIdea(getUserId(request), id);
  }

  private UUID getUserId(HttpServletRequest request) {
    return (UUID) request.getAttribute("userId");
  }
}
