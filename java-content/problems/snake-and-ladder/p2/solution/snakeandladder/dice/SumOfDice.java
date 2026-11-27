package snakeandladder.dice;

import java.util.List;
import java.util.Objects;

/** Several dice rolled together, so the roll is their sum. It is itself a Dice, so Game never knows how many there are. */
public final class SumOfDice implements Dice {
    private final List<Dice> dice;

    public SumOfDice(List<Dice> dice) {
        Objects.requireNonNull(dice, "dice");
        if (dice.isEmpty()) {
            throw new IllegalArgumentException("Roll at least one die");
        }
        this.dice = List.copyOf(dice);
    }

    @Override
    public int roll() {
        return dice.stream().mapToInt(Dice::roll).sum();
    }
}
