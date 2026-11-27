package shop;

import java.util.ArrayList;
import java.util.List;

/** Holds the prices of the items in a cart. */
public final class Cart {
  private final List<Long> pricesCents = new ArrayList<>();

  public void add(long priceCents) {
    pricesCents.add(priceCents);
  }

  public long totalCents() {
    return pricesCents.stream().mapToLong(Long::longValue).sum();
  }
}
