package com.example.wings;

public final class Bird {
    private final String id;
    private final String name;
    private final String scientificName;
    private final String location;
    private final String description;

    public Bird(String id, String name, String scientificName, String location, String description) {
        this.id = id;
        this.name = name;
        this.scientificName = scientificName;
        this.location = location;
        this.description = description;
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getScientificName() {
        return scientificName;
    }

    public String getLocation() {
        return location;
    }

    public String getDescription() {
        return description;
    }
}
