package dailygrind.menu;

import java.util.ArrayList;
import java.util.List;

/** Each recipe gets its own list today; the seasonal special reuses the latte's. */
public class Main {
    public static void main(String[] args) {
        Recipe latte = new Recipe("Latte", new ArrayList<>(List.of("espresso", "steamed milk")));
        System.out.println(latte);

        Recipe pumpkin = new Recipe("Pumpkin latte", latte.ingredients()); // the change request
        pumpkin.addIngredient("pumpkin syrup");
        System.out.println(pumpkin);
        System.out.println(latte);
    }
}
