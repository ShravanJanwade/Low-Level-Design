package dailygrind.orders;

/** An order whose status is plain text; the rules for changing it are an if/else chain. */
public class Order {
    private String status = "PLACED";

    public String status() {
        return status;
    }

    public void moveTo(String next) {
        boolean allowed =
                (status.equals("PLACED") && next.equals("PAID"))
                        || (status.equals("PAID") && next.equals("BREWING"))
                        || (status.equals("BREWING") && next.equals("READY"))
                        || (status.equals("READY") && next.equals("COLLECTED"));
        if (!allowed) {
            throw new IllegalStateException(status + " cannot move to " + next);
        }
        status = next;
    }
}
