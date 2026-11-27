package dailygrind.storage;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** Stores tables by id. The other repository is the same code with the types changed. */
public class TableRepository implements Repository<Table, Integer> {
    private final Map<Integer, Table> tables = new LinkedHashMap<>();

    @Override
    public void save(Table item) {
        tables.put(item.id(), item);
    }

    @Override
    public Optional<Table> findById(Integer id) {
        return Optional.ofNullable(tables.get(id));
    }

    @Override
    public List<Table> findAll() {
        return List.copyOf(tables.values());
    }

    @Override
    public boolean deleteById(Integer id) {
        return tables.remove(id) != null;
    }

    @Override
    public int count() {
        return tables.size();
    }
}
