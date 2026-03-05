package com.wordgroup.game.model.auth;

public record PlayerSession(String playerKey, String username, boolean guest) {
}
