package com.wordgroup.game.service;

import com.wordgroup.game.model.PuzzleResponse;
import org.junit.jupiter.api.Test;

import java.util.HashSet;

import static org.junit.jupiter.api.Assertions.assertEquals;

class PuzzleServiceTest {

    @Test
    void nextPuzzleShouldReturnSixteenUniqueWords() {
        PuzzleService puzzleService = new PuzzleService(new PuzzleCatalog());

        PuzzleResponse response = puzzleService.getNextPuzzle("test-player", new HashSet<>());

        assertEquals(16, response.words().size());
        assertEquals(16, new HashSet<>(response.words()).size());
        assertEquals(4, response.groups().size());
    }
}
