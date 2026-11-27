package dailygrind.payments;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** The service layer: charges a card, then records the sale. */
public final class CheckoutService {
    private final List<String> sales = new ArrayList<>();

    public void checkout(PrepaidCard card, String drink, long priceCents) {
        Objects.requireNonNull(card, "card");
        card.charge(priceCents);
        sales.add(drink);
    }

    public int salesCount() {
        return sales.size();
    }
}
