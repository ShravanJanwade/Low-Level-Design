package dailygrind.cards;

/** Two threads send credit back and forth between Ana and Ben, then Ben merges into Ana. */
public class Main {
    private static final int ROUNDS = 10_000;

    public static void main(String[] args) throws InterruptedException {
        GiftCard ana = new GiftCard(1, "Ana", 15_000);
        GiftCard ben = new GiftCard(2, "Ben", 15_000);
        CardTransfers transfers = new CardTransfers();

        Thread anaToBen = new Thread(() -> sendCents(transfers, ana, ben));
        Thread benToAna = new Thread(() -> sendCents(transfers, ben, ana));
        anaToBen.start();
        benToAna.start();
        anaToBen.join();
        benToAna.join();
        System.out.println("Crossing transfers finished: " + 2 * ROUNDS);
        System.out.println("Ana: " + ana.balanceCents() + " cents, Ben: " + ben.balanceCents() + " cents");

        new CardMerger().merge(ben, ana);
        System.out.println(
                "After Ben merges into Ana: Ana " + ana.balanceCents() + ", Ben " + ben.balanceCents());
    }

    private static void sendCents(CardTransfers transfers, GiftCard from, GiftCard to) {
        for (int i = 0; i < ROUNDS; i++) {
            transfers.transfer(from, to, 1);
        }
    }
}
