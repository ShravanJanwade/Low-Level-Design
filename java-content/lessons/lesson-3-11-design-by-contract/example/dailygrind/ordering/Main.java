package dailygrind.ordering;

/** One good order, then four broken calls, each refused at the door with a clear message. */
public class Main {
    public static void main(String[] args) {
        Order latte = new Kiosk().orderLattes("Ben", 1);
        System.out.println("change from 500: " + latte.pay(500) + " cents");

        attempt("a phone typo", () -> new Order("Ana", -2));
        attempt("a missing name", () -> new Order(null, 1));
        attempt("paying short", () -> new Order("Cy", 1).pay(400));
        attempt("paying twice", () -> latte.pay(500));
    }

    private static void attempt(String what, Runnable call) {
        try {
            call.run();
            System.out.println(what + ": accepted");
        } catch (IllegalArgumentException | IllegalStateException | NullPointerException e) {
            System.out.println(what + ": " + e.getClass().getSimpleName() + ", " + e.getMessage());
        }
    }
}
