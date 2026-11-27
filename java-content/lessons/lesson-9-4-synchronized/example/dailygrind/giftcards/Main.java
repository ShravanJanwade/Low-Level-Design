package dailygrind.giftcards;

/** The phone app tops up a card while a till charges it, both at the same time. */
public class Main {
    private static final int ROUNDS = 100;

    public static void main(String[] args) throws InterruptedException {
        GiftCard card = new GiftCard("DG-1001", 30_000);
        Till till = new Till(new ReceiptPrinter());

        Thread phone = new Thread(() -> topUps(card));
        Thread front = new Thread(() -> payments(till, card));
        phone.start();
        front.start();
        phone.join();
        front.join();

        System.out.println("Balance after the rush: " + card.balanceCents() + " cents");
        System.out.println("History entries: " + card.history().size());
        System.out.println(till.charge(card, 450));
        try {
            till.charge(card, 50_000);
        } catch (InsufficientBalanceException e) {
            System.out.println("Refused: " + e.getMessage());
        }
    }

    private static void topUps(GiftCard card) {
        for (int i = 0; i < ROUNDS; i++) {
            card.topUp(200);
        }
    }

    private static void payments(Till till, GiftCard card) {
        for (int i = 0; i < ROUNDS; i++) {
            till.charge(card, 300);
        }
    }
}
