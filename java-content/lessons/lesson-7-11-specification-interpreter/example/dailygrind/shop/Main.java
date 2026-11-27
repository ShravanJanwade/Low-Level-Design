package dailygrind.shop;

import java.util.List;

/** Builds one rule in code and one from text, and filters the same shelf with both. */
public class Main {
    public static void main(String[] args) {
        List<Bean> shelf =
                List.of(
                        new Bean("Kenya AA", "Kenya", 1_800, true, false),
                        new Bean("Kenya Peaberry", "Kenya", 2_400, false, false),
                        new Bean("Sumatra Night", "Indonesia", 1_500, true, false),
                        new Bean("Colombia Decaf", "Colombia", 1_600, true, true));

        Specification<Bean> kenyanInStock = new OriginIs("Kenya").and(new InStock());
        print(kenyanInStock, shelf);

        Specification<Bean> fromText = RuleParser.parse("price < 20 AND NOT origin = \"Kenya\"");
        print(fromText, shelf);
    }

    private static void print(Specification<Bean> rule, List<Bean> beans) {
        List<String> names = beans.stream().filter(rule::isSatisfiedBy).map(Bean::name).toList();
        System.out.println(rule + " -> " + names);
    }
}
