package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

/** A customer with zero or more favorite drinks and at most one loyalty card. */
public final class Customer {
    private final String name;
    private final List<Drink> favorites = new ArrayList<>();
    private LoyaltyCard card;

    public Customer(String name) {
        this.name = Objects.requireNonNull(name, "name");
    }

    public String name() {
        return name;
    }

    public void addFavorite(Drink drink) {
        favorites.add(Objects.requireNonNull(drink, "drink"));
    }

    public int favoriteCount() {
        return favorites.size();
    }

    public LoyaltyCard issueCard() {
        if (card != null) {
            throw new IllegalStateException(name + " already has a card");
        }
        card = new LoyaltyCard(this);
        return card;
    }

    public Optional<LoyaltyCard> card() {
        return Optional.ofNullable(card);
    }
}
