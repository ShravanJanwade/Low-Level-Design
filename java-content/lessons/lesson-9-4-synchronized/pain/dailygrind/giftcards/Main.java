package dailygrind.giftcards;

/** One customer, one card, one thread: a top-up, a latte, and a payment that is too big. */
public class Main {
    public static void main(String[] args) {
        GiftCard card = new GiftCard("DG-1001", 1_000);

        card.topUp(500);
        System.out.println("Left after a 300-cent latte: " + card.pay(300));
        System.out.println("History: " + card.history());
        try {
            card.pay(5_000);
        } catch (InsufficientBalanceException e) {
            System.out.println("Refused: " + e.getMessage());
        }
    }
}
