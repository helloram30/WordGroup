package com.wordgroup.game.model;

import java.util.List;

public record WordGroup(DifficultyLevel difficulty, String category, List<String> words) {
}
