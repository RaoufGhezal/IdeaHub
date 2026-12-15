package com.cscc.ideahub.vote.controller;

import com.cscc.ideahub.vote.dto.VoteCountResponse;
import com.cscc.ideahub.vote.service.VoteService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.UUID;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "${app.frontend-url}", allowCredentials = "true")
@RequestMapping("/api/ideas/{ideaId}/votes")
public class VoteController {

  private final VoteService voteService;

  public VoteController(VoteService voteService) {
    this.voteService = voteService;
  }

  @PostMapping
  public String addVote(HttpServletRequest request, @PathVariable UUID ideaId) {
    return voteService.addVote(getUserId(request), ideaId);
  }

  @DeleteMapping("/me")
  public String removeVote(HttpServletRequest request, @PathVariable UUID ideaId) {
    return voteService.removeVote(getUserId(request), ideaId);
  }

  @GetMapping
  public VoteCountResponse getVoteCount(@PathVariable UUID ideaId) {
    return voteService.getVoteCount(ideaId);
  }

  @GetMapping("/me")
  public boolean hasVoted(HttpServletRequest request, @PathVariable UUID ideaId) {
    return voteService.hasVoted(getUserId(request), ideaId);
  }

  private UUID getUserId(HttpServletRequest request) {
    return (UUID) request.getAttribute("userId");
  }
}
