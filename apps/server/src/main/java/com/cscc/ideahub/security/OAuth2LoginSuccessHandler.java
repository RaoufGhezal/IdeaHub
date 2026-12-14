package com.cscc.ideahub.security;

import com.cscc.ideahub.auth.service.AuthService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

@Component
public class OAuth2LoginSuccessHandler implements AuthenticationSuccessHandler {

  private final AuthService authService;

  @Value("${app.frontend-url:http://localhost:3000}")
  private String frontendUrl;

  public OAuth2LoginSuccessHandler(AuthService authService) {
    this.authService = authService;
  }

  @Override
  public void onAuthenticationSuccess(
      HttpServletRequest request, HttpServletResponse response, Authentication authentication)
      throws IOException, ServletException {
    if (!(authentication instanceof OAuth2AuthenticationToken oauthToken)) {
      throw new OAuth2AuthenticationException(new OAuth2Error("invalid_oauth_login"));
    }

    OAuth2User user = oauthToken.getPrincipal();
    Map<String, Object> attributes = user.getAttributes();

    if (!oauthToken.getAuthorizedClientRegistrationId().equals("google")
        || !Boolean.TRUE.equals(attributes.get("email_verified"))) {
      throw new OAuth2AuthenticationException(new OAuth2Error("invalid_google_profile"));
    }

    String googleId = (String) attributes.get("sub");
    String email = (String) attributes.get("email");
    String firstName = (String) attributes.get("given_name");
    String lastName = (String) attributes.get("family_name");
    String avatar = (String) attributes.get("picture");

    if (googleId == null || email == null || email.isBlank()) {
      throw new OAuth2AuthenticationException(new OAuth2Error("invalid_oauth_profile"));
    }

    authService.loginWithGoogle(googleId, email, firstName, lastName, avatar, response);
    response.sendRedirect(frontendUrl);
  }
}
