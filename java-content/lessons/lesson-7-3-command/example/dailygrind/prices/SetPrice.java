package dailygrind.prices;

import java.util.Objects;
import java.util.Optional;

/** Sets one drink's price, and remembers what was there so undo can put it back. */
public final class SetPrice implements Command {
    private final PriceBoard board;
    private final String drink;
    private final long cents;
    private boolean hadPrice; // saved by execute, used by undo
    private long previousCents;

    public SetPrice(PriceBoard board, String drink, long cents) {
        this.board = Objects.requireNonNull(board, "board");
        this.drink = Objects.requireNonNull(drink, "drink");
        this.cents = cents;
    }

    @Override
    public void execute() {
        Optional<Long> old = board.priceOf(drink);
        hadPrice = old.isPresent();
        previousCents = old.orElse(0L);
        board.set(drink, cents);
    }

    @Override
    public void undo() {
        if (hadPrice) {
            board.set(drink, previousCents);
        } else {
            board.remove(drink);
        }
    }

    @Override
    public String description() {
        return "set " + drink + " to " + cents;
    }
}
