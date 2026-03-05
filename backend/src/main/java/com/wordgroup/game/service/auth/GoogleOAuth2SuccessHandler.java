package com.wordgroup.game.service.auth;

import com.wordgroup.game.model.auth.AuthResponse;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;

@Component
public class GoogleOAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final AuthenticationService authenticationService;
    private final String frontendBaseUrl;

    public GoogleOAuth2SuccessHandler(
        AuthenticationService authenticationService,
        @Value("${app.oauth.frontend-base-url:http://localhost:5173}") String frontendBaseUrl
    ) {
        this.authenticationService = authenticationService;
        this.frontendBaseUrl = frontendBaseUrl;
    }

    @Override
    public void onAuthenticationSuccess(
        HttpServletRequest request,
        HttpServletResponse response,
        Authentication authentication
    ) throws IOException, ServletException {
        OAuth2User user = (OAuth2User) authentication.getPrincipal();
        String email = user.getAttribute("email");

        try {
            AuthResponse authResponse = authenticationService.loginWithGoogle(email);
            String redirectUrl = UriComponentsBuilder.fromHttpUrl(frontendBaseUrl)
                .queryParam("authToken", authResponse.token())
                .queryParam("username", authResponse.username())
                .queryParam("guest", false)
                .build(true)
                .toUriString();
            response.sendRedirect(redirectUrl);
        } catch (RuntimeException exception) {
            String redirectUrl = UriComponentsBuilder.fromHttpUrl(frontendBaseUrl)
                .queryParam("authError", "google_login_failed")
                .build(true)
                .toUriString();
            response.sendRedirect(redirectUrl);
        }
    }
}
