package com.wordgroup.game.model.auth;

import java.util.ArrayList;
import java.util.List;

public class PlayerDataFile {

    private List<RegisteredPlayerRecord> users = new ArrayList<>();
    private List<GuestPlayerRecord> guests = new ArrayList<>();

    public PlayerDataFile() {
    }

    public List<RegisteredPlayerRecord> getUsers() {
        return users;
    }

    public void setUsers(List<RegisteredPlayerRecord> users) {
        this.users = users;
    }

    public List<GuestPlayerRecord> getGuests() {
        return guests;
    }

    public void setGuests(List<GuestPlayerRecord> guests) {
        this.guests = guests;
    }
}
