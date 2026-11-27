package snakeandladder.dice;

import java.util.List;

/** Part 2: several dice rolled together, so the roll is their sum. */
public final class SumOfDice implements Dice {

    public SumOfDice(List<Dice> dice) {
        throw new UnsupportedOperationException("Part 2: keep the dice; refuse an empty list");
    }

    @Override
    public int roll() {
        throw new UnsupportedOperationException("Part 2: roll every die and add them up");
    }
}
