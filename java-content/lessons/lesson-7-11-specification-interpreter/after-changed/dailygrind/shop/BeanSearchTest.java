package dailygrind.shop;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("BeanSearch")
class BeanSearchTest {
    private final BeanSearch search =
            new BeanSearch(
                    List.of(
                            new Bean("Kenya AA", "Kenya", 1_800, true, false),
                            new Bean("Kenya Peaberry", "Kenya", 2_400, false, false),
                            new Bean("Sumatra Night", "Indonesia", 1_500, true, false),
                            new Bean("Colombia Decaf", "Colombia", 1_400, true, true)));

    @Test
    @DisplayName("finds Kenyan beans under $20")
    void kenyanUnderTwenty() {
        Specification<Bean> rule = new OriginIs("Kenya").and(new PriceBelow(2_000));
        assertEquals(List.of("Kenya AA"), names(search.find(rule)));
    }

    @Test
    @DisplayName("finds beans in stock under $20")
    void inStockUnderTwenty() {
        Specification<Bean> rule = new InStock().and(new PriceBelow(2_000));
        assertEquals(List.of("Kenya AA", "Sumatra Night", "Colombia Decaf"), names(search.find(rule)));
    }

    private static List<String> names(List<Bean> beans) {
        return beans.stream().map(Bean::name).toList();
    }
}
