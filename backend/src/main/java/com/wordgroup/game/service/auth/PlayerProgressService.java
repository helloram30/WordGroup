package com.wordgroup.game.service.auth;

import com.wordgroup.game.model.auth.PlayerSession;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
public class PlayerProgressService {

    private final PlayerRepository playerRepository;

    public PlayerProgressService(PlayerRepository playerRepository) {
        this.playerRepository = playerRepository;
    }

    public synchronized Set<String> getSolvedPuzzleIds(PlayerSession session) {
        if (session.guest()) {
            return playerRepository.getSolvedPuzzleIdsForGuest(session.playerKey());
        }
        return playerRepository.getSolvedPuzzleIdsForUser(session.username());
    }

    public synchronized void markSolved(PlayerSession session, String puzzleId) {
        if (session.guest()) {
            playerRepository.addSolvedPuzzleForGuest(session.playerKey(), puzzleId);
            return;
        }
        playerRepository.addSolvedPuzzleForUser(session.username(), puzzleId);
    }

    public synchronized void resetSolved(PlayerSession session) {
        if (session.guest()) {
            playerRepository.resetSolvedPuzzlesForGuest(session.playerKey());
            return;
        }
        playerRepository.resetSolvedPuzzlesForUser(session.username());
    }
}
