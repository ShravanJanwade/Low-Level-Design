import java.util.List;
import java.util.stream.Stream;

public class Main {
    public static void main(String[] args) {
        List<String> drinks = List.of("latte", "mocha", "espresso", "flat white");
        Stream<String> longNames = drinks.stream().filter(drink -> {
            System.out.println("checking " + drink);
            return drink.length() > 5;
        });
        System.out.println("pipeline built");
        System.out.println(longNames.findFirst().orElse("none"));
    }
}
