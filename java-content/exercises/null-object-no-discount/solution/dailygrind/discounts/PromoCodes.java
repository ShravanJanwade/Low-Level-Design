package dailygrind.discounts;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** The promo codes the café accepts today. A code it does not know finds nothing. */
public final class PromoCodes {
    private final Map<String, Discount> byCode;

    public PromoCodes(List<PercentOff> discounts) {
        Map<String, Discount> codes = new HashMap<>();
        for (PercentOff discount : discounts) {
            codes.put(discount.code(), discount);
        }
        this.byCode = Map.copyOf(codes);
    }

    public Optional<Discount> find(String code) {
        return Optional.ofNullable(byCode.get(code));
    }
}
