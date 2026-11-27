package dailygrind.menu;

import java.util.List;
import java.util.Objects;

/** A named group of menu components, plus its own copy of every report's logic. */
public record MenuSection(String name, List<MenuComponent> children) implements MenuComponent {
    private static final int INDENT = 2;

    public MenuSection {
        Objects.requireNonNull(name, "name");
        children = List.copyOf(children);
    }

    @Override
    public int itemCount() {
        int count = 0;
        for (MenuComponent child : children) {
            count += child.itemCount();
        }
        return count;
    }

    @Override
    public String board() {
        StringBuilder board = new StringBuilder(name.toUpperCase());
        for (MenuComponent child : children) {
            board.append('\n').append(child.board().indent(INDENT).stripTrailing());
        }
        return board.toString();
    }
}
