package dailygrind.orders;

/** A barista marks a paid latte as ready, with one typo. */
public class Main {
    public static void main(String[] args) {
        Order latte = new Order();
        PickupScreen screen = new PickupScreen();

        System.out.println(latte.moveTo("PAID"));
        System.out.println(latte.moveTo("REDY")); // a typo, and it compiles
        System.out.println(screen.label(latte.status()));
    }
}
