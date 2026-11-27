package dailygrind.drinks;

import java.util.Objects;

/** Base class for add-ons: a Drink that wraps another Drink and forwards every call to it. */
public abstract class AddOn implements Drink {
    private final Drink inner;

    protected AddOn(Drink inner) {
        this.inner = Objects.requireNonNull(inner, "inner");
    }

    @Override
    public long priceCents() {
        return inner.priceCents();
    }

    @Override
    public String description() {
        return inner.description();
    }
}
