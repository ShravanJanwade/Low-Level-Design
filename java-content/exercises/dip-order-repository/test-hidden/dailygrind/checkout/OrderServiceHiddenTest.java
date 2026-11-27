package dailygrind.checkout;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("OrderService, more cases")
class OrderServiceHiddenTest {
    @Test
    @DisplayName("counts each customer's drinks separately")
    void countsEachCustomerSeparately() {
        Order first = construct(earlierOrders("Ben", 4)).placeOrder("Ana", "latte", 450);
        assertEquals(450, first.priceCents());
    }

    @Test
    @DisplayName("charges full price again for the sixth drink")
    void chargesTheSixthDrink() {
        Order sixth = construct(earlierOrders("Ana", 5)).placeOrder("Ana", "latte", 450);
        assertEquals(450, sixth.priceCents());
    }

    @Test
    @DisplayName("makes the tenth drink free too")
    void tenthDrinkIsFree() {
        Order tenth = construct(earlierOrders("Ana", 9)).placeOrder("Ana", "latte", 450);
        assertEquals(0, tenth.priceCents());
    }

    @Test
    @DisplayName("MySqlOrderDatabase saves orders and finds them by customer")
    void databaseIsARepository() {
        Object database = new MySqlOrderDatabase("jdbc:mysql://grind-db/test");
        assertTrue(database instanceof OrderRepository, "Make MySqlOrderDatabase implement OrderRepository");
        OrderRepository repository = (OrderRepository) database;
        repository.save(new Order("Ana", "latte", 450));
        repository.save(new Order("Ben", "tea", 300));
        assertEquals(List.of(new Order("Ana", "latte", 450)), repository.findByCustomer("Ana"));
    }

    @Test
    @DisplayName("gives the fifth drink free when it runs on the MySQL database")
    void worksWithTheDatabase() {
        Object database = new MySqlOrderDatabase("jdbc:mysql://grind-db/test");
        assertTrue(database instanceof OrderRepository, "Make MySqlOrderDatabase implement OrderRepository");
        OrderService service = construct((OrderRepository) database);
        long lastPrice = -1;
        for (int i = 1; i <= 5; i++) {
            lastPrice = service.placeOrder("Ana", "latte", 450).priceCents();
        }
        assertEquals(0, lastPrice);
        assertEquals(1800, service.totalSpentBy("Ana"));
    }

    @Test
    @DisplayName("refuses to be created without a repository")
    void refusesAMissingRepository() {
        assertThrows(NullPointerException.class, () -> construct(null));
    }

    private static OrderRepository earlierOrders(String customer, int count) {
        List<Order> saved = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            saved.add(new Order(customer, "latte", 450));
        }
        return new OrderRepository() {
            @Override
            public void save(Order order) {
                saved.add(order);
            }

            @Override
            public List<Order> findByCustomer(String name) {
                return saved.stream().filter(order -> order.customer().equals(name)).toList();
            }
        };
    }

    private static OrderService construct(OrderRepository repository) {
        try {
            return OrderService.class.getConstructor(OrderRepository.class).newInstance(repository);
        } catch (InvocationTargetException e) {
            if (e.getCause() instanceof RuntimeException runtime) {
                throw runtime;
            }
            return fail("OrderService's constructor threw " + e.getCause());
        } catch (ReflectiveOperationException e) {
            return fail("Give OrderService a public constructor that takes an OrderRepository");
        }
    }
}
