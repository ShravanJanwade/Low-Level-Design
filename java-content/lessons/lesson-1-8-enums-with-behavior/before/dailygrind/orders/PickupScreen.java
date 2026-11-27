package dailygrind.orders;

/** The screen above the counter, with its own copy of every status name. */
public class PickupScreen {
    public String label(String status) {
        switch (status) {
            case "PLACED":
                return "Order received";
            case "PAID":
                return "In the queue";
            case "READY":
                return "Ready to collect";
            case "COLLECTED":
                return "Collected";
            default:
                return "Unknown status";
        }
    }
}
