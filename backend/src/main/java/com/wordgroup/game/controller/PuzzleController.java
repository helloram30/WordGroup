package com.wordgroup.game.controller;

import com.wordgroup.game.model.PuzzleResponse;
import com.wordgroup.game.model.auth.PlayerSession;
import com.wordgroup.game.service.PuzzleService;
import com.wordgroup.game.service.auth.PlayerProgressService;
import com.wordgroup.game.service.auth.SessionService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.server.ResponseStatusException;

import static org.springframework.http.HttpStatus.BAD_REQUEST;

@RestController
@RequestMapping("/api/puzzles")
public class PuzzleController {

    private final PuzzleService puzzleService;
    private final SessionService sessionService;
    private final PlayerProgressService playerProgressService;

    public PuzzleController(
        PuzzleService puzzleService,
        SessionService sessionService,
        PlayerProgressService playerProgressService
    ) {
        this.puzzleService = puzzleService;
        this.sessionService = sessionService;
        this.playerProgressService = playerProgressService;
    }

    @GetMapping("/next")
    public PuzzleResponse nextPuzzle(@RequestHeader("X-Auth-Token") String token) {
        PlayerSession session = sessionService.requireSession(token);
        return puzzleService.getNextPuzzle(session.playerKey(), playerProgressService.getSolvedPuzzleIds(session));
    }

    @PostMapping("/{puzzleId}/complete")
    public void markPuzzleComplete(
        @RequestHeader("X-Auth-Token") String token,
        @PathVariable String puzzleId
    ) {
        PlayerSession session = sessionService.requireSession(token);
        if (!puzzleService.hasPuzzle(puzzleId)) {
            throw new ResponseStatusException(BAD_REQUEST, "Invalid puzzle ID");
        }
        playerProgressService.markSolved(session, puzzleId);
    }

    @PostMapping("/progress/reset")
    public void resetProgress(@RequestHeader("X-Auth-Token") String token) {
        PlayerSession session = sessionService.requireSession(token);
        playerProgressService.resetSolved(session);
    }
}
