package com.example.wings;

import android.content.Context;
import android.content.SharedPreferences;

import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

public final class SightingsStore {
    private static final String PREFERENCES_NAME = "wings_sightings";
    private static final String KEY_BIRD_IDS = "bird_ids";

    private final SharedPreferences preferences;

    public SightingsStore(Context context) {
        preferences = context.getSharedPreferences(PREFERENCES_NAME, Context.MODE_PRIVATE);
    }

    public Set<String> getBirdIds() {
        Set<String> ids = preferences.getStringSet(KEY_BIRD_IDS, Collections.<String>emptySet());
        return new HashSet<>(ids);
    }

    public boolean isAdded(String birdId) {
        return getBirdIds().contains(birdId);
    }

    public void add(String birdId) {
        Set<String> ids = getBirdIds();
        ids.add(birdId);
        save(ids);
    }

    public void remove(String birdId) {
        Set<String> ids = getBirdIds();
        ids.remove(birdId);
        save(ids);
    }

    private void save(Set<String> ids) {
        preferences.edit().putStringSet(KEY_BIRD_IDS, new HashSet<>(ids)).apply();
    }
}
