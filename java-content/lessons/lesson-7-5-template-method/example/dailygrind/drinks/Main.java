package dailygrind.drinks;

/** Makes one of each drink with the same template method. */
public class Main {
    public static void main(String[] args) {
        print("Americano", new Americano(), "Ben");
        print("Latte", new Latte(), "Ana");
        print("Mocha", new Mocha(), "Cai");
    }

    private static void print(String name, DrinkRecipe recipe, String customer) {
        System.out.println(name + ": " + String.join(" > ", recipe.make(customer)));
    }
}
