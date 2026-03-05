package com.wordgroup.game.model.auth;

import java.util.HashSet;
import java.util.Set;

public class GuestPlayerRecord {

    private String guestId;
    private Set<String> solvedPuzzleIds = new HashSet<>();

    public GuestPlayerRecord() {
    }

    public GuestPlayerRecord(String guestId, Set<String> solvedPuzzleIds) {
        this.guestId = guestId;
        this.solvedPuzzleIds = solvedPuzzleIds;
    }

    public String getGuestId() {
        return guestId;
    }

    public void setGuestId(String guestId) {
        this.guestId = guestId;
    }

    public Set<String> getSolvedPuzzleIds() {
        return solvedPuzzleIds;
    }

    public void setSolvedPuzzleIds(Set<String> solvedPuzzleIds) {
        this.solvedPuzzleIds = solvedPuzzleIds;
    }
}
