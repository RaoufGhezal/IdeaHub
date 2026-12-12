package com.cscc.ideahub.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class JwtUtil {

  @Value("${jwt.secret}")
  private String secret;

  public String createAccessToken(UUID userId, UUID sessionId) {
    return Jwts.builder()
        .claim("userId", userId.toString())
        .claim("sessionId", sessionId.toString())
        .setExpiration(new Date(System.currentTimeMillis() + 15 * 60 * 1000))
        .signWith(getKey(), SignatureAlgorithm.HS256)
        .compact();
  }

  public String createRefreshToken(UUID sessionId) {
    return Jwts.builder()
        .claim("sessionId", sessionId.toString())
        .setExpiration(new Date(System.currentTimeMillis() + 30L * 24 * 60 * 60 * 1000))
        .signWith(getKey(), SignatureAlgorithm.HS256)
        .compact();
  }

  public Claims parseToken(String token) {
    return Jwts.parserBuilder().setSigningKey(getKey()).build().parseClaimsJws(token).getBody();
  }

  private SecretKey getKey() {
    return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
  }
}
