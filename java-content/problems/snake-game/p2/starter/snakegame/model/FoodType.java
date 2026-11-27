package snakegame.model;

/** The kinds of food. Leave this file as it is: part 3 adds more kinds. */
public enum FoodType {
    APPLE(1);

    private final int growth;

    FoodType(int growth) {
        this.growth = growth;
    }

    /** How many cells the snake grows by after eating this food. */
    public int growth() {
        return growth;
    }
}
