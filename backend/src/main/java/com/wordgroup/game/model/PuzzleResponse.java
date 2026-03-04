package com.wordgroup.game.model;

import java.util.List;

public record PuzzleResponse(String puzzleId, List<WordGroup> groups, List<String> words) {
}
