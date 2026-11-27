package dailygrind.storage;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("InMemoryRepository")
class InMemoryRepositoryTest {
    @Test
    @DisplayName("finds a saved customer by id")
    void findsById() {
        Repository<Customer, String> customers = newRepository();
        Customer ana = new Customer("C-42", "Ana");
        customers.save(ana);
        assertEquals(Optional.of(ana), customers.findById("C-42"));
    }

    @Test
    @DisplayName("returns an empty Optional for an unknown id")
    void unknownId() {
        Repository<Customer, String> customers = newRepository();
        assertEquals(Optional.empty(), customers.findById("C-99"));
    }

    @Test
    @DisplayName("saving an existing id replaces the item")
    void replaces() {
        Repository<Customer, String> customers = newRepository();
        customers.save(new Customer("C-42", "Ana"));
        customers.save(new Customer("C-42", "Ana Lima"));
        assertEquals(1, customers.count());
        assertEquals("Ana Lima", customers.findById("C-42").orElseThrow().name());
    }

    @Test
    @DisplayName("findAll lists items in the order they were first saved")
    void findAllInOrder() {
        Repository<Customer, String> customers = newRepository();
        Customer ben = new Customer("C-43", "Ben");
        Customer ana = new Customer("C-42", "Ana");
        customers.save(ben);
        customers.save(ana);
        assertEquals(List.of(ben, ana), customers.findAll());
    }

    @Test
    @DisplayName("the same class stores tables keyed by Integer")
    void tablesByNumber() {
        Repository<Table, Integer> tables = newRepository();
        Table window = new Table(7, 4);
        tables.save(window);
        assertEquals(Optional.of(window), tables.findById(7));
    }

    @Test
    @DisplayName("deleteById removes the item and returns true")
    void deletes() {
        Repository<Customer, String> customers = newRepository();
        customers.save(new Customer("C-42", "Ana"));
        assertTrue(customers.deleteById("C-42"));
        assertFalse(customers.findById("C-42").isPresent());
    }

    /** Creates your InMemoryRepository by name, so these tests compile before the class exists. */
    @SuppressWarnings("unchecked")
    private static <T extends Identifiable<ID>, ID> Repository<T, ID> newRepository() {
        try {
            Object repository = Class.forName("dailygrind.storage.InMemoryRepository")
                    .getDeclaredConstructor()
                    .newInstance();
            if (repository instanceof Repository<?, ?> typed) {
                return (Repository<T, ID>) typed;
            }
            return fail("InMemoryRepository must implement Repository<T, ID>");
        } catch (ClassNotFoundException e) {
            return fail("Create a generic class named InMemoryRepository in the dailygrind.storage package");
        } catch (ReflectiveOperationException e) {
            return fail("InMemoryRepository needs a public constructor that takes no arguments");
        }
    }
}
