package com.wordgroup.game.model.auth;

import java.util.HashSet;
import java.util.Set;

public class RegisteredPlayerRecord {

    private String username;
    private String passwordHash;
    private AuthProvider authProvider = AuthProvider.LOCAL;
    private Set<String> solvedPuzzleIds = new HashSet<>();

    public RegisteredPlayerRecord() {
    }

    public RegisteredPlayerRecord(
        String username,
        String passwordHash,
        AuthProvider authProvider,
        Set<String> solvedPuzzleIds
    ) {
        this.username = username;
        this.passwordHash = passwordHash;
        this.authProvider = authProvider;
        this.solvedPuzzleIds = solvedPuzzleIds;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public AuthProvider getAuthProvider() {
        return authProvider;
    }

    public void setAuthProvider(AuthProvider authProvider) {
        this.authProvider = authProvider;
    }

    public Set<String> getSolvedPuzzleIds() {
        return solvedPuzzleIds;
    }

    public void setSolvedPuzzleIds(Set<String> solvedPuzzleIds) {
        this.solvedPuzzleIds = solvedPuzzleIds;
    }
}
