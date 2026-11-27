package dailygrind.menu;

/** Prints the menu as a board: section names in capitals, with their contents indented below. */
public final class MenuBoard implements MenuVisitor<String> {
    private static final int INDENT = 2;
    private static final long CENTS_PER_DOLLAR = 100;

    @Override
    public String visit(MenuItem item) {
        long dollars = item.priceCents() / CENTS_PER_DOLLAR;
        long cents = item.priceCents() % CENTS_PER_DOLLAR;
        return String.format("%s $%d.%02d", item.name(), dollars, cents);
    }

    @Override
    public String visit(MenuSection section) {
        StringBuilder board = new StringBuilder(section.name().toUpperCase());
        for (MenuComponent child : section.children()) {
            board.append('\n').append(child.accept(this).indent(INDENT).stripTrailing());
        }
        return board.toString();
    }
}
