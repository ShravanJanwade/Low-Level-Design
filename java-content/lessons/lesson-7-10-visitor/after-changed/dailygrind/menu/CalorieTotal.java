package dailygrind.menu;

/** Adds up the calories in any part of the menu, however deeply the sections nest. */
public final class CalorieTotal implements MenuVisitor<Integer> {
    @Override
    public Integer visit(MenuItem item) {
        return item.calories();
    }

    @Override
    public Integer visit(MenuSection section) {
        int total = 0;
        for (MenuComponent child : section.children()) {
            total += child.accept(this);
        }
        return total;
    }
}
