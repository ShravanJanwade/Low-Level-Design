package dailygrind.giftcards;

/** Every payment rule, written against the getters and setters of two data classes. */
public class PaymentService {
    public void payWithGiftCard(Order order, GiftCard card) {
        if (order.isPaid()) {
            throw new IllegalStateException("Order " + order.getId() + " is already paid");
        }
        if (card.getBalance() < order.getTotal()) {
            throw new IllegalStateException(
                    "Balance " + card.getBalance() + " is less than " + order.getTotal());
        }
        card.setBalance(card.getBalance() - order.getTotal());
        order.setPaid(true);
    }
}
