package com.cscc.ideahub.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.context.SecurityContextHolder;

class JwtAuthFilterTest {

  private final JwtUtil jwtUtil = mock(JwtUtil.class);
  private final JwtAuthFilter filter = new JwtAuthFilter(jwtUtil);

  @AfterEach
  void clearSecurityContext() {
    SecurityContextHolder.clearContext();
  }

  @Test
  void skipsStaleAccessCookieAndAuthenticatesWithCurrentCookie() throws Exception {
    UUID userId = UUID.randomUUID();
    UUID sessionId = UUID.randomUUID();
    Claims claims = mock(Claims.class);
    when(jwtUtil.parseToken("stale")).thenThrow(new JwtException("Expired token"));
    when(jwtUtil.parseToken("current")).thenReturn(claims);
    when(claims.get("userId", String.class)).thenReturn(userId.toString());
    when(claims.get("sessionId", String.class)).thenReturn(sessionId.toString());

    MockHttpServletRequest request = new MockHttpServletRequest();
    request.setCookies(
        new jakarta.servlet.http.Cookie("accessToken", "stale"),
        new jakarta.servlet.http.Cookie("accessToken", "current"));
    MockHttpServletResponse response = new MockHttpServletResponse();
    FilterChain chain = (servletRequest, servletResponse) -> {};

    filter.doFilter(request, response, chain);

    assertEquals(userId, request.getAttribute("userId"));
    assertEquals(sessionId, request.getAttribute("sessionId"));
    assertNotNull(SecurityContextHolder.getContext().getAuthentication());
  }
}
