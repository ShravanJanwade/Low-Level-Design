package dailygrind.giftcards;

/** Pays an order from a gift card: a domain service, because the rule needs both entities. */
public final class GiftCardPayment {
    public void pay(Order order, GiftCard card) {
        if (order.isPaid()) {
            throw new IllegalStateException("Order " + order.number() + " is already paid");
        }
        card.spend(order.total());
        order.markPaid();
    }
}
