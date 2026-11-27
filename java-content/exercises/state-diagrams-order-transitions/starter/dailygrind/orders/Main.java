package dailygrind.orders;

/** Runs one order through the diagram, then fires an event the diagram does not allow. */
public class Main {
    public static void main(String[] args) {
        Pantry pantry = new Pantry(5);
        PickupScreen screen = new PickupScreen();
        Order latte = new Order("Ana", 450, pantry, screen);

        latte.pay(500);
        latte.brew();
        System.out.println(latte.status() + ", screen calls " + screen.calls());
        latte.collect();
        System.out.println(latte.status());

        try {
            latte.cancel();
        } catch (IllegalStateException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
    }
}
