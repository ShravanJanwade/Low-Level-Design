package dailygrind.menu;

import java.util.List;

/** The seasonal special starts from the latte, and the latte stays as it was. */
public class Main {
    public static void main(String[] args) {
        Recipe latte = new Recipe("Latte", List.of("espresso", "steamed milk"));
        Recipe pumpkin = new Recipe("Pumpkin latte", latte.ingredients());
        pumpkin.addIngredient("pumpkin syrup");
        System.out.println(pumpkin);
        System.out.println(latte);

        List<String> shown = latte.ingredients();
        System.out.println("Same list object? " + (shown == latte.ingredients()));
        System.out.println("Same ingredients? " + shown.equals(latte.ingredients()));
        try {
            shown.add("sugar");
        } catch (UnsupportedOperationException e) {
            System.out.println("The menu board can read the list, not change it");
        }
    }
}
