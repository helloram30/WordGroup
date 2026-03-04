package com.wordgroup.game.service;

import com.wordgroup.game.model.PuzzleResponse;
import com.wordgroup.game.model.PuzzleTemplate;
import com.wordgroup.game.model.WordGroup;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class PuzzleService {

    private final List<PuzzleTemplate> templates;
    private int lastIndex = -1;

    public PuzzleService(PuzzleCatalog catalog) {
        this.templates = catalog.getTemplates();
    }

    public synchronized PuzzleResponse getNextPuzzle() {
        int selected = pickIndexAvoidingImmediateRepeat();
        PuzzleTemplate template = templates.get(selected);

        List<WordGroup> groups = template.groups();
        // Shuffle only presentation order; group membership remains unchanged.
        List<String> shuffledWords = new ArrayList<>(groups.stream().flatMap(group -> group.words().stream()).toList());
        Collections.shuffle(shuffledWords);

        return new PuzzleResponse(template.id(), groups, shuffledWords);
    }

    private int pickIndexAvoidingImmediateRepeat() {
        if (templates.isEmpty()) {
            throw new IllegalStateException("No puzzle templates are configured");
        }
        if (templates.size() == 1) {
            lastIndex = 0;
            return 0;
        }

        int candidate;
        do {
            // Prevent immediate puzzle repeats to keep rounds feeling fresh.
            candidate = ThreadLocalRandom.current().nextInt(templates.size());
        } while (candidate == lastIndex);

        lastIndex = candidate;
        return candidate;
    }
}
