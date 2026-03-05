package com.wordgroup.game.service.auth;

import com.wordgroup.game.model.auth.PlayerSession;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

@Service
public class PlayerProgressService {

    private final PlayerRepository playerRepository;
    private final Map<String, Set<String>> guestSolvedPuzzleIds = new HashMap<>();

    public PlayerProgressService(PlayerRepository playerRepository) {
        this.playerRepository = playerRepository;
    }

    public synchronized Set<String> getSolvedPuzzleIds(PlayerSession session) {
        if (session.guest()) {
            return Set.copyOf(guestSolvedPuzzleIds.getOrDefault(session.playerKey(), Set.of()));
        }
        return playerRepository.getSolvedPuzzleIds(session.username());
    }

    public synchronized void markSolved(PlayerSession session, String puzzleId) {
        if (session.guest()) {
            guestSolvedPuzzleIds.computeIfAbsent(session.playerKey(), key -> new HashSet<>()).add(puzzleId);
            return;
        }
        playerRepository.addSolvedPuzzle(session.username(), puzzleId);
    }

    public synchronized void resetSolved(PlayerSession session) {
        if (session.guest()) {
            guestSolvedPuzzleIds.remove(session.playerKey());
            return;
        }
        playerRepository.resetSolvedPuzzles(session.username());
    }
}
