package dailygrind.floor;

/** Builds the floor's devices in the one order that works, then runs a short morning. */
public class Main {
    public static void main(String[] args) {
        PickupBoard board = new PickupBoard();
        BaristaScreen screen = new BaristaScreen(board);
        Till till = new Till(screen);
        EspressoMachine machine = new EspressoMachine(till, screen);

        System.out.println(till.placeOrder(12, "latte"));
        System.out.println(till.placeOrder(13, "mocha"));
        screen.markDone(12);
        System.out.println(screen.display());
        System.out.println(board.display());
        machine.beansOut();
        System.out.println(till.placeOrder(14, "americano"));
        System.out.println(screen.display());
    }
}
