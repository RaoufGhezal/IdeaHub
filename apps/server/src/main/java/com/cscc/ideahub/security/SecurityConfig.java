package com.cscc.ideahub.security;

import jakarta.servlet.http.HttpServletResponse;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

  private final JwtUtil jwtUtil;
  private final OAuth2LoginSuccessHandler oAuth2LoginSuccessHandler;
  private final String frontendUrl;

  public SecurityConfig(
      JwtUtil jwtUtil,
      OAuth2LoginSuccessHandler oAuth2LoginSuccessHandler,
      @Value("${app.frontend-url:http://localhost:3000}") String frontendUrl) {
    this.jwtUtil = jwtUtil;
    this.oAuth2LoginSuccessHandler = oAuth2LoginSuccessHandler;
    this.frontendUrl = frontendUrl;
  }

  @Bean
  public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration configuration = new CorsConfiguration();
    configuration.setAllowedOrigins(List.of(frontendUrl));
    configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
    configuration.setAllowedHeaders(List.of("*"));
    configuration.setAllowCredentials(true);

    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", configuration);
    return source;
  }

  @Bean
  public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    http.cors(cors -> cors.configurationSource(corsConfigurationSource()))
        .csrf(csrf -> csrf.disable())
        .sessionManagement(
            session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(
            auth ->
                auth.requestMatchers("/api/admin/**")
                    .authenticated()
                    .requestMatchers(HttpMethod.GET, "/favicon.ico")
                    .permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/users/me")
                    .authenticated()
                    .requestMatchers(
                        request -> {
                          String path =
                              request.getRequestURI().substring(request.getContextPath().length());
                          return path.startsWith("/api/auth/");
                        })
                    .permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/ideas/me")
                    .authenticated()
                    .requestMatchers(HttpMethod.GET, "/api/ideas/*/comments")
                    .permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/ideas", "/api/ideas/*")
                    .permitAll()
                    .anyRequest()
                    .authenticated())
        .exceptionHandling(
            exceptions ->
                exceptions.authenticationEntryPoint(
                    (request, response, exception) -> {
                      response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                      response.setContentType("text/plain");
                      response.getWriter().write("Unauthorized");
                    }))
        .oauth2Login(
            oauth2 ->
                oauth2
                    .authorizationEndpoint(endpoint -> endpoint.baseUri("/api/auth/oauth2"))
                    .redirectionEndpoint(endpoint -> endpoint.baseUri("/api/auth/*/callback"))
                    .successHandler(oAuth2LoginSuccessHandler)
                    .failureHandler(
                        (request, response, exception) -> {
                          response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                          response.setContentType("application/json");
                          response.getWriter().write("{\"message\":\"OAuth login failed\"}");
                        }))
        .addFilterBefore(new JwtAuthFilter(jwtUtil), UsernamePasswordAuthenticationFilter.class);

    return http.build();
  }
}
