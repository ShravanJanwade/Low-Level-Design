package dailygrind.shop;

import java.util.List;

/** Fills two shelves, each with its own finder method. */
public class Main {
    public static void main(String[] args) {
        BeanSearch search =
                new BeanSearch(
                        List.of(
                                new Bean("Kenya AA", "Kenya", 1_800, true, false),
                                new Bean("Kenya Peaberry", "Kenya", 2_400, false, false),
                                new Bean("Sumatra Night", "Indonesia", 1_500, true, false)));

        System.out.println("Kenyan under $20: " + names(search.fromOriginUnder("Kenya", 2_000)));
        System.out.println("In stock under $20: " + names(search.inStockUnder(2_000)));
    }

    private static List<String> names(List<Bean> beans) {
        return beans.stream().map(Bean::name).toList();
    }
}
