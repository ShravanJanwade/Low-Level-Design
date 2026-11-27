import java.util.ArrayList;
import java.util.List;

public class Main {
    static void addCortado(List<String> drinks) {
        try {
            drinks.add("cortado");
        } catch (UnsupportedOperationException e) {
            System.out.println("read-only: " + drinks);
        }
    }

    public static void main(String[] args) {
        List<String> counter = new ArrayList<>(List.of("latte", "mocha"));
        List<String> menu = List.of("tea", "chai");

        addCortado(counter);
        addCortado(menu);
        System.out.println(counter + " " + menu);
    }
}
