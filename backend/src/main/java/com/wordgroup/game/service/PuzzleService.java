package com.wordgroup.game.service;

import com.wordgroup.game.model.PuzzleResponse;
import com.wordgroup.game.model.PuzzleTemplate;
import com.wordgroup.game.model.WordGroup;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;
import java.util.concurrent.ConcurrentHashMap;

import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class PuzzleService {

    private final List<PuzzleTemplate> templates;
    private final Map<String, Integer> lastIndexByPlayer = new ConcurrentHashMap<>();

    public PuzzleService(PuzzleCatalog catalog) {
        this.templates = catalog.getTemplates();
    }

    public synchronized PuzzleResponse getNextPuzzle(String playerKey, Set<String> solvedPuzzleIds) {
        int selected = pickIndexAvoidingRecentRepeat(playerKey, solvedPuzzleIds);
        PuzzleTemplate template = templates.get(selected);

        List<WordGroup> groups = template.groups();
        // Shuffle only presentation order; group membership remains unchanged.
        List<String> shuffledWords = new ArrayList<>(groups.stream().flatMap(group -> group.words().stream()).toList());
        Collections.shuffle(shuffledWords);

        return new PuzzleResponse(template.id(), groups, shuffledWords);
    }

    public boolean hasPuzzle(String puzzleId) {
        return templates.stream().anyMatch(template -> template.id().equals(puzzleId));
    }

    private int pickIndexAvoidingRecentRepeat(String playerKey, Set<String> solvedPuzzleIds) {
        if (templates.isEmpty()) {
            throw new IllegalStateException("No puzzle templates are configured");
        }

        Set<String> solved = solvedPuzzleIds == null ? Set.of() : new HashSet<>(solvedPuzzleIds);
        List<Integer> unsolvedIndexes = new ArrayList<>();
        for (int index = 0; index < templates.size(); index += 1) {
            if (!solved.contains(templates.get(index).id())) {
                unsolvedIndexes.add(index);
            }
        }

        if (unsolvedIndexes.isEmpty()) {
            throw new ResponseStatusException(NOT_FOUND, "No unsolved puzzles left. Reset progress to replay.");
        }

        if (unsolvedIndexes.size() == 1) {
            int onlyIndex = unsolvedIndexes.get(0);
            lastIndexByPlayer.put(playerKey, onlyIndex);
            return onlyIndex;
        }

        Integer lastIndex = lastIndexByPlayer.get(playerKey);
        List<Integer> availableIndexes = unsolvedIndexes.stream()
            .filter(index -> !index.equals(lastIndex))
            .toList();
        List<Integer> selectionPool = availableIndexes.isEmpty() ? unsolvedIndexes : availableIndexes;

        int selected = selectionPool.get(ThreadLocalRandom.current().nextInt(selectionPool.size()));
        lastIndexByPlayer.put(playerKey, selected);
        return selected;
    }
}
