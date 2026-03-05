package com.wordgroup.game.service.auth;

import com.wordgroup.game.model.auth.AuthProvider;
import com.wordgroup.game.model.auth.AuthResponse;
import com.wordgroup.game.model.auth.GuestPlayerRecord;
import com.wordgroup.game.model.auth.PlayerSession;
import com.wordgroup.game.model.auth.RegisteredPlayerRecord;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.CONFLICT;
import static org.springframework.http.HttpStatus.UNAUTHORIZED;

@Service
public class AuthenticationService {

    private final PlayerRepository playerRepository;
    private final SessionService sessionService;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    private final String googleClientId;
    private final String googleClientSecret;

    public AuthenticationService(
        PlayerRepository playerRepository,
        SessionService sessionService,
        @Value("${spring.security.oauth2.client.registration.google.client-id:}") String googleClientId,
        @Value("${spring.security.oauth2.client.registration.google.client-secret:}") String googleClientSecret
    ) {
        this.playerRepository = playerRepository;
        this.sessionService = sessionService;
        this.googleClientId = googleClientId;
        this.googleClientSecret = googleClientSecret;
    }

    public AuthResponse register(String username, String password) {
        validateCredentials(username, password);
        String normalized = username.toLowerCase();

        if (playerRepository.findByUsername(normalized).isPresent()) {
            throw new ResponseStatusException(CONFLICT, "Username already exists");
        }

        String passwordHash = passwordEncoder.encode(password);
        playerRepository.createLocalUser(normalized, passwordHash);
        String token = sessionService.createRegisteredSession(normalized);
        return new AuthResponse(token, normalized, false, null);
    }

    public AuthResponse login(String username, String password) {
        validateCredentials(username, password);
        String normalized = username.toLowerCase();
        RegisteredPlayerRecord user = playerRepository.findByUsername(normalized)
            .orElseThrow(() -> new ResponseStatusException(UNAUTHORIZED, "Invalid username or password"));

        if (user.getAuthProvider() == AuthProvider.GOOGLE) {
            throw new ResponseStatusException(UNAUTHORIZED, "This account uses Google sign-in");
        }

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new ResponseStatusException(UNAUTHORIZED, "Invalid username or password");
        }

        String token = sessionService.createRegisteredSession(normalized);
        return new AuthResponse(token, normalized, false, null);
    }

    public AuthResponse loginAsGuest(String requestedGuestId) {
        // Persisted guest IDs let the same guest continue progress after backend restarts.
        GuestPlayerRecord guest = playerRepository.findOrCreateGuest(requestedGuestId);
        String token = sessionService.createGuestSession(guest.getGuestId());
        PlayerSession session = sessionService.requireSession(token);
        return new AuthResponse(token, session.username(), true, guest.getGuestId());
    }

    public AuthResponse loginWithGoogle(String email) {
        if (!isGoogleLoginEnabled()) {
            throw new ResponseStatusException(BAD_REQUEST, "Google login is not configured");
        }

        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(BAD_REQUEST, "Google account did not provide an email address");
        }

        String normalized = email.toLowerCase();
        RegisteredPlayerRecord record = playerRepository.findOrCreateGoogleUser(
            normalized,
            passwordEncoder.encode(UUID.randomUUID().toString())
        );

        if (record.getAuthProvider() == AuthProvider.LOCAL) {
            throw new ResponseStatusException(CONFLICT, "This email is already in use by a password account");
        }

        String token = sessionService.createRegisteredSession(record.getUsername());
        return new AuthResponse(token, record.getUsername(), false, null);
    }

    public boolean isGoogleLoginEnabled() {
        return !googleClientId.isBlank() && !googleClientSecret.isBlank();
    }

    private void validateCredentials(String username, String password) {
        if (username == null || username.isBlank()) {
            throw new ResponseStatusException(BAD_REQUEST, "Username is required");
        }
        if (password == null || password.length() < 6) {
            throw new ResponseStatusException(BAD_REQUEST, "Password must be at least 6 characters");
        }
    }
}
