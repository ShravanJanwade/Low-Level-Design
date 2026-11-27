package dailygrind.tiers;

/** Rings up a customer's order with their loyalty discount, and greets them by tier. */
public class Till {
    public long totalCents(Customer customer, long subtotalCents) {
        int percentOff = discountPercent(customer);
        return subtotalCents - subtotalCents * percentOff / 100;
    }

    public String badge(Customer customer) {
        switch (customer.getTier()) {
            case "GOLD":
                return "Gold member";
            case "SILVER":
                return "Silver member";
            default:
                return "Welcome";
        }
    }

    private int discountPercent(Customer customer) {
        int percent;
        switch (customer.getTier()) {
            case "GOLD":
                percent = 15;
                break;
            case "SILVER":
                percent = 5;
                break;
            default:
                percent = 0;
        }
        if (customer.getVisits() >= 50) {
            percent += 5;
        }
        return percent;
    }
}
