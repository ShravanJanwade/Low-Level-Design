package dailygrind.pricing;

import java.util.Map;
import java.util.Optional;

/** Finds the pricing rule for a promo code, so no class needs an if/else over codes. */
public final class PromotionRegistry {
    private final Map<String, PricingStrategy> byCode;

    public PromotionRegistry(Map<String, PricingStrategy> byCode) {
        this.byCode = Map.copyOf(byCode);
    }

    public Optional<PricingStrategy> find(String code) {
        return Optional.ofNullable(byCode.get(code));
    }
}
