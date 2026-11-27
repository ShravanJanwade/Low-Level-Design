package dailygrind.menu;

/** Counts the items in any part of the menu. A finished visitor to model yours on. */
public final class ItemCounter implements MenuVisitor<Integer> {
    @Override
    public Integer visit(MenuItem item) {
        return 1;
    }

    @Override
    public Integer visit(MenuSection section) {
        int count = 0;
        for (MenuComponent child : section.children()) {
            count += child.accept(this);
        }
        return count;
    }
}
