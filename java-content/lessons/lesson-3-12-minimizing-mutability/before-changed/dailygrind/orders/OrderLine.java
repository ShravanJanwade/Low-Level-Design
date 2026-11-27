package dailygrind.orders;

/** One line of an order: a drink, how many, and the price of one. Anyone holding it can change it. */
public class OrderLine {
    private final String drink;
    private int quantity;
    private final long unitCents;

    public OrderLine(String drink, int quantity, long unitCents) {
        this.drink = drink;
        this.quantity = quantity;
        this.unitCents = unitCents;
    }

    public String getDrink() {
        return drink;
    }

    public int getQuantity() {
        return quantity;
    }

    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }

    public long getUnitCents() {
        return unitCents;
    }

    public long totalCents() {
        return quantity * unitCents;
    }
}
