package snakeandladder.dice;

import java.util.Objects;
import java.util.Random;

/** A fair die rolled with an injected Random, so the same seed replays the same game. Leave this file as it is. */
public final class RandomDie implements Dice {
    private final Random random;
    private final int sides;

    public RandomDie(Random random, int sides) {
        this.random = Objects.requireNonNull(random, "random");
        if (sides < 2) {
            throw new IllegalArgumentException("A die needs at least 2 sides, got " + sides);
        }
        this.sides = sides;
    }

    @Override
    public int roll() {
        return 1 + random.nextInt(sides);
    }
}
