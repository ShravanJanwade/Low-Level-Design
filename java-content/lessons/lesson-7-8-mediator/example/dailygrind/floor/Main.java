package dailygrind.floor;

/** Wires the devices to the hub, then runs the same short morning. */
public class Main {
    public static void main(String[] args) {
        FloorHub hub = new FloorHub();
        Till till = new Till(hub);
        BaristaScreen screen = new BaristaScreen(hub);
        PickupBoard board = new PickupBoard();
        EspressoMachine machine = new EspressoMachine(hub);
        hub.connect(till, screen, board);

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
