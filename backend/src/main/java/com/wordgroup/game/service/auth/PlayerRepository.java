package com.wordgroup.game.service.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wordgroup.game.model.auth.AuthProvider;
import com.wordgroup.game.model.auth.GuestPlayerRecord;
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
import java.util.UUID;

@Repository
public class PlayerRepository {

    private final ObjectMapper objectMapper;
    private final Path storagePath;
    private final Map<String, RegisteredPlayerRecord> users = new HashMap<>();
    private final Map<String, GuestPlayerRecord> guests = new HashMap<>();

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
            if (fileData.getUsers() != null) {
                for (RegisteredPlayerRecord user : fileData.getUsers()) {
                    if (user.getAuthProvider() == null) {
                        user.setAuthProvider(AuthProvider.LOCAL);
                    }
                    users.put(user.getUsername().toLowerCase(), user);
                }
            }
            if (fileData.getGuests() != null) {
                for (GuestPlayerRecord guest : fileData.getGuests()) {
                    guests.put(guest.getGuestId(), guest);
                }
            }
        } catch (IOException exception) {
            throw new IllegalStateException("Unable to load player data", exception);
        }
    }

    public synchronized Optional<RegisteredPlayerRecord> findByUsername(String username) {
        return Optional.ofNullable(users.get(username.toLowerCase()));
    }

    public synchronized void createLocalUser(String username, String passwordHash) {
        String normalized = username.toLowerCase();
        users.put(normalized, new RegisteredPlayerRecord(normalized, passwordHash, AuthProvider.LOCAL, new HashSet<>()));
        persist();
    }

    public synchronized RegisteredPlayerRecord findOrCreateGoogleUser(String email, String generatedPasswordHash) {
        String normalized = email.toLowerCase();
        RegisteredPlayerRecord existing = users.get(normalized);
        if (existing != null) {
            return existing;
        }

        RegisteredPlayerRecord created = new RegisteredPlayerRecord(
            normalized,
            generatedPasswordHash,
            AuthProvider.GOOGLE,
            new HashSet<>()
        );
        users.put(normalized, created);
        persist();
        return created;
    }

    public synchronized GuestPlayerRecord findOrCreateGuest(String requestedGuestId) {
        // Reuse the same guest identity when frontend sends a persisted guestId.
        if (requestedGuestId != null && !requestedGuestId.isBlank()) {
            GuestPlayerRecord existing = guests.get(requestedGuestId);
            if (existing != null) {
                return existing;
            }
        }

        String generatedGuestId = "guest-" + UUID.randomUUID();
        GuestPlayerRecord created = new GuestPlayerRecord(generatedGuestId, new HashSet<>());
        guests.put(generatedGuestId, created);
        persist();
        return created;
    }

    public synchronized Set<String> getSolvedPuzzleIdsForUser(String username) {
        RegisteredPlayerRecord user = users.get(username.toLowerCase());
        if (user == null) {
            return Set.of();
        }
        return Set.copyOf(user.getSolvedPuzzleIds());
    }

    public synchronized Set<String> getSolvedPuzzleIdsForGuest(String guestId) {
        GuestPlayerRecord guest = guests.get(guestId);
        if (guest == null) {
            return Set.of();
        }
        return Set.copyOf(guest.getSolvedPuzzleIds());
    }

    public synchronized void addSolvedPuzzleForUser(String username, String puzzleId) {
        RegisteredPlayerRecord user = users.get(username.toLowerCase());
        if (user == null) {
            return;
        }
        user.getSolvedPuzzleIds().add(puzzleId);
        persist();
    }

    public synchronized void addSolvedPuzzleForGuest(String guestId, String puzzleId) {
        GuestPlayerRecord guest = guests.get(guestId);
        if (guest == null) {
            return;
        }
        guest.getSolvedPuzzleIds().add(puzzleId);
        persist();
    }

    public synchronized void resetSolvedPuzzlesForUser(String username) {
        RegisteredPlayerRecord user = users.get(username.toLowerCase());
        if (user == null) {
            return;
        }
        user.setSolvedPuzzleIds(new HashSet<>());
        persist();
    }

    public synchronized void resetSolvedPuzzlesForGuest(String guestId) {
        GuestPlayerRecord guest = guests.get(guestId);
        if (guest == null) {
            return;
        }
        guest.setSolvedPuzzleIds(new HashSet<>());
        persist();
    }

    private void persist() {
        try {
            Path parent = storagePath.getParent();
            if (parent != null) {
                Files.createDirectories(parent);
            }

            PlayerDataFile fileData = new PlayerDataFile();
            fileData.setUsers(users.values().stream().toList());
            fileData.setGuests(guests.values().stream().toList());
            objectMapper.writerWithDefaultPrettyPrinter().writeValue(storagePath.toFile(), fileData);
        } catch (IOException exception) {
            throw new IllegalStateException("Unable to persist player data", exception);
        }
    }
}
