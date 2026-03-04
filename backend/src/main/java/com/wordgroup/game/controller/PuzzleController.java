package com.wordgroup.game.controller;

import com.wordgroup.game.model.PuzzleResponse;
import com.wordgroup.game.service.PuzzleService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/puzzles")
public class PuzzleController {

    private final PuzzleService puzzleService;

    public PuzzleController(PuzzleService puzzleService) {
        this.puzzleService = puzzleService;
    }

    @GetMapping("/next")
    public PuzzleResponse nextPuzzle() {
        return puzzleService.getNextPuzzle();
    }
}
