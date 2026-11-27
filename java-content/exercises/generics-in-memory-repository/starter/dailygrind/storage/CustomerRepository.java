package dailygrind.storage;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** Stores customers by id. The other repository is the same code with the types changed. */
public class CustomerRepository implements Repository<Customer, String> {
    private final Map<String, Customer> customers = new LinkedHashMap<>();

    @Override
    public void save(Customer item) {
        customers.put(item.id(), item);
    }

    @Override
    public Optional<Customer> findById(String id) {
        return Optional.ofNullable(customers.get(id));
    }

    @Override
    public List<Customer> findAll() {
        return List.copyOf(customers.values());
    }

    @Override
    public boolean deleteById(String id) {
        return customers.remove(id) != null;
    }

    @Override
    public int count() {
        return customers.size();
    }
}
