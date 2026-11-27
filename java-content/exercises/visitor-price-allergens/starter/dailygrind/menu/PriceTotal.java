package dailygrind.menu;

/** Adds up the price, in cents, of every item in any part of the menu. */
public final class PriceTotal implements MenuVisitor<Long> {
    @Override
    public Long visit(MenuItem item) {
        throw new UnsupportedOperationException("Return the item's price in cents");
    }

    @Override
    public Long visit(MenuSection section) {
        throw new UnsupportedOperationException("Add up child.accept(this) for every child of the section");
    }
}
