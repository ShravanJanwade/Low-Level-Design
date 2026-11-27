package dailygrind.storage;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** One repository for any item that has an id. The bound lets save() ask each item for it. */
public final class InMemoryRepository<T extends Identifiable<ID>, ID> implements Repository<T, ID> {
    private final Map<ID, T> items = new LinkedHashMap<>();

    @Override
    public void save(T item) {
        Objects.requireNonNull(item, "item");
        ID id = Objects.requireNonNull(item.id(), "item id");
        items.put(id, item);
    }

    @Override
    public Optional<T> findById(ID id) {
        return Optional.ofNullable(items.get(id));
    }

    @Override
    public List<T> findAll() {
        return List.copyOf(items.values());
    }

    @Override
    public boolean deleteById(ID id) {
        return items.remove(id) != null;
    }

    @Override
    public int count() {
        return items.size();
    }
}
