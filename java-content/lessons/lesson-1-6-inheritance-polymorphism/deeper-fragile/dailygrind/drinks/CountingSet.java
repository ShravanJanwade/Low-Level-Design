package dailygrind.drinks;

import java.util.Collection;
import java.util.HashSet;

/** Counts every drink ever added. Extending HashSet ties it to how HashSet works inside. */
public class CountingSet extends HashSet<String> {
    private int addCount;

    @Override
    public boolean add(String drink) {
        addCount++;
        return super.add(drink);
    }

    @Override
    public boolean addAll(Collection<? extends String> drinks) {
        addCount += drinks.size();
        return super.addAll(drinks);
    }

    public int addCount() {
        return addCount;
    }
}
