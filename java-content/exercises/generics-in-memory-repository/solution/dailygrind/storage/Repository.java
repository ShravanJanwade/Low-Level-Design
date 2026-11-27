package dailygrind.storage;

import java.util.List;
import java.util.Optional;

/** Stores items and finds them by id. Callers never see how the items are kept. */
public interface Repository<T, ID> {
    void save(T item);

    Optional<T> findById(ID id);

    List<T> findAll();

    boolean deleteById(ID id);

    int count();
}
