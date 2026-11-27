package snakegame.model;

/** The kinds of food, with how much each grows the snake and how many points it is worth. Leave this file as it is. */
public enum FoodType {
    APPLE(1, 10),
    GOLDEN_APPLE(1, 50),
    FEAST(3, 20);

    private final int growth;
    private final int points;

    FoodType(int growth, int points) {
        this.growth = growth;
        this.points = points;
    }

    /** How many cells the snake grows by after eating this food. */
    public int growth() {
        return growth;
    }

    /** The points this food is worth before any scoring rule changes them. */
    public int points() {
        return points;
    }
}
