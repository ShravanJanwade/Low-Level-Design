package dailygrind.drinks;

import java.util.List;

/** Three drinks go in, yet the count says more: the parent's addAll calls add for each one. */
public class Main {
    public static void main(String[] args) {
        CountingSet drinks = new CountingSet();
        drinks.addAll(List.of("latte", "mocha", "tea"));
        System.out.println("Drinks added: " + drinks.addCount());
    }
}
