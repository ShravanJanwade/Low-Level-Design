package dailygrind.till;

/** A café customer, who hands out their wallet and gift card to whoever asks. */
public class Customer {
    private final String name;
    private final Wallet wallet;
    private GiftCard giftCard;

    public Customer(String name, Wallet wallet) {
        this.name = name;
        this.wallet = wallet;
    }

    public String getName() {
        return name;
    }

    public Wallet getWallet() {
        return wallet;
    }

    public GiftCard getGiftCard() {
        return giftCard;
    }

    public void setGiftCard(GiftCard giftCard) {
        this.giftCard = giftCard;
    }
}
