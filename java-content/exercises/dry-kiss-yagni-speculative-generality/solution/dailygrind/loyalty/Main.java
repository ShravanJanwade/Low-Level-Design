package dailygrind.loyalty;

/** Ana buys ten drinks, then tries to claim her free latte. */
public class Main {
    public static void main(String[] args) {
        LoyaltyCard card = new LoyaltyCard();
        card.buy(10);
        System.out.println("10 drinks: " + card.stamps() + " stamps, free drink: " + card.hasFreeDrink());
        if (card.hasFreeDrink()) {
            card.redeemFreeDrink();
            System.out.println("free latte claimed, " + card.stamps() + " stamps left");
        }
    }
}
