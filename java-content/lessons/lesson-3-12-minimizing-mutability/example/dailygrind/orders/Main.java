package dailygrind.orders;

/** Ben repeats Monday's paid order on Tuesday and asks for three lattes. Monday stays as it was. */
public class Main {
    public static void main(String[] args) {
        Order monday = new Order();
        monday.add(new OrderLine("latte", 1, 450));
        monday.pay();

        Order tuesday = new Reorder().repeat(monday);
        tuesday.changeQuantity("latte", 3);
        System.out.println("Tuesday: " + tuesday.totalCents() + " cents, " + tuesday.status());
        System.out.println("Monday: " + monday.totalCents() + " cents, " + monday.status());

        attempt("change Monday", () -> monday.changeQuantity("latte", 5));
        attempt("cancel Monday", monday::cancel);
    }

    private static void attempt(String what, Runnable call) {
        try {
            call.run();
            System.out.println(what + ": done");
        } catch (IllegalStateException e) {
            System.out.println(what + ": refused, " + e.getMessage());
        }
    }
}
