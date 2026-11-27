package dailygrind.kitchen;

/** One line of an order, such as two lattes. Today anyone holding it can change it. */
public class OrderLine {
    private String drink;
    private int quantity;

    public OrderLine(String drink, int quantity) {
        this.drink = drink;
        this.quantity = quantity;
    }

    public String drink() {
        return drink;
    }

    public int quantity() {
        return quantity;
    }

    public void setDrink(String drink) {
        this.drink = drink;
    }

    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }

    /** A new line with the same drink and a different quantity. This line stays as it is. */
    public OrderLine withQuantity(int newQuantity) {
        throw new UnsupportedOperationException("Return a new OrderLine instead of changing this one");
    }
}
