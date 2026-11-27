package shop;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class CartTest {
  @Test
  @DisplayName("adds up the item prices")
  void total() {
    Cart cart = new Cart();
    cart.add(100);
    cart.add(50);
    assertEquals(150, cart.totalCents());
  }
}
