package dailygrind.storage;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("InMemoryRepository, hidden cases")
class InMemoryRepositoryHiddenTest {
    /** An item whose id may be null, to check that save rejects it. */
    private record Ghost(String id) implements Identifiable<String> {}

    @Test
    @DisplayName("deleting an unknown id returns false")
    void deleteUnknown() {
        Repository<Customer, String> customers = newRepository();
        assertFalse(customers.deleteById("C-99"));
    }

    @Test
    @DisplayName("count follows saves and deletes")
    void countFollows() {
        Repository<Customer, String> customers = newRepository();
        assertEquals(0, customers.count());
        customers.save(new Customer("C-42", "Ana"));
        customers.save(new Customer("C-43", "Ben"));
        customers.deleteById("C-42");
        assertEquals(1, customers.count());
    }

    @Test
    @DisplayName("changing the list from findAll does not change the repository")
    void findAllIsACopy() {
        Repository<Customer, String> customers = newRepository();
        customers.save(new Customer("C-42", "Ana"));
        List<Customer> all = customers.findAll();
        try {
            all.clear();
        } catch (UnsupportedOperationException readOnly) {
            // A read-only list is a fine answer too.
        }
        assertEquals(1, customers.count());
    }

    @Test
    @DisplayName("save rejects a null item with NullPointerException")
    void rejectsNullItem() {
        Repository<Customer, String> customers = newRepository();
        assertThrows(NullPointerException.class, () -> customers.save(null));
    }

    @Test
    @DisplayName("save rejects an item whose id is null")
    void rejectsNullId() {
        Repository<Ghost, String> ghosts = newRepository();
        assertThrows(NullPointerException.class, () -> ghosts.save(new Ghost(null)));
        assertEquals(0, ghosts.count());
    }

    @Test
    @DisplayName("two repositories never share items")
    void separateRepositories() {
        Repository<Customer, String> first = newRepository();
        Repository<Customer, String> second = newRepository();
        first.save(new Customer("C-42", "Ana"));
        assertEquals(0, second.count());
    }

    @Test
    @DisplayName("replacing an item keeps its place in findAll")
    void replaceKeepsOrder() {
        Repository<Customer, String> customers = newRepository();
        customers.save(new Customer("C-42", "Ana"));
        customers.save(new Customer("C-43", "Ben"));
        customers.save(new Customer("C-42", "Ana Lima"));
        assertEquals("Ana Lima", customers.findAll().get(0).name());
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
