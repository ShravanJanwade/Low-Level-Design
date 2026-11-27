package dailygrind.menu;

/** Adds up the price, in cents, of every item in any part of the menu. */
public final class PriceTotal implements MenuVisitor<Long> {
    @Override
    public Long visit(MenuItem item) {
        return item.priceCents();
    }

    @Override
    public Long visit(MenuSection section) {
        long total = 0;
        for (MenuComponent child : section.children()) {
            total += child.accept(this);
        }
        return total;
    }
}
