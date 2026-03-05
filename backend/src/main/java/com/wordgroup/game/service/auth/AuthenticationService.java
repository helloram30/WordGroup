package com.wordgroup.game.service.auth;

import com.wordgroup.game.model.auth.AuthResponse;
import com.wordgroup.game.model.auth.PlayerSession;
import com.wordgroup.game.model.auth.RegisteredPlayerRecord;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.CONFLICT;
import static org.springframework.http.HttpStatus.UNAUTHORIZED;

@Service
public class AuthenticationService {

    private final PlayerRepository playerRepository;
    private final SessionService sessionService;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthenticationService(PlayerRepository playerRepository, SessionService sessionService) {
        this.playerRepository = playerRepository;
        this.sessionService = sessionService;
    }

    public AuthResponse register(String username, String password) {
        validateCredentials(username, password);
        String normalized = username.toLowerCase();

        if (playerRepository.findByUsername(normalized).isPresent()) {
            throw new ResponseStatusException(CONFLICT, "Username already exists");
        }

        String passwordHash = passwordEncoder.encode(password);
        playerRepository.createUser(normalized, passwordHash);
        String token = sessionService.createRegisteredSession(normalized);
        return new AuthResponse(token, normalized, false);
    }

    public AuthResponse login(String username, String password) {
        validateCredentials(username, password);
        String normalized = username.toLowerCase();
        RegisteredPlayerRecord user = playerRepository.findByUsername(normalized)
            .orElseThrow(() -> new ResponseStatusException(UNAUTHORIZED, "Invalid username or password"));

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new ResponseStatusException(UNAUTHORIZED, "Invalid username or password");
        }

        String token = sessionService.createRegisteredSession(normalized);
        return new AuthResponse(token, normalized, false);
    }

    public AuthResponse loginAsGuest() {
        String token = sessionService.createGuestSession();
        PlayerSession session = sessionService.requireSession(token);
        return new AuthResponse(token, session.username(), true);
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
