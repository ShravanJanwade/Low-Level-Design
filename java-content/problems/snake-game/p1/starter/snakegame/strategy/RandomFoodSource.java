package snakegame.strategy;

import java.util.List;
import java.util.Random;
import snakegame.model.Food;
import snakegame.model.Position;

/** Puts an apple on a free cell picked by a seeded Random, so the same seed always gives the same game. */
public final class RandomFoodSource implements FoodSource {

    public RandomFoodSource(Random random) {
        throw new UnsupportedOperationException("Part 1: keep the Random you are given");
    }

    @Override
    public Food place(List<Position> freeCells) {
        throw new UnsupportedOperationException(
                "Part 1: an apple on freeCells.get(random.nextInt(freeCells.size()))");
    }
}
