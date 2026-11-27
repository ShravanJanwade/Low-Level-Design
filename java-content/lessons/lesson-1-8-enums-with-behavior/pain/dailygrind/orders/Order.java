package dailygrind.orders;

/** A Daily Grind order. Its status is plain text, and the rules for changing it are an if/else chain. */
public class Order {
    private String status = "PLACED";

    public String status() {
        return status;
    }

    /** Moves to the next status if the rules allow it; returns false otherwise. */
    public boolean moveTo(String next) {
        boolean allowed =
                (status.equals("PLACED") && (next.equals("PAID") || next.equals("CANCELLED")))
                        || (status.equals("PAID") && next.equals("READY"))
                        || (status.equals("READY") && next.equals("COLLECTED"));
        if (allowed) {
            status = next;
        }
        return allowed;
    }
}
