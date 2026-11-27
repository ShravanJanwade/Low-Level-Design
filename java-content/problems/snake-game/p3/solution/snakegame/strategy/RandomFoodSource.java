package snakegame.strategy;

import java.util.List;
import java.util.Objects;
import java.util.Random;
import snakegame.model.Food;
import snakegame.model.FoodType;
import snakegame.model.Position;

/** Puts an apple on a free cell picked by a seeded Random, so the same seed always gives the same game. */
public final class RandomFoodSource implements FoodSource {
    private final Random random;

    public RandomFoodSource(Random random) {
        this.random = Objects.requireNonNull(random, "random");
    }

    @Override
    public Food place(List<Position> freeCells) {
        if (freeCells.isEmpty()) {
            throw new IllegalArgumentException("There is no free cell to put food on");
        }
        return new Food(freeCells.get(random.nextInt(freeCells.size())), FoodType.APPLE);
    }
}
