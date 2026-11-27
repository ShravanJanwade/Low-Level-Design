package dailygrind.cafe;

import dailygrind.cafe.repository.InMemoryOrderRepository;
import dailygrind.cafe.service.OrderService;
import dailygrind.cafe.strategy.LoyaltyPricing;

/** Builds the app: it picks the repository and the pricing rule. */
final class CafeApp {
    private CafeApp() {}

    static OrderService start() {
        return new OrderService(new InMemoryOrderRepository(), new LoyaltyPricing());
    }
}
