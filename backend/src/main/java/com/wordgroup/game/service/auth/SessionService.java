package com.wordgroup.game.service.auth;

import com.wordgroup.game.model.auth.PlayerSession;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import static org.springframework.http.HttpStatus.UNAUTHORIZED;

@Service
public class SessionService {

    private final Map<String, PlayerSession> sessions = new ConcurrentHashMap<>();

    public String createRegisteredSession(String username) {
        String normalized = username.toLowerCase();
        String token = UUID.randomUUID().toString();
        sessions.put(token, new PlayerSession("user:" + normalized, normalized, false));
        return token;
    }

    public String createGuestSession() {
        String guestId = "guest-" + UUID.randomUUID();
        String token = UUID.randomUUID().toString();
        sessions.put(token, new PlayerSession(guestId, guestId, true));
        return token;
    }

    public PlayerSession requireSession(String token) {
        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(UNAUTHORIZED, "Missing authentication token");
        }
        PlayerSession session = sessions.get(token);
        if (session == null) {
            throw new ResponseStatusException(UNAUTHORIZED, "Invalid or expired authentication token");
        }
        return session;
    }
}
