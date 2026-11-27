package dailygrind.floor;

import java.util.Objects;

/** The one object the café's devices talk to. The rules of the floor live here and nowhere else. */
public final class FloorHub {
    private Till till;
    private BaristaScreen screen;
    private PickupBoard board;

    /** Plugs in the devices the hub passes messages to. */
    public void connect(Till till, BaristaScreen screen, PickupBoard board) {
        this.till = Objects.requireNonNull(till, "till");
        this.screen = Objects.requireNonNull(screen, "screen");
        this.board = Objects.requireNonNull(board, "board");
    }

    public void orderPlaced(int number, String drink) {
        screen.queue(number, drink);
    }

    public void drinkDone(int number) {
        board.show(number);
    }

    public void beansOut() {
        till.pauseOrders("out of beans");
        screen.alert("refill the beans");
    }
}
