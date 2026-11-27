package dailygrind.menu;

import java.util.List;
import java.util.Objects;

/** A named group of menu components, such as Drinks, which may hold smaller sections. */
public record MenuSection(String name, List<MenuComponent> children) implements MenuComponent {
    public MenuSection {
        Objects.requireNonNull(name, "name");
        children = List.copyOf(children);
    }

    @Override
    public <R> R accept(MenuVisitor<R> visitor) {
        return visitor.visit(this);
    }
}
