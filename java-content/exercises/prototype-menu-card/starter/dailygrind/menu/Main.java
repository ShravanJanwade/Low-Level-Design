package dailygrind.menu;

/** Copies the winter menu to start the spring one, changes the copy, and prints both cards. */
public class Main {
    public static void main(String[] args) {
        MenuCard winter =
                new MenuCard("Winter menu")
                        .addSection(
                                new MenuSection("Drinks")
                                        .add(new MenuItem("Latte", 450))
                                        .add(new MenuItem("Hot chocolate", 400)))
                        .addSection(new MenuSection("Bakery").add(new MenuItem("Croissant", 325)));

        MenuCard spring = new MenuCard(winter);
        spring.setTitle("Spring menu");
        spring.section("Drinks").item("Latte").setPriceCents(475);
        spring.section("Bakery").add(new MenuItem("Lemon tart", 375));

        System.out.println(winter.describe());
        System.out.println(spring.describe());
    }
}
