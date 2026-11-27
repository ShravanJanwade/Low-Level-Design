package dailygrind.shop;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The two new shelves")
class ShelvesTest {
    private final BeanSearch search =
            new BeanSearch(
                    List.of(
                            new Bean("Kenya AA", "Kenya", 1_800, true, false),
                            new Bean("Kenya Peaberry", "Kenya", 2_400, false, false),
                            new Bean("Sumatra Night", "Indonesia", 1_500, true, false),
                            new Bean("Colombia Decaf", "Colombia", 1_400, true, true)));

    @Test
    @DisplayName("finds decaf beans under $15")
    void decafUnderFifteen() {
        Specification<Bean> rule = new Decaf().and(new PriceBelow(1_500));
        assertEquals(List.of("Colombia Decaf"), names(search.find(rule)));
    }

    @Test
    @DisplayName("finds Kenyan beans in stock, from rules that already existed")
    void kenyanInStock() {
        Specification<Bean> rule = new OriginIs("Kenya").and(new InStock());
        assertEquals(List.of("Kenya AA"), names(search.find(rule)));
    }

    private static List<String> names(List<Bean> beans) {
        return beans.stream().map(Bean::name).toList();
    }
}
