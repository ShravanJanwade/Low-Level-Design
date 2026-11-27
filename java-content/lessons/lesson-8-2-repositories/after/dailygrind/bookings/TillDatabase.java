package dailygrind.bookings;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;

/**
 * The till's own database: named tables of text rows, plus numbered sequences. It keeps them in
 * memory here; the real one keeps them on disk.
 */
public final class TillDatabase {
    private final Map<String, Map<String, String>> tables = new HashMap<>();
    private final Map<String, Long> sequences = new HashMap<>();

    /** The next number in a named sequence: 1, 2, 3 and so on, never repeated. */
    public synchronized long nextValue(String sequence) {
        return sequences.merge(sequence, 1L, Long::sum);
    }

    public synchronized void put(String table, String key, String row) {
        tables.computeIfAbsent(table, name -> new TreeMap<>()).put(key, row);
    }

    public synchronized Optional<String> get(String table, String key) {
        return Optional.ofNullable(tables.getOrDefault(table, Map.of()).get(key));
    }

    public synchronized List<String> rows(String table) {
        return List.copyOf(tables.getOrDefault(table, Map.of()).values());
    }

    public synchronized boolean delete(String table, String key) {
        Map<String, String> rows = tables.get(table);
        return rows != null && rows.remove(key) != null;
    }
}
