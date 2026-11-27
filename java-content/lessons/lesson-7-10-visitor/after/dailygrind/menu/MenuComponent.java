package dailygrind.menu;

/** A part of the menu tree: a single item or a section of items. */
public interface MenuComponent {
    <R> R accept(MenuVisitor<R> visitor);
}
