package com.cscc.ideahub.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import java.util.UUID;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

public class JwtAuthFilter extends OncePerRequestFilter {

  private final JwtUtil jwtUtil;

  public JwtAuthFilter(JwtUtil jwtUtil) {
    this.jwtUtil = jwtUtil;
  }

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
      throws ServletException, IOException {
    Cookie[] cookies = request.getCookies();
    boolean foundAccessToken = false;
    boolean authenticated = false;

    if (cookies != null) {
      for (Cookie cookie : cookies) {
        if (!cookie.getName().equals("accessToken")) {
          continue;
        }

        foundAccessToken = true;
        try {
          Claims claims = jwtUtil.parseToken(cookie.getValue());
          String userIdClaim = claims.get("userId", String.class);
          String sessionIdClaim = claims.get("sessionId", String.class);
          if (userIdClaim == null || sessionIdClaim == null) {
            continue;
          }

          UUID userId = UUID.fromString(userIdClaim);
          UUID sessionId = UUID.fromString(sessionIdClaim);
          request.setAttribute("userId", userId);
          request.setAttribute("sessionId", sessionId);
          SecurityContextHolder.getContext()
              .setAuthentication(new UsernamePasswordAuthenticationToken(userId, null, List.of()));
          authenticated = true;
          break;
        } catch (JwtException | IllegalArgumentException exception) {
        }
      }
    }

    if (foundAccessToken && !authenticated) {
      SecurityContextHolder.clearContext();
    }

    filterChain.doFilter(request, response);
  }
}
