package dailygrind.till;

import java.util.Objects;

/** The controller: receives the till screen's requests and hands each step to the class that owns it. */
public final class Till {
    private final Menu menu;

    public Till(Menu menu) {
        this.menu = Objects.requireNonNull(menu, "menu");
    }

    public Order startOrder(String customer) {
        return new Order(customer);
    }

    public void addDrink(Order order, String drinkName, Size size) {
        MenuItem item = menu.find(drinkName)
                .orElseThrow(() -> new IllegalArgumentException("Not on the menu: " + drinkName));
        order.add(item, size);
    }

    public String checkout(Order order) {
        return order.customer() + " pays " + order.totalCents() + " cents";
    }
}
