package dailygrind.menu;

/** A part of the menu tree. Every report the café wants becomes another method here. */
public interface MenuComponent {
    int itemCount();

    int totalCalories();
}
