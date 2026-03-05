package com.wordgroup.game.service.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wordgroup.game.model.auth.PlayerDataFile;
import com.wordgroup.game.model.auth.RegisteredPlayerRecord;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Repository;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

@Repository
public class PlayerRepository {

    private final ObjectMapper objectMapper;
    private final Path storagePath;
    private final Map<String, RegisteredPlayerRecord> players = new HashMap<>();

    public PlayerRepository(
        ObjectMapper objectMapper,
        @Value("${app.storage-file:./data/player-data.json}") String storageFile
    ) {
        this.objectMapper = objectMapper;
        this.storagePath = Path.of(storageFile);
    }

    @PostConstruct
    void loadFromDisk() {
        try {
            if (!Files.exists(storagePath)) {
                return;
            }

            PlayerDataFile fileData = objectMapper.readValue(storagePath.toFile(), PlayerDataFile.class);
            for (RegisteredPlayerRecord user : fileData.getUsers()) {
                players.put(user.getUsername().toLowerCase(), user);
            }
        } catch (IOException exception) {
            throw new IllegalStateException("Unable to load player data", exception);
        }
    }

    public synchronized Optional<RegisteredPlayerRecord> findByUsername(String username) {
        return Optional.ofNullable(players.get(username.toLowerCase()));
    }

    public synchronized void createUser(String username, String passwordHash) {
        String normalized = username.toLowerCase();
        players.put(normalized, new RegisteredPlayerRecord(normalized, passwordHash, new HashSet<>()));
        persist();
    }

    public synchronized Set<String> getSolvedPuzzleIds(String username) {
        RegisteredPlayerRecord user = players.get(username.toLowerCase());
        if (user == null) {
            return Set.of();
        }
        return Set.copyOf(user.getSolvedPuzzleIds());
    }

    public synchronized void addSolvedPuzzle(String username, String puzzleId) {
        RegisteredPlayerRecord user = players.get(username.toLowerCase());
        if (user == null) {
            return;
        }
        user.getSolvedPuzzleIds().add(puzzleId);
        persist();
    }

    public synchronized void resetSolvedPuzzles(String username) {
        RegisteredPlayerRecord user = players.get(username.toLowerCase());
        if (user == null) {
            return;
        }
        user.setSolvedPuzzleIds(new HashSet<>());
        persist();
    }

    private void persist() {
        try {
            Path parent = storagePath.getParent();
            if (parent != null) {
                Files.createDirectories(parent);
            }

            PlayerDataFile fileData = new PlayerDataFile();
            fileData.setUsers(players.values().stream().toList());
            objectMapper.writerWithDefaultPrettyPrinter().writeValue(storagePath.toFile(), fileData);
        } catch (IOException exception) {
            throw new IllegalStateException("Unable to persist player data", exception);
        }
    }
}
