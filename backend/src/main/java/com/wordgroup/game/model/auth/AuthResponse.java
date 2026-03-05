package com.wordgroup.game.model.auth;

public record AuthResponse(String token, String username, boolean guest, String guestId) {
}
