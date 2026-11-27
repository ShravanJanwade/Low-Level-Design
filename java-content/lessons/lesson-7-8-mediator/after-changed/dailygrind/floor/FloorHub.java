package dailygrind.floor;

import java.util.Objects;

/** The one object the café's devices talk to. The rules of the floor live here and nowhere else. */
public final class FloorHub {
    private Till till;
    private BaristaScreen screen;
    private PickupBoard board;
    private CustomerApp app;

    /** Plugs in the devices the hub passes messages to. */
    public void connect(Till till, BaristaScreen screen, PickupBoard board, CustomerApp app) {
        this.till = Objects.requireNonNull(till, "till");
        this.screen = Objects.requireNonNull(screen, "screen");
        this.board = Objects.requireNonNull(board, "board");
        this.app = Objects.requireNonNull(app, "app");
    }

    public void orderPlaced(int number, String drink) {
        screen.queue(number, drink);
        app.ordered(number);
    }

    public void drinkDone(int number) {
        board.show(number);
        app.ready(number);
    }

    public void beansOut() {
        till.pauseOrders("out of beans");
        screen.alert("refill the beans");
        app.pauseCoffee();
    }
}
