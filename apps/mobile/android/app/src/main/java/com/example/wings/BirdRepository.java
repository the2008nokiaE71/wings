package com.example.wings;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

public final class BirdRepository {
    private static final List<Bird> BIRDS = Collections.unmodifiableList(Arrays.asList(
            new Bird(
                    "northern_cardinal",
                    "Northern Cardinal",
                    "Cardinalis cardinalis",
                    "Eastern and central North America",
                    "Males are bright red; females are warm brown with red accents."
            ),
            new Bird(
                    "blue_jay",
                    "Blue Jay",
                    "Cyanocitta cristata",
                    "Eastern and central North America",
                    "An intelligent, noisy corvid with blue, white, and black plumage."
            ),
            new Bird(
                    "american_robin",
                    "American Robin",
                    "Turdus migratorius",
                    "North America",
                    "A familiar thrush with an orange-red breast and dark gray back."
            ),
            new Bird(
                    "black_capped_chickadee",
                    "Black-capped Chickadee",
                    "Poecile atricapillus",
                    "Canada and the northern United States",
                    "A tiny, active songbird with a black cap and white cheeks."
            ),
            new Bird(
                    "downy_woodpecker",
                    "Downy Woodpecker",
                    "Dryobates pubescens",
                    "North America",
                    "A small woodpecker with a short bill and black-and-white pattern."
            ),
            new Bird(
                    "mallard",
                    "Mallard",
                    "Anas platyrhynchos",
                    "Worldwide",
                    "A widespread dabbling duck; males have a green head and yellow bill."
            ),
            new Bird(
                    "great_blue_heron",
                    "Great Blue Heron",
                    "Ardea herodias",
                    "North and Central America",
                    "A tall wading bird with blue-gray plumage and a long neck."
            ),
            new Bird(
                    "barn_swallow",
                    "Barn Swallow",
                    "Hirundo rustica",
                    "Worldwide",
                    "A slender aerial insectivore with a deeply forked tail."
            )
    ));

    private BirdRepository() {
    }

    public static List<Bird> getBirds() {
        return BIRDS;
    }
}
