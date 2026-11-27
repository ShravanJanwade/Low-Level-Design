package dailygrind.menu;

/** One operation over the menu tree, with a visit method for each kind of component. */
public interface MenuVisitor<R> {
    R visit(MenuItem item);

    R visit(MenuSection section);
}
