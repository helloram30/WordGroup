package com.wordgroup.game.service;

import com.wordgroup.game.model.DifficultyLevel;
import com.wordgroup.game.model.PuzzleTemplate;
import com.wordgroup.game.model.WordGroup;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class PuzzleCatalog {

    // In-memory starter catalog with straightforward categories for all difficulties.
    public List<PuzzleTemplate> getTemplates() {
        return List.of(
            new PuzzleTemplate("puzzle-1", List.of(
                new WordGroup(DifficultyLevel.VERY_EASY, "Colors", List.of("RED", "BLUE", "GREEN", "YELLOW")),
                new WordGroup(DifficultyLevel.EASY, "Farm Animals", List.of("COW", "PIG", "GOAT", "SHEEP")),
                new WordGroup(DifficultyLevel.MEDIUM, "Parts of a Book", List.of("COVER", "SPINE", "PAGE", "INDEX")),
                new WordGroup(DifficultyLevel.TRICKY, "Words Starting with 'SUN'", List.of("SUNRISE", "SUNSET", "SUNLIGHT", "SUNFLOWER"))
            )),
            new PuzzleTemplate("puzzle-2", List.of(
                new WordGroup(DifficultyLevel.VERY_EASY, "Days Abbreviations", List.of("MON", "TUE", "WED", "THU")),
                new WordGroup(DifficultyLevel.EASY, "Kitchen Tools", List.of("WHISK", "SPATULA", "LADLE", "TONGS")),
                new WordGroup(DifficultyLevel.MEDIUM, "Computer Storage Terms", List.of("FILE", "FOLDER", "DRIVE", "BACKUP")),
                new WordGroup(DifficultyLevel.TRICKY, "Can Follow 'HEAD'", List.of("LIGHT", "PHONES", "LINE", "BOARD"))
            )),
            new PuzzleTemplate("puzzle-3", List.of(
                new WordGroup(DifficultyLevel.VERY_EASY, "Weather Words", List.of("RAIN", "SNOW", "WIND", "FOG")),
                new WordGroup(DifficultyLevel.EASY, "School Supplies", List.of("PEN", "ERASER", "RULER", "MARKER")),
                new WordGroup(DifficultyLevel.MEDIUM, "Map Features", List.of("LEGEND", "SCALE", "COMPASS", "GRID")),
                new WordGroup(DifficultyLevel.TRICKY, "Words Ending in 'LINE'", List.of("AIRLINE", "OUTLINE", "BASELINE", "DEADLINE"))
            )),
            new PuzzleTemplate("puzzle-4", List.of(
                new WordGroup(DifficultyLevel.VERY_EASY, "Fruits", List.of("APPLE", "PEAR", "GRAPE", "ORANGE")),
                new WordGroup(DifficultyLevel.EASY, "Sports Gear", List.of("HELMET", "GLOVE", "BAT", "NET")),
                new WordGroup(DifficultyLevel.MEDIUM, "Email Terms", List.of("INBOX", "DRAFT", "ATTACHMENT", "SUBJECT")),
                new WordGroup(DifficultyLevel.TRICKY, "Can Follow 'STAR'", List.of("FISH", "DUST", "LIGHT", "SHIP"))
            )),
            new PuzzleTemplate("puzzle-5", List.of(
                new WordGroup(DifficultyLevel.VERY_EASY, "Body Parts", List.of("HAND", "KNEE", "ELBOW", "ANKLE")),
                new WordGroup(DifficultyLevel.EASY, "Baking Ingredients", List.of("FLOUR", "SUGAR", "YEAST", "BUTTER")),
                new WordGroup(DifficultyLevel.MEDIUM, "Music Notation", List.of("TEMPO", "STAFF", "CLEF", "NOTE")),
                new WordGroup(DifficultyLevel.TRICKY, "Words with Double 'OO'", List.of("SPOON", "BALLOON", "BROOK", "BEDROOM"))
            )),
            new PuzzleTemplate("puzzle-6", List.of(
                new WordGroup(DifficultyLevel.VERY_EASY, "Sea Creatures", List.of("SHARK", "WHALE", "CRAB", "SEAL")),
                new WordGroup(DifficultyLevel.EASY, "Office Items", List.of("STAPLER", "CLIP", "BINDER", "CALENDAR")),
                new WordGroup(DifficultyLevel.MEDIUM, "Road Signs", List.of("YIELD", "MERGE", "DETOUR", "EXIT")),
                new WordGroup(DifficultyLevel.TRICKY, "Can Precede 'ROOM'", List.of("CLASS", "NEWS", "SHOW", "LEG")
                )
            )),
            new PuzzleTemplate("puzzle-7", List.of(
                new WordGroup(DifficultyLevel.VERY_EASY, "Drinks", List.of("WATER", "JUICE", "TEA", "MILK")),
                new WordGroup(DifficultyLevel.EASY, "Garden Words", List.of("SOIL", "SEED", "RAKE", "HOSE")),
                new WordGroup(DifficultyLevel.MEDIUM, "Theater Terms", List.of("STAGE", "SCRIPT", "CAST", "REHEARSAL")),
                new WordGroup(DifficultyLevel.TRICKY, "Words Containing 'KEY'", List.of("MONKEY", "KEYBOARD", "DONKEY", "TURKEY"))
            )),
            new PuzzleTemplate("puzzle-8", List.of(
                new WordGroup(DifficultyLevel.VERY_EASY, "Vehicles", List.of("CAR", "TRUCK", "BUS", "TRAIN")),
                new WordGroup(DifficultyLevel.EASY, "Bathroom Items", List.of("SOAP", "TOWEL", "SHAMPOO", "BRUSH")),
                new WordGroup(DifficultyLevel.MEDIUM, "Photo Terms", List.of("LENS", "FLASH", "FRAME", "FILTER")),
                new WordGroup(DifficultyLevel.TRICKY, "Can Follow 'TOOTH'", List.of("PASTE", "FAIRY", "PICK", "ACHE"))
            ))
        );
    }
}
