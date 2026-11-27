package dailygrind.checkout;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("OrderService with any OrderRepository")
class OrderServiceTest {
    @Test
    @DisplayName("saves each order to the repository it was given")
    void savesToTheGivenRepository() {
        FakeOrders fake = new FakeOrders();
        serviceWith(fake).placeOrder("Ana", "latte", 450);
        assertEquals(List.of(new Order("Ana", "latte", 450)), fake.saved);
    }

    @Test
    @DisplayName("the fifth drink for the same customer is free")
    void fifthDrinkIsFree() {
        FakeOrders fake = FakeOrders.with("Ana", 4);
        Order fifth = serviceWith(fake).placeOrder("Ana", "mocha", 500);
        assertEquals(0, fifth.priceCents());
    }

    @Test
    @DisplayName("totals what one customer spent, from the repository's orders")
    void totalsWhatOneCustomerSpent() {
        FakeOrders fake = new FakeOrders();
        fake.save(new Order("Ana", "latte", 450));
        fake.save(new Order("Ben", "tea", 300));
        fake.save(new Order("Ana", "mocha", 500));
        assertEquals(950, serviceWith(fake).totalSpentBy("Ana"));
    }

    /** A test double: it keeps orders in a list, so these tests need no database. */
    static final class FakeOrders implements OrderRepository {
        final List<Order> saved = new ArrayList<>();

        static FakeOrders with(String customer, int earlierOrders) {
            FakeOrders fake = new FakeOrders();
            for (int i = 0; i < earlierOrders; i++) {
                fake.save(new Order(customer, "latte", 450));
            }
            return fake;
        }

        @Override
        public void save(Order order) {
            saved.add(order);
        }

        @Override
        public List<Order> findByCustomer(String customer) {
            return saved.stream().filter(order -> order.customer().equals(customer)).toList();
        }
    }

    /** Creates OrderService through a constructor that takes an OrderRepository, so this compiles before it exists. */
    private static OrderService serviceWith(OrderRepository repository) {
        try {
            return OrderService.class.getConstructor(OrderRepository.class).newInstance(repository);
        } catch (NoSuchMethodException e) {
            return fail("Give OrderService a public constructor that takes an OrderRepository");
        } catch (ReflectiveOperationException e) {
            return fail("OrderService's constructor threw " + e.getCause());
        }
    }
}
