package dailygrind.giftcards;

/** A gift card. Just data: any class can set its balance to anything. */
public class GiftCard {
    private final String id;
    private double balance;
    private String currency = "USD";

    public GiftCard(String id) {
        this.id = id;
    }

    public String getId() {
        return id;
    }

    public double getBalance() {
        return balance;
    }

    public void setBalance(double balance) {
        this.balance = balance;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }
}
