package dailygrind.giftcards;

/** An order. Just data: the rules about paying for it live somewhere else. */
public class Order {
    private final String id;
    private double total;
    private boolean paid;

    public Order(String id) {
        this.id = id;
    }

    public String getId() {
        return id;
    }

    public double getTotal() {
        return total;
    }

    public void setTotal(double total) {
        this.total = total;
    }

    public boolean isPaid() {
        return paid;
    }

    public void setPaid(boolean paid) {
        this.paid = paid;
    }
}
