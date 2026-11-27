package dailygrind.giftcards;

/** Three espressos at $1.10, paid with a gift card that holds exactly $3.30. */
public class Main {
    public static void main(String[] args) {
        Order order = new Order("A-17");
        order.setTotal(1.10 + 1.10 + 1.10);
        GiftCard card = new GiftCard("G-1");
        card.setBalance(3.30);

        try {
            new PaymentService().payWithGiftCard(order, card);
            System.out.println("paid");
        } catch (IllegalStateException e) {
            System.out.println("rejected: " + e.getMessage());
        }
    }
}
